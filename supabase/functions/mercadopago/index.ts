// =====================================================================
// Universo da Mari — integração com o Mercado Pago (Supabase Edge Function)
//
// POST /functions/v1/mercadopago            (cliente/admin logado; body.action)
//   action "pay"   {order_id, form}  → cria o pagamento (Pix, cartão, boleto) com o valor do banco
//   action "sync"  {order_id}        → consulta o Mercado Pago e atualiza o pedido
//   action "ping"  {}                → (admin) confere se o Access Token está configurado
// POST /functions/v1/mercadopago/webhook    → avisos do Mercado Pago (pagamento aprovado etc.)
//
// Segredos (Supabase → Edge Functions → Secrets):
//   MP_ACCESS_TOKEN      Access Token da sua conta Mercado Pago (obrigatório)
//   MP_WEBHOOK_SECRET    Assinatura secreta dos webhooks (opcional, recomendado)
// O valor cobrado SEMPRE vem do pedido no banco, nunca do navegador.
// =====================================================================

const MP_API = Deno.env.get("MP_API_BASE") ?? "https://api.mercadopago.com";
const SB_URL = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/$/, "");
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function pickKey(dictVar: string, legacyVar: string): string {
  try {
    const d = JSON.parse(Deno.env.get(dictVar) ?? "{}");
    const v = d.default ?? Object.values(d)[0];
    if (typeof v === "string" && v) return v;
  } catch { /* usa a chave antiga */ }
  return Deno.env.get(legacyVar) ?? "";
}
const secretKey = () => pickKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
const publicKey = () => pickKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
const keyHeaders = (k: string) => ({ apikey: k, ...(k.startsWith("eyJ") ? { Authorization: `Bearer ${k}` } : {}) });

// ---------- Banco (com a chave secreta: só aqui no servidor) ----------
async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    headers: { ...keyHeaders(secretKey()), "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers ?? {}) },
  });
  if (!r.ok) throw new Error(`Banco (${r.status}): ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}
type Order = Record<string, any>;
const getOrder = async (id: unknown): Promise<Order | undefined> => {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return undefined;
  return (await db(`orders?id=eq.${n}&select=*`))[0];
};
const patchOrder = async (id: number, f: Record<string, unknown>): Promise<Order> =>
  (await db(`orders?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(f) }))[0];
async function getSettings() {
  const row = (await db(`settings?id=eq.1&select=data`))[0];
  return (row?.data ?? {}) as Record<string, any>;
}

async function getUser(req: Request) {
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: publicKey() || secretKey(), Authorization: auth } });
  if (!r.ok) return null;
  const u = await r.json();
  return u?.id ? u : null;
}
async function isAdmin(uid: string) {
  const p = (await db(`profiles?id=eq.${encodeURIComponent(uid)}&select=is_admin`))[0];
  return !!p?.is_admin;
}

// ---------- Mercado Pago ----------
async function mp(path: string, init: RequestInit = {}) {
  const token = Deno.env.get("MP_ACCESS_TOKEN") ?? "";
  if (!token) throw new HttpError(503, "Pagamento online ainda não configurado (falta o Access Token do Mercado Pago no Supabase).");
  const r = await fetch(MP_API + path, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error("Mercado Pago", r.status, JSON.stringify(body));
    const cause = body?.cause?.[0]?.description ?? body?.message ?? `erro ${r.status}`;
    throw new HttpError(r.status >= 500 ? 502 : 400, `Mercado Pago recusou a operação: ${cause}`);
  }
  return body;
}

const onlyDigits = (s: unknown) => String(s ?? "").replace(/\D/g, "");

// Campos do pedido a partir de um pagamento do Mercado Pago
function paymentFields(p: any) {
  const td = p.point_of_interaction?.transaction_data;
  return {
    mp_payment_id: String(p.id),
    payment_status: String(p.status ?? ""),
    payment_detail: String(p.status_detail ?? ""),
    payment_data: {
      method: p.payment_method_id ?? null,
      type: p.payment_type_id ?? null,
      installments: p.installments ?? null,
      amount: p.transaction_amount ?? null,
      expires_at: p.date_of_expiration ?? null,
      pix: td?.qr_code ? { qr_code: td.qr_code, qr_code_base64: td.qr_code_base64 ?? null, ticket_url: td.ticket_url ?? null } : null,
      boleto_url: p.transaction_details?.external_resource_url ?? null,
      barcode: p.barcode?.content ?? null,
      live: p.live_mode ?? null,
      // quanto a loja recebe de fato e a taxa cobrada (o Mercado Pago informa depois da aprovação)
      net: p.transaction_details?.net_received_amount ?? null,
      fee: Array.isArray(p.fee_details) && p.fee_details.length
        ? Math.round(p.fee_details.reduce((a: number, f: any) => a + (Number(f.amount) || 0), 0) * 100) / 100 : null,
    },
  };
}

