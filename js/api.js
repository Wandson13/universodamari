// ===== Camada de dados =====
// Mesma interface para dois modos:
//  - Supabase (quando js/config.js tem URL e chave): dados reais, compartilhados por todos.
//  - Demonstração: tudo salvo no localStorage deste navegador.
(function(){
const C = window.UDM_CONFIG;

const CATEGORIES = [
  {id:"fem",  name:"Roupas femininas",     icon:"👗"},
  {id:"masc", name:"Roupas masculinas",    icon:"👕"},
  {id:"calc", name:"Calçados",             icon:"👟"},
  {id:"lin",  name:"Calcinhas e lingerie", icon:"🩲"},
  {id:"cue",  name:"Cuecas",               icon:"🩳"},
  {id:"perf", name:"Perfumes",             icon:"🌸"},
  {id:"aces", name:"Acessórios",           icon:"👜"}
];
const SIZE_SETS = {
  roupa:{label:"Tamanho",   sizes:["PP","P","M","G","GG"]},
  pe:   {label:"Numeração", sizes:["34","35","36","37","38","39","40","41","42","43"]},
  ml:   {label:"Volume",    sizes:["50 ml","100 ml"]},
  unico:{label:"Tamanho",   sizes:["Único"]}
};
// Etapas do pedido (o cliente acompanha em "Meus pedidos").
// only: "entrega" ou "retirada" = etapa que só aparece para esse tipo de pedido.
const STATUSES = [
  {id:"novo",      label:"Recebido",              icon:"📝", desc:"Recebemos seu pedido."},
  {id:"pago",      label:"Confirmado",            icon:"✅", desc:"Pagamento confirmado."},
  {id:"separando", label:"Em separação",          icon:"📦", desc:"Estamos separando e embalando seus produtos."},
  {id:"enviado",   label:"Saiu para entrega",     icon:"🛵", desc:"Seu pedido está a caminho!", only:"entrega"},
  {id:"pronto",    label:"Pronto para retirada",  icon:"🏬", desc:"Já pode vir buscar na loja.", only:"retirada"},
  {id:"entregue",  label:"Entregue",              icon:"💖", desc:"Pedido entregue. Aproveite!"},
  {id:"cancelado", label:"Cancelado",             icon:"✖️", desc:"Pedido cancelado."}
];
const stepsFor = method => STATUSES.filter(s=>s.id!=="cancelado" && (!s.only || s.only===(method||"entrega")));

// Produtos iniciais (os mesmos do supabase/schema.sql)
const SEED = [
  [1,"fem","Vestido Midi Floral",149.9,189.9,"dress","#ff7eb6","#ffe3f0","roupa",null,"Vestido midi em viscose leve, estampa floral e alças reguláveis. Perfeito para o dia a dia."],
  [2,"fem","Blusa Cropped Canelada",59.9,null,"tshirt","#b48cff","#efe6ff","roupa",null,"Cropped canelado com toque macio e ótimo caimento."],
  [3,"fem","Calça Wide Leg Alfaiataria",139.9,null,"pants","#6b4b8a","#ece3f5","roupa",null,"Calça wide leg de cintura alta, tecido com elastano."],
  [4,"masc","Camiseta Básica Algodão",49.9,null,"tshirt","#3b6fd8","#e2ebff","roupa","Mais vendido","Camiseta 100% algodão, gola careca reforçada."],
  [5,"masc","Bermuda Sarja Masculina",89.9,109.9,"shorts","#8a6a3b","#f5ecdf","roupa",null,"Bermuda em sarja com elastano, bolsos faca."],
  [6,"masc","Calça Jeans Slim",159.9,null,"pants","#2c4f86","#e0e8f5","roupa",null,"Jeans slim com lavagem média e leve stretch."],
  [7,"calc","Tênis Casual Branco",179.9,219.9,"sneaker","#ff4f9a","#fff0f6","pe",null,"Tênis casual com solado confortável, combina com tudo."],
  [8,"calc","Sandália Salto Bloco",129.9,null,"heel","#d4a04a","#fff5e0","pe",null,"Sandália de salto bloco 6 cm, palmilha acolchoada."],
  [9,"calc","Chinelo Slide Conforto",39.9,null,"slide","#2fb38a","#e0f7ef","pe",null,"Slide em EVA anatômico, leve e resistente à água."],
  [10,"lin","Kit 3 Calcinhas Algodão",44.9,null,"panty","#ff86ba","#ffe8f2","roupa","Kit","Kit com 3 calcinhas de algodão com cós de elástico macio."],
  [11,"lin","Calcinha de Renda",24.9,null,"panty","#c03b7a","#fbe1ee","roupa",null,"Calcinha em renda delicada com forro de algodão."],
  [12,"lin","Conjunto Lingerie Rendado",99.9,129.9,"bra","#9b3cc9","#f3e3fb","roupa",null,"Sutiã com bojo e calcinha em renda. Conforto e charme."],
  [13,"cue","Kit 3 Cuecas Boxer",69.9,null,"boxer","#2f3e5c","#e3e7ef","roupa","Kit","Kit com 3 cuecas boxer em algodão com elastano."],
  [14,"cue","Cueca Slip Microfibra",22.9,null,"boxer","#4a8fd8","#e3effc","roupa",null,"Cueca slip em microfibra, sem costuras laterais."],
  [15,"perf","Perfume Floral Doce",129.9,null,"perfume","#ff4f9a","#ffe6f1","ml","Novo","Fragrância feminina com notas de frutas vermelhas, rosas e baunilha."],
  [16,"perf","Perfume Amadeirado Intenso",139.9,null,"perfume","#3a4a6b","#e4e8f0","ml",null,"Fragrância masculina com notas de cedro, âmbar e especiarias."],
  [17,"perf","Body Splash Morango",39.9,49.9,"perfume","#e8455b","#ffe5e8","ml",null,"Body splash leve e refrescante para usar no dia a dia."],
  [18,"aces","Bolsa Tiracolo",99.9,null,"bag","#c07a3b","#fbecdf","unico",null,"Bolsa tiracolo com alça ajustável e bolso interno."],
  [19,"aces","Boné Aba Curva",49.9,null,"cap","#1f1f2e","#e6e6ee","unico",null,"Boné em sarja com regulagem traseira."],
  [20,"aces","Meias Cano Médio (5 pares)",34.9,null,"sock","#ffb020","#fff3da","unico",null,"Kit com 5 pares de meias em algodão."]
];

// Textos e itens editáveis da loja (valores padrão)
const DEFAULT_SETTINGS = {
  promo: "✨ Frete grátis acima de R$ 199,00 · Parcele em até 6x sem juros ✨",
  hero_title: "Tudo o que você ama,\nnum só *universo*.",
  hero_text: "Roupas, calçados, lingerie, cuecas, perfumes e acessórios escolhidos a dedo pela Mari — com preço justo e entrega para todo o Brasil.",
  hero_button: "Ver coleção →",
  hero_perks: [
    {icon:"🚚", bold:"Envio", text:"em 24h"},
    {icon:"💳", bold:"6x", text:"sem juros"},
    {icon:"🔁", bold:"Troca", text:"grátis em 7 dias"}
  ],
  perkbar: [
    {icon:"🚚", title:"Frete grátis", text:"acima de R$ 199,00"},
    {icon:"💳", title:"Até 6x sem juros", text:"no cartão de crédito"},
    {icon:"🔁", title:"Troca grátis", text:"em até 7 dias"},
    {icon:"🔒", title:"Compra segura", text:"seus dados protegidos"}
  ],
  product_feats: [
    {icon:"🚚", text:"Frete grátis acima de R$ 199,00"},
    {icon:"🔁", text:"Troca grátis em até 7 dias"},
    {icon:"🔒", text:"Compra segura"}
  ],
  footer_text: "Roupas, calçados, lingerie, perfumes e acessórios escolhidos com carinho — tudo num só universo. 💖",
  hours: "Segunda a sábado\ndas 9h às 19h",
  payments: ["Pix", "Cartão", "Boleto"],
  instagram: "",
  // Entregas locais (aba Entregas do admin). Sem bairros cadastrados vale o frete fixo de js/config.js.
  delivery: {
    city: "", state: "", only_local: true,
    zones: [],               // [{name:"Centro", fee:5, eta:"no mesmo dia"}]
    other_fee: "",           // vazio = não entrega em bairros fora da lista
    other_eta: "",
    free_above: 0,           // 0 = sem frete grátis por valor
    pickup: {enabled: false, address: "", hours: ""}
  },
  // Pagamento online pelo Mercado Pago (aba Pagamentos do admin). A chave pública pode ficar no site;
  // o Access Token fica só no Supabase (Edge Functions → Secrets → MP_ACCESS_TOKEN).
  mp: {enabled: false, public_key: "", max_installments: 6,
    // Taxas do Mercado Pago (valores de referência: confira em Seu negócio → Custos e ajuste no admin)
    fees: {pix: 0.99, debit: 4.98, credit: 4.98, boleto: 3.49,
           installments: {},   // custo extra (%) de cada parcela quando a loja assume os juros: {"2": 4.5, "3": 5.6…}
           round90: true}      // arredondar preço sugerido para terminar em ,90
  }
};
const mergeSettings = d => {
  d = d && typeof d === "object" ? d : {};
  const dl = d.delivery && typeof d.delivery === "object" ? d.delivery : {};
  return {...DEFAULT_SETTINGS, ...d, delivery: {...DEFAULT_SETTINGS.delivery, ...dl,
    zones: Array.isArray(dl.zones) ? dl.zones : [], pickup: {...DEFAULT_SETTINGS.delivery.pickup, ...(dl.pickup||{})}},
    mp: (()=>{ const m = d.mp && typeof d.mp === "object" ? d.mp : {}, f = m.fees && typeof m.fees === "object" ? m.fees : {};
      return {...DEFAULT_SETTINGS.mp, ...m, fees: {...DEFAULT_SETTINGS.mp.fees, ...f,
        installments: {...(f.installments && typeof f.installments === "object" ? f.installments : {})}}}; })()};
};

// ---------- Taxas: quanto você recebe e quanto cobrar ----------
// Cada forma de pagamento tem uma taxa % e/ou um valor fixo. Você recebe = preço × (1 − %) − fixo.
function feeMethods(S){
  const M = mergeSettings(S).mp, F = M.fees, n = v => Math.max(0, Number(v)||0);
  const list = [
    {id:"pix",    label:"Pix",                     rate:n(F.pix),    fixed:0},
    {id:"boleto", label:"Boleto",                  rate:0,           fixed:n(F.boleto)},
    {id:"debit",  label:"Cartão de débito",        rate:n(F.debit),  fixed:0},
    {id:"c1",     label:"Cartão de crédito à vista", rate:n(F.credit), fixed:0}
  ];
  const max = Math.min(12, Math.max(1, Number(M.max_installments)||1));
  for(let i=2;i<=max;i++) list.push({id:"c"+i, label:`Cartão de crédito em ${i}x`, rate:n(F.credit)+n(F.installments[i]), fixed:0, inst:i});
  return list;
}
const netFor = (price, m) => Math.round((Number(price)*(1-m.rate/100) - m.fixed)*100)/100;
// preço necessário para receber "net" (com arredondamento opcional para ,90)
function priceFor(net, m, round90){
  const raw = (Number(net) + m.fixed) / (1 - m.rate/100);
  if(!(raw > 0) || !isFinite(raw)) return 0;
  if(!round90) return Math.ceil(raw*100)/100;
  const p = Math.floor(raw) + 0.9;
  return Math.round((p >= raw - 1e-9 ? p : p + 1)*100)/100;
}
// Pagamento online disponível? (ligado no admin e com chave pública)
const mpReady = S => !!(S && S.mp && S.mp.enabled && /^(APP_USR|TEST)-/.test(String(S.mp.public_key||"").trim()));
const MP_LABEL = "Mercado Pago";
// Mensagens do Mercado Pago em português claro
const MP_DETAIL = {
  cc_rejected_insufficient_amount:"O cartão não tem limite suficiente.",
  cc_rejected_bad_filled_security_code:"O código de segurança (CVV) está incorreto.",
  cc_rejected_bad_filled_date:"A data de validade do cartão está incorreta.",
  cc_rejected_bad_filled_card_number:"O número do cartão está incorreto.",
  cc_rejected_bad_filled_other:"Confira os dados do cartão.",
  cc_rejected_call_for_authorize:"O banco pediu autorização: ligue para o seu banco e tente de novo.",
  cc_rejected_card_disabled:"O cartão está bloqueado ou desativado. Ligue para o seu banco.",
  cc_rejected_duplicated_payment:"Você já fez um pagamento igual. Se precisar pagar de novo, use outro cartão ou Pix.",
  cc_rejected_high_risk:"O pagamento foi recusado por segurança. Tente outro cartão ou pague com Pix.",
  cc_rejected_max_attempts:"Você atingiu o limite de tentativas. Use outro cartão ou pague com Pix.",
  cc_rejected_blacklist:"Não foi possível usar este cartão. Tente outro ou pague com Pix.",
  cc_rejected_card_error:"O cartão não pôde ser processado. Tente outro ou pague com Pix.",
  pending_contingency:"Estamos processando o pagamento. Em até 2 dias úteis avisamos o resultado.",
  pending_review_manual:"O pagamento está em análise. Em até 2 dias úteis avisamos o resultado.",
  pending_waiting_transfer:"Aguardando o pagamento do Pix.",
  pending_waiting_payment:"Aguardando o pagamento do boleto."
};
const mpMessage = d => MP_DETAIL[d] || "O pagamento não foi aprovado. Tente outro cartão ou pague com Pix.";

// Calcula a entrega (mesma regra da função delivery_quote do schema.sql)
const normTxt = t => String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().replace(/\s+/g," ").toLowerCase();
const hasOther = d => d.other_fee!=="" && d.other_fee!=null;
// entrega local ligada = há bairros cadastrados ou uma taxa para a cidade toda
const localDelivery = S => { const d = S && S.delivery; return !!(d && ((d.zones && d.zones.length) || hasOther(d))); };
function deliveryQuote(S, info, sub){
  const cfg = mergeSettings(S).delivery, method = info.delivery_method==="retirada" ? "retirada" : "entrega";
  if(method==="retirada"){
    return cfg.pickup.enabled ? {ok:true, fee:0, zone:"Retirada na loja", eta:cfg.pickup.hours||null}
                              : {ok:false, message:"A retirada na loja não está disponível."};
  }
  if(!cfg.zones.length && !hasOther(cfg)) return {ok:true, fee: sub>=C.FRETE_GRATIS ? 0 : C.FRETE, zone:null, eta:null};
  if(cfg.only_local!==false && cfg.city && normTxt(info.city)!==normTxt(cfg.city)) return {ok:false, message:`No momento entregamos apenas em ${cfg.city}.`};
  let z = cfg.zones.find(z=>normTxt(z.name)===normTxt(info.neighborhood)), fee;
  if(z) fee = Number(z.fee)||0;
  else if(hasOther(cfg)){ fee = Number(cfg.other_fee)||0; z = {name: cfg.zones.length ? "Outros bairros" : (cfg.city || "sua cidade"), eta:cfg.other_eta}; }
  else return {ok:false, message:`Ainda não entregamos no bairro ${info.neighborhood||""}. Escolha retirar na loja ou fale com a gente no WhatsApp.`};
  if(Number(cfg.free_above)>0 && sub>=Number(cfg.free_above)) fee = 0;
  return {ok:true, fee, zone:z.name||null, eta:z.eta||null};
}

const round2 = n => Math.round(n*100)/100;
const vLabel = v => v.color ? `${v.color} / ${v.size}` : v.size;
const shippingFor = sub => sub===0 ? 0 : (sub >= C.FRETE_GRATIS ? 0 : C.FRETE);

// ================= MODO SUPABASE =================
function supabaseApi(){
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  const ok = ({data,error}) => { if(error) throw new Error(traduz(error.message)); return data; };
  const PSEL = "*, variants:product_variants(id,color,size,stock,image_url)";
  const sortV = p => { (p.variants||[]).sort((a,b)=>a.id-b.id); return p; };

  return {
    mode:"supabase",
    async listProducts({all=false}={}){
      const run = sel => { let q = sb.from("products").select(sel).order("id"); if(!all) q = q.eq("active", true); return q; };
      let r = await run(PSEL);
      // banco ainda sem as colunas novas (schema.sql antigo): usa o formato anterior
      if(r.error && /column|does not exist/i.test(r.error.message)) r = await run("*, variants:product_variants(id,size,stock)");
      return ok(r).map(sortV);
    },
    async getProduct(id){
      const d = ok(await sb.from("products").select(PSEL).eq("id", id).maybeSingle());
      return d && sortV(d);
    },
    async saveProduct(p, variants){
      const row = {name:p.name, category:p.category, description:p.description, price:p.price, old_price:p.old_price,
        size_type:p.size_type, image_url:(p.images&&p.images[0])||null, images:p.images||[], shape:p.shape, color:p.color, bg:p.bg, tag:p.tag, active:p.active};
      const saved = p.id
        ? ok(await sb.from("products").update(row).eq("id", p.id).select().single())
        : ok(await sb.from("products").insert(row).select().single());
      const old = p.id ? ok(await sb.from("product_variants").select("id").eq("product_id", saved.id)) : [];
      const keep = variants.filter(v=>v.id).map(v=>v.id);
      const del = old.map(v=>v.id).filter(id=>!keep.includes(id));
      if(del.length) ok(await sb.from("product_variants").delete().in("id", del));
      for(const v of variants){
        const row = {color:v.color||null, size:v.size, stock:v.stock, image_url:v.image_url||null};
        if(v.id) ok(await sb.from("product_variants").update(row).eq("id", v.id));
        else ok(await sb.from("product_variants").insert({product_id:saved.id, ...row}));
      }
      return saved;
    },
    async deleteProduct(id){ ok(await sb.from("products").delete().eq("id", id)); },
    async uploadImage(file){
      const ext = (file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
      const path = `${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
      ok(await sb.storage.from("produtos").upload(path, file, {contentType:file.type}));
      return sb.storage.from("produtos").getPublicUrl(path).data.publicUrl;
    },
    async setStock(variantId, stock){ ok(await sb.from("product_variants").update({stock}).eq("id", variantId)); },

    async getUser(){
      const {data:{session}} = await sb.auth.getSession();
      if(!session) return null;
      const profile = ok(await sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle()) || {};
      return {id:session.user.id, email:session.user.email, ...profile};
    },
    async signUp(email, password, fields={}){
      const back = location.origin + location.pathname.replace(/[^/]*$/,"") + "conta";
      const d = ok(await sb.auth.signUp({email, password, options:{data:pick(fields, ["name","first_name","last_name","cpf","gender","birth_date","phone","cep","street","number","complement","neighborhood","address","city","state"]), emailRedirectTo: back}}));
      return {needsConfirm: !d.session};
    },
    async signIn(email, password){ ok(await sb.auth.signInWithPassword({email, password})); },
    async signOut(){ await sb.auth.signOut(); },
    async resetPassword(email){
      ok(await sb.auth.resetPasswordForEmail(email, {redirectTo: location.origin + location.pathname.replace(/[^/]*$/,"") + "conta"}));
    },
    async updateProfile(fields){
      const {data:{session}} = await sb.auth.getSession();
      const f = pick(fields, ["name","first_name","last_name","cpf","gender","birth_date","phone","cep","street","number","complement","neighborhood","address","city","state"]);
      ok(await sb.from("profiles").update(f).eq("id", session.user.id));
    },
    async placeOrder(items, info, coupon){
      return ok(await sb.rpc("place_order", {p_items:items, p_info:info, p_coupon:coupon||null}));
    },
    async checkCoupon(code, items){ return ok(await sb.rpc("check_coupon", {p_code:code, p_items:items})); },
    async listCoupons(){ return ok(await sb.from("coupons").select("*").order("created_at",{ascending:false})); },
    async saveCoupon(c){
      const row = pick(c, ["code","description","type","value","min_subtotal","max_uses","once_per_customer","starts_at","expires_at","active"]);
      if(c.id) ok(await sb.from("coupons").update(row).eq("id", c.id)); else ok(await sb.from("coupons").insert(row));
    },
    async deleteCoupon(id){ ok(await sb.from("coupons").delete().eq("id", id)); },
    async myOrders(){
      const {data:{session}} = await sb.auth.getSession();
      return ok(await sb.from("orders").select("*, items:order_items(*)").eq("user_id", session.user.id).order("created_at",{ascending:false}));
    },
    async adminOrders(){
      return ok(await sb.from("orders").select("*, items:order_items(*)").order("created_at",{ascending:false}));
    },
    async setOrderStatus(id, status){ ok(await sb.from("orders").update({status}).eq("id", id)); },
    async updateOrder(id, f){ ok(await sb.from("orders").update(pick(f, ["tracking_note","delivery_eta"])).eq("id", id)); },
    // Fala com a função "mercadopago" no Supabase (que guarda o Access Token)
    async mpCall(action, payload={}){
      const {data, error} = await sb.functions.invoke("mercadopago", {body:{action, ...payload}});
      if(error){
        let m = error.message;
        try{ const b = await error.context.json(); if(b && b.error) m = b.error; }catch(e){}
        if(/Failed to send a request|Failed to fetch|not found/i.test(m)) m = "Não foi possível falar com o servidor de pagamentos. Confira sua internet e tente de novo.";
        throw new Error(m);
      }
      return data;
    },
    async adminCustomers(){
      return ok(await sb.from("profiles").select("*").order("created_at",{ascending:false}));
    },
    async getSettings(){
      const d = ok(await sb.from("settings").select("data").eq("id", 1).maybeSingle());
      return mergeSettings(d && d.data);
    },
    async saveSettings(data){
      const r = ok(await sb.from("settings").update({data, updated_at:new Date().toISOString()}).eq("id", 1).select());
      if(!r.length) throw new Error("Sem permissão para salvar (a conta precisa ser administradora).");
    }
  };
}

function traduz(m){
  const map = {
    "Invalid login credentials":"E-mail ou senha incorretos.",
    "User already registered":"Este e-mail já está cadastrado.",
    "Email not confirmed":"Confirme seu e-mail antes de entrar (veja sua caixa de entrada).",
    "Password should be at least 6 characters.":"A senha precisa ter pelo menos 6 caracteres.",
    'duplicate key value violates unique constraint "coupons_code_key"':"Já existe um cupom com esse código."
  };
  return map[m] || m;
}
function pick(o, keys){ const r={}; keys.forEach(k=>{ if(k in o) r[k]=o[k]; }); return r; }

// ================= MODO DEMONSTRAÇÃO =================
function demoApi(){
  const KEY = "udm_demo_db", SKEY = "udm_demo_session";
  function seed(){
    const db = {seq:{product:20, variant:0, order:1000, item:0, user:1}, products:[], variants:[], users:[], orders:[], items:[]};
    SEED.forEach(([id,category,name,price,old_price,shape,color,bg,size_type,tag,description])=>{
      db.products.push({id,category,name,price,old_price,shape,color,bg,size_type,tag,description,image_url:null,images:[],active:true,created_at:new Date().toISOString()});
      SIZE_SETS[size_type].sizes.forEach(size=>db.variants.push({id:++db.seq.variant, product_id:id, size, stock:10}));
    });
    db.users.push({id:"u1", email:"admin@demo.com", password:"admin123", name:"Mari (admin)", phone:"", cep:"", address:"", city:"", state:"", is_admin:true, created_at:new Date().toISOString()});
    return db;
  }
  let db;
  try{ db = JSON.parse(localStorage.getItem(KEY)) || seed(); }catch(e){ db = seed(); }
  const persist = () => { try{ localStorage.setItem(KEY, JSON.stringify(db)); }catch(e){} };
  persist();
  const sess = { get(){ try{return localStorage.getItem(SKEY);}catch(e){return null;} }, set(v){ try{ v?localStorage.setItem(SKEY,v):localStorage.removeItem(SKEY);}catch(e){} } };
  const clone = o => JSON.parse(JSON.stringify(o));
  const withV = p => ({...clone(p), variants: db.variants.filter(v=>v.product_id===p.id).map(v=>({id:v.id,color:v.color||null,size:v.size,stock:v.stock,image_url:v.image_url||null}))});
  const me = () => db.users.find(u=>u.id===sess.get());
  const needAdmin = () => { const u=me(); if(!u||!u.is_admin) throw new Error("Acesso restrito ao administrador."); };
  const ordersWithItems = list => list.map(o=>({...clone(o), items: clone(db.items.filter(i=>i.order_id===o.id))})).sort((a,b)=>b.created_at.localeCompare(a.created_at));
  const strip = u => { const {password, ...r} = u; return clone(r); };
  function couponEval(code, sub, uid){
    const c = (db.coupons||[]).find(c=>c.code===String(code||"").trim().toUpperCase());
    const now = new Date().toISOString();
    if(!c || !c.active) return {ok:false, message:"Cupom inválido."};
    if(c.starts_at && now < c.starts_at) return {ok:false, message:"Este cupom ainda não está valendo."};
    if(c.expires_at && now > c.expires_at) return {ok:false, message:"Este cupom expirou."};
    if(c.max_uses && c.uses >= c.max_uses) return {ok:false, message:"Este cupom já atingiu o limite de usos."};
    if(sub < (c.min_subtotal||0)) return {ok:false, message:`Este cupom vale para compras a partir de R$ ${Number(c.min_subtotal).toFixed(2).replace(".",",")}.`};
    if(c.once_per_customer && uid && db.orders.some(o=>o.user_id===uid && o.coupon_code===c.code && o.status!=="cancelado")) return {ok:false, message:"Você já usou este cupom."};
    const discount = c.type==="percent" ? round2(sub*Math.min(c.value,100)/100) : c.type==="fixed" ? Math.min(c.value, sub) : 0;
    return {ok:true, id:c.id, code:c.code, type:c.type, value:c.value, discount, free_shipping:c.type==="frete", description:c.description};
  }

  return {
    mode:"demo",
    async listProducts({all=false}={}){ return db.products.filter(p=>all||p.active).map(withV); },
    async getProduct(id){ const p=db.products.find(p=>p.id===+id); return p?withV(p):null; },
    async saveProduct(p, variants){
      needAdmin();
      let row = p.id ? db.products.find(x=>x.id===p.id) : null;
      if(!row){ row = {id:++db.seq.product, created_at:new Date().toISOString()}; db.products.push(row); }
      Object.assign(row, pick(p, ["name","category","description","price","old_price","size_type","images","shape","color","bg","tag","active"]));
      row.image_url = (row.images&&row.images[0]) || null;
      const keep = variants.filter(v=>v.id).map(v=>v.id);
      db.variants = db.variants.filter(v=>v.product_id!==row.id || keep.includes(v.id));
      variants.forEach(v=>{
        const f = {color:v.color||null, size:v.size, stock:v.stock, image_url:v.image_url||null};
        if(v.id){ Object.assign(db.variants.find(x=>x.id===v.id), f); }
        else db.variants.push({id:++db.seq.variant, product_id:row.id, ...f});
      });
      persist(); return clone(row);
    },
    async deleteProduct(id){ needAdmin(); db.products=db.products.filter(p=>p.id!==id); db.variants=db.variants.filter(v=>v.product_id!==id); persist(); },
    async uploadImage(file){
      needAdmin();
      // reduz a foto para caber no navegador
      const img = await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=URL.createObjectURL(file); });
      const s = Math.min(1, 600/Math.max(img.width,img.height)); const cv=document.createElement("canvas");
      cv.width=Math.round(img.width*s); cv.height=Math.round(img.height*s); cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
      return cv.toDataURL("image/jpeg", .8);
    },
    async setStock(variantId, stock){ needAdmin(); db.variants.find(v=>v.id===variantId).stock = Math.max(0, stock|0); persist(); },

    async getUser(){ const u=me(); return u?strip(u):null; },
    async signUp(email, password, fields={}){
      email = email.trim().toLowerCase();
      if(password.length<6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
      if(db.users.some(u=>u.email===email)) throw new Error("Este e-mail já está cadastrado.");
      const u = {id:"u"+(++db.seq.user), email, password, ...pick(fields, ["name","first_name","last_name","cpf","gender","birth_date","phone","cep","street","number","complement","neighborhood","address","city","state"]), is_admin:false, created_at:new Date().toISOString()};
      db.users.push(u); persist(); sess.set(u.id); return {needsConfirm:false};
    },
    async signIn(email, password){
      const u = db.users.find(u=>u.email===email.trim().toLowerCase() && u.password===password);
      if(!u) throw new Error("E-mail ou senha incorretos."); sess.set(u.id);
    },
    async signOut(){ sess.set(null); },
    async resetPassword(){ throw new Error("No modo demonstração não há envio de e-mail."); },
    async updateProfile(fields){ const u=me(); Object.assign(u, pick(fields, ["name","first_name","last_name","cpf","gender","birth_date","phone","cep","street","number","complement","neighborhood","address","city","state"])); persist(); },
    async checkCoupon(code, items){
      const sub = items.reduce((a,it)=>{ const v=db.variants.find(v=>v.id===it.variant_id), p=v&&db.products.find(p=>p.id===v.product_id); return a+(p?p.price*it.qty:0); },0);
      return {...couponEval(code, sub, me()?.id), subtotal:sub};
    },
    async listCoupons(){ needAdmin(); return clone(db.coupons||[]).sort((a,b)=>b.created_at.localeCompare(a.created_at)); },
    async saveCoupon(c){
      needAdmin(); db.coupons = db.coupons || []; db.seq.coupon = db.seq.coupon || 0;
      if(db.coupons.some(x=>x.code===c.code && x.id!==c.id)) throw new Error("Já existe um cupom com esse código.");
      const f = pick(c, ["code","description","type","value","min_subtotal","max_uses","once_per_customer","starts_at","expires_at","active"]);
      if(c.id) Object.assign(db.coupons.find(x=>x.id===c.id), f);
      else db.coupons.push({id:++db.seq.coupon, uses:0, created_at:new Date().toISOString(), ...f});
      persist();
    },
    async deleteCoupon(id){ needAdmin(); db.coupons = (db.coupons||[]).filter(c=>c.id!==id); persist(); },
    async placeOrder(items, info, coupon){
      const u = me(); if(!u) throw new Error("Faça login para finalizar o pedido.");
      if(!items.length) throw new Error("Sua sacola está vazia.");
      const lines = items.map(it=>{
        const v = db.variants.find(v=>v.id===it.variant_id), p = v && db.products.find(p=>p.id===v.product_id);
        if(!v||!p||!p.active) throw new Error("Um dos produtos da sacola não está mais disponível.");
        if(it.qty<1) throw new Error("Quantidade inválida.");
        if(v.stock<it.qty) throw new Error(`Estoque insuficiente para ${p.name} (${vLabel(v)}): restam ${v.stock}.`);
        return {v,p,qty:it.qty};
      });
      const o = {id:++db.seq.order, user_id:u.id, status:"novo", created_at:new Date().toISOString(), ...pick(info,["name","cpf","phone","cep","address","neighborhood","city","state","payment","notes"])};
      o.delivery_method = info.delivery_method==="retirada" ? "retirada" : "entrega";
      o.customer_name = info.name; delete o.name;
      let sub = 0;
      lines.forEach(({v,p,qty})=>{ v.stock-=qty; sub+=p.price*qty; db.items.push({id:++db.seq.item, order_id:o.id, product_id:p.id, variant_id:v.id, name:p.name, size:vLabel(v), price:p.price, qty}); });
      const dq = deliveryQuote(db.settings, info, sub);
      if(!dq.ok){ lines.forEach(({v,qty})=>{ v.stock+=qty; }); db.items = db.items.filter(i=>i.order_id!==o.id); throw new Error(dq.message); }
      o.subtotal=round2(sub); o.shipping=dq.fee; o.delivery_zone=dq.zone; o.delivery_eta=dq.eta; o.discount=0; o.coupon_code=null;
      o.status_history=[{status:"novo", at:o.created_at}];
      if(coupon && coupon.trim()){
        const cp = couponEval(coupon, sub, u.id);
        if(!cp.ok){ lines.forEach(({v,qty})=>{ v.stock+=qty; }); db.items = db.items.filter(i=>i.order_id!==o.id); throw new Error(cp.message); }
        o.discount = cp.discount; o.coupon_code = cp.code; if(cp.free_shipping) o.shipping = 0;
        db.coupons.find(c=>c.id===cp.id).uses++;
      }
      o.total=round2(sub-o.discount+o.shipping); o.email=u.email;
      db.orders.push(o); persist(); return clone(o);
    },
    async myOrders(){ const u=me(); return ordersWithItems(db.orders.filter(o=>o.user_id===u.id)); },
    async adminOrders(){ needAdmin(); return ordersWithItems(db.orders); },
    async setOrderStatus(id, status){
      needAdmin(); const o=db.orders.find(o=>o.id===id);
      const its = db.items.filter(i=>i.order_id===id);
      const cp = (db.coupons||[]).find(c=>o.coupon_code && c.code===o.coupon_code);
      if(cp && status==="cancelado" && o.status!=="cancelado") cp.uses = Math.max(0, cp.uses-1);
      if(cp && o.status==="cancelado" && status!=="cancelado") cp.uses++;
      if(status==="cancelado" && o.status!=="cancelado") its.forEach(i=>{ const v=db.variants.find(v=>v.id===i.variant_id); if(v) v.stock+=i.qty; });
      if(o.status==="cancelado" && status!=="cancelado") its.forEach(i=>{ const v=db.variants.find(v=>v.id===i.variant_id); if(v){ if(v.stock<i.qty) throw new Error("Estoque insuficiente para reativar o pedido."); v.stock-=i.qty; } });
      if(o.status!==status) (o.status_history = o.status_history||[]).push({status, at:new Date().toISOString()});
      o.status=status; persist();
    },
    async updateOrder(id, f){ needAdmin(); Object.assign(db.orders.find(o=>o.id===id), pick(f, ["tracking_note","delivery_eta"])); persist(); },
    // Simulação do Mercado Pago (o real só funciona com o Supabase ligado)
    async mpCall(action, {order_id, form={}}={}){
      const u = me(); if(!u) throw new Error("Faça login para continuar.");
      if(action==="ping"){ needAdmin(); return {ok:false, message:"Modo demonstração: o Mercado Pago só funciona com a loja ligada ao Supabase."}; }
      const o = db.orders.find(o=>o.id===order_id);
      if(!o || (o.user_id!==u.id && !u.is_admin)) throw new Error("Pedido não encontrado.");
      if(action==="sync") return {order:clone(o), found:!!o.mp_payment_id};
      if(action!=="pay") throw new Error("Ação inválida.");
      if(o.payment_status==="approved") return {order:clone(o), already_paid:true};
      if(o.status!=="novo") throw new Error("Este pedido não pode mais ser pago pelo site.");
      const m = form.payment_method_id, pix = m==="pix", ticket = /^(bol|pec)/.test(m||"");
      const st = pix||ticket ? "pending" : (form.token==="recusar" ? "rejected" : "approved");
      Object.assign(o, {mp_payment_id:String(Date.now()), payment_status:st,
        payment_detail: pix ? "pending_waiting_transfer" : ticket ? "pending_waiting_payment" : st==="approved" ? "accredited" : "cc_rejected_insufficient_amount",
        payment_data:{method:m, installments:form.installments||1, amount:o.total,
          pix: pix ? {qr_code:"00020126580014BR.GOV.BCB.PIX0136demo-universo-da-mari5204000053039865802BR6304DEMO", qr_code_base64:null} : null,
          boleto_url: ticket ? "https://www.mercadopago.com.br" : null, barcode: ticket ? "23790.00000 00000.000000 00000.000000 1 00000000000000" : null}});
      if(st==="approved"){ o.paid_at = new Date().toISOString(); o.status = "pago"; (o.status_history = o.status_history||[]).push({status:"pago", at:o.paid_at}); }
      persist(); return {order:clone(o), status:st, status_detail:o.payment_detail};
    },
    async adminCustomers(){ needAdmin(); return db.users.map(strip).sort((a,b)=>b.created_at.localeCompare(a.created_at)); },
    async getSettings(){ return mergeSettings(clone(db.settings||{})); },
    async saveSettings(data){ needAdmin(); db.settings = clone(data); persist(); },
    resetDemo(){ try{ localStorage.removeItem(KEY); localStorage.removeItem(SKEY); }catch(e){} }
  };
}

const configured = C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase;
window.API = configured ? supabaseApi() : demoApi();
Object.assign(window.API, {feeMethods, netFor, priceFor, mpReady, mpMessage, MP_LABEL, CATEGORIES, SIZE_SETS, STATUSES, stepsFor, SEED, shippingFor, vLabel, DEFAULT_SETTINGS, mergeSettings, deliveryQuote, localDelivery});
})();