// Grava o resultado no pedido. Aprovado (com o valor certo) → etapa "Confirmado".
async function applyPayment(order: Order, p: any): Promise<Order> {
  if (String(p.external_reference) !== String(order.id)) throw new HttpError(400, "Pagamento não pertence a este pedido.");
  // um pagamento antigo/recusado não pode apagar um aprovado
  if (order.payment_status === "approved" && order.mp_payment_id && order.mp_payment_id !== String(p.id) && p.status !== "approved") {
    return order;
  }
  const f: Record<string, unknown> = paymentFields(p);
  if (p.status === "approved") {
    if (Number(p.transaction_amount) + 0.009 < Number(order.total)) {
      f.payment_status = "amount_mismatch"; // pago a menos: não confirma sozinho
    } else {
      f.paid_at = order.paid_at ?? p.date_approved ?? new Date().toISOString();
      if (order.status === "novo") f.status = "pago";
    }
  }
  return await patchOrder(order.id, f);
}

async function findPaymentFor(order: Order) {
  if (order.mp_payment_id) {
    const p = await mp(`/v1/payments/${encodeURIComponent(order.mp_payment_id)}`);
    if (p.status === "approved") return p;
  }
  // procura todas as tentativas do pedido e prefere a aprovada
  const s = await mp(`/v1/payments/search?external_reference=${order.id}&sort=date_created&criteria=desc`);
  const list: any[] = s.results ?? [];
  return list.find((x) => x.status === "approved") ?? (order.mp_payment_id ? list.find((x) => String(x.id) === order.mp_payment_id) : null) ?? list[0] ?? null;
}

const publicOrder = (o: Order) => ({
  id: o.id, status: o.status, total: o.total, payment_status: o.payment_status, payment_detail: o.payment_detail,
  mp_payment_id: o.mp_payment_id, paid_at: o.paid_at, payment_data: o.payment_data,
});

// ---------- Ações ----------
async function actionPay(user: any, body: any) {
  const order = await getOrder(body.order_id);
  if (!order || order.user_id !== user.id) throw new HttpError(404, "Pedido não encontrado.");
  if (order.status === "cancelado") throw new HttpError(400, "Este pedido foi cancelado.");
  if (order.payment_status === "approved") return { order: publicOrder(order), already_paid: true };
  if (order.status !== "novo") throw new HttpError(400, "Este pedido já foi confirmado. Fale com a loja pelo WhatsApp.");
  const total = Number(order.total);
  if (!(total > 0)) throw new HttpError(400, "Pedido sem valor a pagar.");

  const cfg = (await getSettings()).mp ?? {};
  if (cfg.enabled === false) throw new HttpError(400, "O pagamento online está desligado no momento.");
  const f = body.form ?? {};
  const method = String(f.payment_method_id ?? "");
  if (!method) throw new HttpError(400, "Escolha a forma de pagamento.");
  const maxInst = Math.min(12, Math.max(1, Number(cfg.max_installments) || 6));
  const payer = f.payer ?? {};
  const [first, ...rest] = String(order.customer_name ?? "").trim().split(/\s+/);
  const cpf = onlyDigits(payer.identification?.number) || onlyDigits(order.cpf);

  const payment: Record<string, unknown> = {
    transaction_amount: Math.round(total * 100) / 100,
    description: `Pedido #${order.id} - Universo da Mari`,
    payment_method_id: method,
    external_reference: String(order.id),
    notification_url: `${SB_URL}/functions/v1/mercadopago/webhook`,
    statement_descriptor: "UNIVERSODAMARI",
    metadata: { order_id: order.id },
    payer: {
      ...payer,
      email: payer.email || user.email || order.email,
      first_name: payer.first_name || first || undefined,
      last_name: payer.last_name || rest.join(" ") || undefined,
      identification: cpf ? { type: "CPF", number: cpf } : undefined,
    },
  };
  if (f.token) {
    payment.token = String(f.token);
    payment.installments = Math.min(maxInst, Math.max(1, Number(f.installments) || 1));
    if (f.issuer_id) payment.issuer_id = String(f.issuer_id);
  }
  const p = await mp("/v1/payments", {
    method: "POST",
    headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify(payment),
  });
  const updated = await applyPayment(order, p);
  return { order: publicOrder(updated), status: p.status, status_detail: p.status_detail };
}

async function actionSync(user: any, body: any) {
  const order = await getOrder(body.order_id);
  if (!order) throw new HttpError(404, "Pedido não encontrado.");
  if (order.user_id !== user.id && !(await isAdmin(user.id))) throw new HttpError(404, "Pedido não encontrado.");
  const p = await findPaymentFor(order);
  if (!p) return { order: publicOrder(order), found: false };
  return { order: publicOrder(await applyPayment(order, p)), found: true };
}

async function actionPing(user: any) {
  if (!(await isAdmin(user.id))) throw new HttpError(403, "Só a administradora pode testar a conexão.");
  const token = Deno.env.get("MP_ACCESS_TOKEN") ?? "";
  if (!token) return { ok: false, message: "Falta cadastrar o segredo MP_ACCESS_TOKEN no Supabase (Edge Functions → Secrets)." };
  const me = await mp("/users/me");
  return { ok: true, nickname: me.nickname ?? null, site: me.site_id ?? null, test: token.startsWith("TEST-"), webhook_secret: !!Deno.env.get("MP_WEBHOOK_SECRET") };
}

// ---------- Webhook ----------
async function hmacHex(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function validSignature(req: Request, dataId: string) {
  const secret = Deno.env.get("MP_WEBHOOK_SECRET");
  if (!secret) return true; // sem segredo: a segurança vem de consultar o pagamento direto no Mercado Pago
  const parts = Object.fromEntries((req.headers.get("x-signature") ?? "").split(",").map((x) => x.trim().split("=", 2) as [string, string]));
  if (!parts.ts || !parts.v1) return false;
  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  let manifest = "";
  if (id) manifest += `id:${id};`;
  const rid = req.headers.get("x-request-id");
  if (rid) manifest += `request-id:${rid};`;
  manifest += `ts:${parts.ts};`;
  return safeEqual(await hmacHex(secret, manifest), parts.v1);
}

async function webhook(req: Request, url: URL) {
  const body = await req.json().catch(() => ({}));
  const type = url.searchParams.get("type") ?? url.searchParams.get("topic") ?? body.type ?? body.topic ?? "";
  const dataId = String(url.searchParams.get("data.id") ?? body.data?.id ?? url.searchParams.get("id") ?? "");
  if (!(await validSignature(req, dataId))) return json({ ok: false, error: "assinatura inválida" }, 401);
  if (type !== "payment" || !/^\d+$/.test(dataId)) return json({ ok: true, ignored: true });
  const p = await mp(`/v1/payments/${dataId}`); // nunca confia no corpo do aviso: consulta direto no MP
  const order = await getOrder(p.external_reference);
  if (!order) return json({ ok: true, ignored: "pedido não encontrado" });
  const o = await applyPayment(order, p);
  return json({ ok: true, order: o.id, payment_status: o.payment_status });
}

// ---------- Entrada ----------
export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = new URL(req.url);
  try {
    if (url.pathname.replace(/\/$/, "").endsWith("/webhook")) {
      if (req.method !== "POST") return json({ ok: true });
      return await webhook(req, url);
    }
    if (req.method !== "POST") throw new HttpError(405, "Use POST.");
    const user = await getUser(req);
    if (!user) throw new HttpError(401, "Faça login para continuar.");
    const body = await req.json().catch(() => ({}));
    if (body.action === "pay") return json(await actionPay(user, body));
    if (body.action === "sync") return json(await actionSync(user, body));
    if (body.action === "ping") return json(await actionPing(user));
    throw new HttpError(400, "Ação inválida.");
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return json({ error: status === 500 ? "Erro interno ao falar com o Mercado Pago. Tente de novo." : (e as Error).message }, status);
  }
}

if (!Deno.env.get("MP_NO_SERVE")) Deno.serve(handler);
