// ===== Partes comuns: utilidades, ilustrações, cabeçalho, rodapé e sacola =====
(function(){
const C = window.UDM_CONFIG;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl = v => Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const norm = s => String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const safeColor = c => /^#[0-9a-f]{3,8}$/i.test(c||"") ? c : "#ff4f9a";
const safeUrl = u => /^(https:\/\/|data:image\/)/i.test(u||"") ? u : "";
const fmtDate = d => new Date(d).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});

const SHAPES = {
  dress:c=>`<path d="M38 10h24l-4 18 18 62H24l18-62z" fill="${c}"/><path d="M38 10l-6 10M62 10l6 10" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="60" r="4" fill="#fff" opacity=".6"/><circle cx="58" cy="72" r="4" fill="#fff" opacity=".6"/><circle cx="50" cy="45" r="3" fill="#fff" opacity=".6"/>`,
  tshirt:c=>`<path d="M34 12l-24 14 8 16 10-5v51h44V37l10 5 8-16-24-14c-2 8-8 12-16 12s-14-4-16-12z" fill="${c}"/>`,
  pants:c=>`<path d="M28 10h44l4 82H56L50 40l-6 52H24z" fill="${c}"/><path d="M28 18h44" stroke="#fff" stroke-width="3" opacity=".5"/>`,
  shorts:c=>`<path d="M22 22h56l6 46H56l-6-22-6 22H16z" fill="${c}"/><path d="M22 30h56" stroke="#fff" stroke-width="3" opacity=".5"/>`,
  sneaker:c=>`<path d="M10 62c0-10 6-22 14-24l18 8 12-10c10 8 26 14 36 16 6 2 8 8 8 14v6H10z" fill="${c}"/><rect x="8" y="72" width="88" height="10" rx="5" fill="#fff" stroke="${c}" stroke-width="3"/><path d="M40 48l6 6M48 44l6 6" stroke="#fff" stroke-width="3"/>`,
  heel:c=>`<path d="M14 40c20 0 40 20 70 26v10H58l-4 18h-8l2-18H14z" fill="${c}"/><path d="M14 40c4-6 14-6 18 0" stroke="${c}" stroke-width="5" fill="none"/>`,
  slide:c=>`<ellipse cx="50" cy="66" rx="40" ry="14" fill="${c}"/><path d="M24 62c0-16 52-16 52 0" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/><ellipse cx="50" cy="64" rx="34" ry="9" fill="#fff" opacity=".35"/>`,
  panty:c=>`<path d="M14 30h72l-6 14c-12 6-20 18-22 34H42c-2-16-10-28-22-34z" fill="${c}"/><path d="M14 30h72" stroke="#fff" stroke-width="4" stroke-dasharray="3 4" opacity=".7"/><circle cx="50" cy="40" r="3.5" fill="#fff"/>`,
  bra:c=>`<path d="M12 44c4-18 32-22 36 0zM52 44c4-22 32-18 36 0z" fill="${c}"/><path d="M8 46h84" stroke="${c}" stroke-width="5"/><path d="M22 28 18 14M78 28l4-14" stroke="${c}" stroke-width="3"/><path d="M24 62h52l-6 10c-6 2-10 8-12 16H42c-2-8-6-14-12-16z" fill="${c}" opacity=".85"/>`,
  boxer:c=>`<path d="M16 24h68l4 54H60l-6-20h-8l-6 20H12z" fill="${c}"/><rect x="16" y="24" width="68" height="9" fill="#fff" opacity=".45"/>`,
  perfume:c=>`<rect x="42" y="10" width="16" height="10" rx="2" fill="${c}"/><rect x="46" y="20" width="8" height="8" fill="${c}" opacity=".7"/><rect x="22" y="28" width="56" height="62" rx="14" fill="${c}"/><rect x="30" y="40" width="40" height="22" rx="4" fill="#fff" opacity=".55"/><path d="M30 76h18" stroke="#fff" stroke-width="3" opacity=".5"/>`,
  bag:c=>`<path d="M30 36c0-24 40-24 40 0" fill="none" stroke="${c}" stroke-width="6"/><rect x="16" y="36" width="68" height="52" rx="12" fill="${c}"/><rect x="42" y="50" width="16" height="8" rx="2" fill="#fff" opacity=".7"/>`,
  cap:c=>`<path d="M18 62c0-28 18-40 34-40s32 12 32 40z" fill="${c}"/><path d="M18 62h76c0 6-6 10-14 10H18z" fill="${c}" opacity=".8"/><circle cx="51" cy="22" r="4" fill="${c}"/>`,
  sock:c=>`<path d="M36 8h24v46c0 6 2 10 8 14 10 6 10 22-4 22H40c-10 0-16-6-16-14 0-6 4-10 8-14 4-4 4-8 4-14z" fill="${c}"/><path d="M36 18h24M36 26h24" stroke="#fff" stroke-width="3" opacity=".6"/>`,
  star:c=>`<path d="M50 10l11 26 28 2-21 18 7 28-25-15-25 15 7-28-21-18 28-2z" fill="${c}"/>`
};
const SHAPE_NAMES = {dress:"Vestido",tshirt:"Camiseta",pants:"Calça",shorts:"Bermuda",sneaker:"Tênis",heel:"Sandália",slide:"Chinelo",panty:"Calcinha",bra:"Lingerie",boxer:"Cueca",perfume:"Perfume",bag:"Bolsa",cap:"Boné",sock:"Meia",star:"Estrela"};

// Imagem do produto: foto (se houver) ou ilustração
// Fotos do produto (lista); a primeira é a capa
function imagesOf(p){
  const list = Array.isArray(p.images) && p.images.length ? p.images : (p.image_url ? [p.image_url] : []);
  return list.map(safeUrl).filter(Boolean);
}
// Imagem do produto: foto (a indicada ou a capa) ou ilustração
function pic(p, url){
  url = safeUrl(url) || imagesOf(p)[0];
  if(url) return `<img src="${esc(url)}" alt="${esc(p.name||"")}" loading="lazy">`;
  const f = SHAPES[p.shape] || SHAPES.star;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${f(safeColor(p.color))}</svg>`;
}
const picBg = (p, url) => (safeUrl(url) || imagesOf(p)[0]) ? "var(--soft)" : safeColor(p.bg||"#f1e8ff");
const vLabel = v => API.vLabel(v);
const stockOf = p => (p.variants||[]).reduce((a,v)=>a+v.stock,0);
const catName = id => (API.CATEGORIES.find(c=>c.id===id)||{name:"Outros"}).name;

// ===== Cabeçalho / rodapé =====
function renderChrome({search=false}={}){
  const head = document.createElement("div");
  head.innerHTML = `
  ${API.mode==="demo" ? `<div class="demo-bar">Modo demonstração — os dados ficam salvos só neste navegador. Admin de teste: admin@demo.com / admin123</div>` : ""}
  <div class="promo" id="promo"></div>
  <header class="site"><div class="wrap top">
    <a class="logo" href="./">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="11" fill="#ff4f9a"/><ellipse cx="20" cy="20" rx="19" ry="6" fill="none" stroke="#ffc94d" stroke-width="2.4" transform="rotate(-20 20 20)"/><circle cx="32" cy="8" r="2" fill="#fff"/></svg>
      <span>Universo da <em>Mari</em></span>
    </a>
    ${search ? `<label class="search">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" placeholder="Buscar vestidos, tênis, perfumes…" aria-label="Buscar produtos"></label>` : `<div style="flex:1"></div>`}
    <div class="bellwrap" id="bellWrap" hidden>
      <button class="hbtn bell" id="bellBtn" aria-label="Notificações" aria-expanded="false">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>
        <span class="bell-count" id="bellCount" hidden></span>
      </button>
      <div class="bellpanel" id="bellPanel" hidden>
        <div class="bp-head"><b>Notificações</b><button type="button" id="bellReadAll">Marcar todas como lidas</button></div>
        <div class="bp-list" id="bellList"></div>
      </div>
    </div>
    <a class="hbtn" href="conta" id="accountBtn" aria-label="Minha conta">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>
      <span class="lbl" id="accountLbl">Entrar</span></a>
    <button class="hbtn cart" id="openCart" aria-label="Abrir sacola">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
      <span class="lbl">Sacola</span> <span class="badge" id="badge">0</span></button>
  </div></header>`;
  document.body.prepend(...head.childNodes);

  const foot = document.createElement("div");
  foot.innerHTML = `
  <section class="perkbar"><div class="wrap" id="perkbar"></div></section>
  <footer class="site">
    <svg class="fstars" aria-hidden="true">${Array.from({length:40},()=>`<circle cx="${(Math.random()*100).toFixed(1)}%" cy="${(Math.random()*100).toFixed(1)}%" r="${(Math.random()*1.2+.3).toFixed(2)}" fill="#fff" opacity="${(.15+Math.random()*.4).toFixed(2)}"/>`).join("")}</svg>
    <div class="wrap fgrid-foot">
      <div class="fbrand">
        <a class="logo" href="./">
          <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="11" fill="#ff4f9a"/><ellipse cx="20" cy="20" rx="19" ry="6" fill="none" stroke="#ffc94d" stroke-width="2.4" transform="rotate(-20 20 20)"/><circle cx="32" cy="8" r="2" fill="#fff"/></svg>
          <span>Universo da <em>Mari</em></span></a>
        <p id="fText"></p>
        <a class="wa-btn" href="https://wa.me/${esc(C.WHATSAPP)}" target="_blank" rel="noopener">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3z"/></svg>
          <span><small>Fale com a gente</small>${esc(C.WHATSAPP_LABEL)}</span></a>
        <a class="insta" id="fInsta" target="_blank" rel="noopener" hidden></a>
      </div>
      <nav class="fcol" aria-label="Categorias">
        <h4>Loja</h4>
        ${API.CATEGORIES.map(c=>`<a href="./?cat=${c.id}">${esc(c.name)}</a>`).join("")}
      </nav>
      <nav class="fcol" aria-label="Minha conta">
        <h4>Minha conta</h4>
        <a href="conta">Entrar ou cadastrar</a>
        <a href="conta">Meus pedidos</a>
        <a href="conta">Meus dados</a>
        <a href="#" id="footCart">Minha sacola</a>
        <a href="admin" id="footAdmin" class="admin-link" hidden>⚙️ Painel administrativo</a>
      </nav>
      <div class="fcol">
        <h4>Atendimento</h4>
        <span id="fHours"></span>
        <h4 style="margin-top:18px">Formas de pagamento</h4>
        <div class="paychips" id="fPays"></div>
      </div>
    </div>
    <div class="fbottom"><div class="wrap">
      <span>© ${new Date().getFullYear()} Universo da Mari · Todos os direitos reservados</span>
      <span>Feito com 💖 para você</span>
    </div></div>
  </footer>
  <div class="overlay" id="overlay"></div>
  <aside class="drawer" id="drawer" aria-label="Sacola de compras">
    <div class="dh"><h3>Sua sacola</h3><button class="x" id="closeCart" aria-label="Fechar">×</button></div>
    <div class="items" id="cartItems"></div>
    <div class="df">
      <div class="ship" id="shipTxt"></div>
      <div class="meter"><i id="meter"></i></div>
      <div class="row"><span>Subtotal</span><span id="cSub">R$ 0,00</span></div>
      <div class="row"><span>Frete</span><span id="cFrete">—</span></div>
      <div class="row total"><span>Total</span><span id="cTotal">R$ 0,00</span></div>
      <a class="btn green block" id="goCheckout" href="checkout">Finalizar pedido</a>
    </div>
  </aside>
  <div class="toast" id="toast" role="status"></div>`;
  document.body.append(...foot.childNodes);

  $("openCart").onclick = openCart;
  $("closeCart").onclick = closeOverlays;
  $("overlay").onclick = closeOverlays;
  document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeOverlays(); });
  $("cartItems").addEventListener("click", e=>{
    const b = e.target.closest("button"); if(!b) return;
    const k = +b.dataset.k, cart = Cart.get();
    if(b.dataset.act==="inc"){ const v=variantInfo(cart[k].variant_id); if(v && cart[k].qty>=v.stock){ toast("Quantidade máxima em estoque"); return; } cart[k].qty++; }
    if(b.dataset.act==="dec"){ cart[k].qty>1 ? cart[k].qty-- : cart.splice(k,1); }
    if(b.dataset.act==="rm"){ cart.splice(k,1); }
    Cart.set(cart); renderCart();
  });

  $("footCart").onclick = e=>{ e.preventDefault(); openCart(); };
  onSettings(applyChrome); loadSettings();
  refreshUser();
}
// ===== Sino de notificações =====
const Notif = {
  user:null, items:[], read:new Set(), timer:null,
  key(){ return "udm_read_" + this.user.id; },
  loadRead(){ try{ this.read = new Set(JSON.parse(localStorage.getItem(this.key())||"[]")); }catch(e){ this.read = new Set(); } },
  saveRead(){ try{ localStorage.setItem(this.key(), JSON.stringify([...this.read].slice(-400))); }catch(e){} },
  stop(){ clearInterval(this.timer); this.timer = null; this.user = null; $("bellWrap").hidden = true; },
  start(u){
    if(this.user && this.user.id===u.id && this.timer) return;
    const first = !this.bound; this.bound = true;
    clearInterval(this.timer);
    this.user = u; this.loadRead(); $("bellWrap").hidden = false;
    if(!first){ this.refresh(); this.timer = setInterval(()=>{ if(!document.hidden) this.refresh(); }, 60000); return; }
    $("bellBtn").onclick = e=>{ e.stopPropagation(); this.toggle(); };
    $("bellReadAll").onclick = ()=>{ this.items.forEach(n=>this.read.add(n.key)); this.saveRead(); this.render(); };
    $("bellList").onclick = e=>{ const a=e.target.closest("[data-nk]"); if(a){ this.read.add(a.dataset.nk); this.saveRead(); } };
    document.addEventListener("click", e=>{ if(!$("bellWrap").contains(e.target)) this.toggle(false); });
    document.addEventListener("keydown", e=>{ if(e.key==="Escape") this.toggle(false); });
    this.refresh();
    this.timer = setInterval(()=>{ if(!document.hidden) this.refresh(); }, 60000);
    document.addEventListener("visibilitychange", ()=>{ if(!document.hidden && this.user) this.refresh(); });
  },
  toggle(force){
    const open = force ?? $("bellPanel").hidden;
    $("bellPanel").hidden = !open; $("bellBtn").setAttribute("aria-expanded", open);
  },
  async refresh(){
    try{ this.items = this.user.is_admin ? await this.adminItems() : await this.customerItems(); }catch(e){ return; }
    // cliente: na primeira vez, o que já existia conta como lido
    const initKey = "udm_notif_init_" + this.user.id;
    let init = null; try{ init = localStorage.getItem(initKey); }catch(e){}
    if(!init && !this.user.is_admin){ this.items.forEach(n=>this.read.add(n.key)); this.saveRead(); }
    try{ localStorage.setItem(initKey, "1"); }catch(e){}
    this.render();
  },
  async adminItems(){
    const [orders, prods, custs] = await Promise.all([API.adminOrders(), API.listProducts({all:true}), API.adminCustomers()]);
    let low = 3; try{ low = Math.max(0, parseInt(localStorage.getItem("udm_low_limit")) || 3); }catch(e){}
    const out = [], t = new Date(), md = `${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
    orders.filter(o=>o.status==="novo").forEach(o=>out.push({key:`o:${o.id}`, icon:"🧾", title:`Novo pedido #${o.id}`, text:`${o.customer_name||""} · ${brl(o.total)}${o.coupon_code?` · cupom ${o.coupon_code}`:""}`, at:o.created_at, href:`admin?pedido=${o.id}`}));
    prods.filter(p=>p.active).forEach(p=>{
      const vs = (p.variants||[]).filter(v=>v.stock<=low); if(!vs.length) return;
      out.push({key:`s:${p.id}:${vs.map(v=>v.id+"="+v.stock).join(",")}`, icon: vs.some(v=>v.stock===0)?"⛔":"⚠️", title:`Estoque baixo: ${p.name}`,
        text: vs.slice(0,4).map(v=>`${vLabel(v)}: ${v.stock}`).join(" · ") + (vs.length>4?` · +${vs.length-4}`:""), at:null, href:"admin#estoque"});
    });
    orders.filter(o=>o.payment_status==="approved" && o.paid_at && Date.now()-new Date(o.paid_at) < 3*864e5)
      .forEach(o=>out.push({key:`pay:${o.id}`, icon:"💰", title:`Pagamento aprovado · #${o.id}`, text:`${o.customer_name||""} · ${brl(o.total)}`, at:o.paid_at, href:`admin?pedido=${o.id}`}));
    custs.filter(c=>!c.is_admin && c.created_at && Date.now()-new Date(c.created_at) < 14*864e5).forEach(c=>out.push({key:`c:${c.id}`, icon:"👤", title:"Novo cliente cadastrado", text:c.name||c.email||"", at:c.created_at, href:"admin#clientes"}));
    custs.filter(c=>c.birth_date && c.birth_date.slice(5)===md).forEach(c=>out.push({key:`b:${c.id}:${t.getFullYear()}`, icon:"🎂", title:`Aniversário hoje: ${c.name||""}`, text:"Que tal mandar um cupom de presente?", at:null, href:"admin#clientes"}));
    return out;
  },
  async customerItems(){
    const msgs = {novo:["🛍️","Recebemos seu pedido"], pago:["💳","Pagamento confirmado"], separando:["📦","Estamos separando seu pedido"], enviado:["🛵","Seu pedido saiu para entrega"], pronto:["🏬","Pedido pronto para retirada"], entregue:["🎉","Pedido entregue"], cancelado:["❌","Pedido cancelado"]};
    return (await API.myOrders()).map(o=>{ const [icon,title] = msgs[o.status] || ["📦","Pedido atualizado"];
      return {key:`st:${o.id}:${o.status}`, icon, title:`${title} · #${o.id}`, text:`${(o.items||[]).length} item(ns) · ${brl(o.total)}`, at:o.created_at, href:"conta"}; });
  },
  render(){
    const unread = this.items.filter(n=>!this.read.has(n.key)).length;
    $("bellCount").textContent = unread > 9 ? "9+" : unread; $("bellCount").hidden = !unread;
    $("bellBtn").setAttribute("aria-label", unread ? `Notificações (${unread} não lidas)` : "Notificações");
    const sorted = [...this.items].sort((a,b)=>(this.read.has(a.key)-this.read.has(b.key)) || String(b.at||"9").localeCompare(String(a.at||"9")));
    $("bellList").innerHTML = sorted.length ? sorted.slice(0,30).map(n=>`<a class="bp-item ${this.read.has(n.key)?"":"unread"}" href="${esc(n.href)}" data-nk="${esc(n.key)}">
        <span class="bp-ic">${n.icon}</span><span class="bp-tx"><b>${esc(n.title)}</b><small>${esc(n.text)}</small>${n.at?`<time>${relTime(n.at)}</time>`:""}</span></a>`).join("")
      : `<div class="bp-empty">🔔<br>Nenhuma notificação por enquanto.</div>`;
  }
};
function relTime(iso){
  const s = (Date.now()-new Date(iso))/1000;
  if(s<60) return "agora"; if(s<3600) return `há ${Math.floor(s/60)} min`; if(s<86400) return `há ${Math.floor(s/3600)} h`;
  if(s<172800) return "ontem"; return new Date(iso).toLocaleDateString("pt-BR");
}

// ===== Configurações editáveis da loja =====
let SETTINGS = (()=>{ try{ return API.mergeSettings(JSON.parse(localStorage.getItem("udm_settings")||"null")); }catch(e){ return API.mergeSettings(null); } })();
const settingsListeners = [];
const nl2br = t => esc(t).replace(/\n/g,"<br>");
function onSettings(fn){ settingsListeners.push(fn); fn(SETTINGS); }
function applyChrome(S){
  $("promo").textContent = S.promo; $("promo").hidden = !S.promo;
  $("perkbar").innerHTML = (S.perkbar||[]).map(k=>`<div><span class="pi">${esc(k.icon)}</span><div><b>${esc(k.title)}</b><small>${esc(k.text)}</small></div></div>`).join("");
  $("perkbar").parentElement.hidden = !(S.perkbar||[]).length;
  $("fText").textContent = S.footer_text;
  $("fHours").innerHTML = nl2br(S.hours);
  $("fPays").innerHTML = (S.payments||[]).map(x=>`<span>${esc(x)}</span>`).join("");
  const ig = String(S.instagram||"").trim().replace(/^@/,"");
  const igUrl = /^https:\/\//.test(ig) ? ig : (ig ? `https://instagram.com/${encodeURIComponent(ig)}` : "");
  $("fInsta").hidden = !igUrl;
  if(igUrl){ $("fInsta").href = igUrl; $("fInsta").textContent = "📸 Siga no Instagram"; }
}
function loadSettings(){
  API.getSettings().then(S=>{
    const changed = JSON.stringify(S)!==JSON.stringify(SETTINGS);
    SETTINGS = S; try{ localStorage.setItem("udm_settings", JSON.stringify(S)); }catch(e){}
    if(changed){ settingsListeners.forEach(fn=>fn(S)); if($("cartItems")) renderCart(); }
  }).catch(()=>{});
}

// Atualiza cabeçalho/sino conforme quem está logado (chamar de novo após entrar ou sair)
function refreshUser(){
  return API.getUser().then(u=>{
    $("accountLbl").textContent = u ? (u.name||u.email).split(" ")[0] : "Entrar";
    $("footAdmin").hidden = !(u && u.is_admin);   // painel só aparece para administradores
    if(u) Notif.start(u); else Notif.stop();
    return u;
  }).catch(()=>null);
}

function openCart(){ renderCart(); $("drawer").classList.add("on"); $("overlay").classList.add("on"); }
function closeOverlays(){ document.querySelectorAll(".drawer.on,.modal.on,.overlay.on").forEach(e=>e.classList.remove("on")); }

// ===== Sacola =====
let PRODUCTS = [];
const Cart = {
  get(){ try{ return JSON.parse(localStorage.getItem("udm_cart2")||"[]"); }catch(e){ return []; } },
  set(c){ try{ localStorage.setItem("udm_cart2", JSON.stringify(c)); }catch(e){} updateBadge(); },
  add(variant_id, product_id, qty=1){
    const c = Cart.get(), ex = c.find(i=>i.variant_id===variant_id);
    ex ? ex.qty += qty : c.push({variant_id, product_id, qty});
    Cart.set(c);
  },
  clear(){ Cart.set([]); }
};
function variantInfo(vid){
  for(const p of PRODUCTS){ const v=(p.variants||[]).find(v=>v.id===vid); if(v) return {...v, product:p}; }
  return null;
}
function cartLines(){
  return Cart.get().map((i,k)=>{ const v=variantInfo(i.variant_id); return v ? {k, qty:i.qty, v, p:v.product} : null; }).filter(Boolean);
}
function cartTotals(){
  const sub = cartLines().reduce((a,l)=>a+l.p.price*l.qty,0);
  // com entrega local (bairros cadastrados) o frete depende do bairro: é calculado no checkout
  if(API.localDelivery(SETTINGS)) return {sub, frete:null, total:sub};
  const frete = API.shippingFor(sub);
  return {sub, frete, total:sub+frete};
}
function updateBadge(){ const b=$("badge"); if(b) b.textContent = Cart.get().reduce((a,i)=>a+i.qty,0); }
function renderCart(){
  // remove itens que não existem mais
  const valid = Cart.get().filter(i=>variantInfo(i.variant_id));
  if(PRODUCTS.length && valid.length!==Cart.get().length) Cart.set(valid);
  const lines = cartLines(), {sub, frete, total} = cartTotals();
  $("cartItems").innerHTML = lines.length ? lines.map(({k,qty,v,p})=>`
    <div class="it"><a class="mini" href="produto?id=${p.id}" style="background:${picBg(p,v.image_url)}">${pic(p,v.image_url)}</a>
      <div><h4>${esc(p.name)}</h4><small>${esc(vLabel(v))} · ${brl(p.price)}</small>
      <div class="qty"><button data-act="dec" data-k="${k}" aria-label="Diminuir">−</button><b>${qty}</b><button data-act="inc" data-k="${k}" aria-label="Aumentar">+</button></div>
      ${qty>v.stock?`<small class="low-stock">Só restam ${v.stock}</small>`:""}</div>
      <div style="text-align:right"><b>${brl(p.price*qty)}</b><br><button class="rm" data-act="rm" data-k="${k}">remover</button></div></div>`).join("")
    : `<div class="empty">Sua sacola está vazia 🛍️<br>Explore o universo e escolha algo lindo!</div>`;
  $("cSub").textContent = brl(sub);
  $("cFrete").textContent = sub===0 ? "—" : frete===null ? "calculado no checkout" : (frete===0 ? "Grátis 🎉" : brl(frete));
  $("cTotal").textContent = brl(total);
  const D = SETTINGS.delivery, local = API.localDelivery(SETTINGS);
  const limite = local ? Number(D.free_above)||0 : C.FRETE_GRATIS, falta = limite - sub;
  $("meter").parentElement.hidden = !limite;
  if(!limite) $("shipTxt").textContent = D.city ? `🛵 Entregamos em ${D.city}${D.pickup.enabled?" · ou retire na loja":""}` : "🛵 Frete calculado pelo seu bairro";
  else $("shipTxt").textContent = sub===0 ? `Frete grátis em compras acima de ${brl(limite)}` : (falta>0 ? `Faltam ${brl(falta)} para ganhar frete grátis!` : "Você ganhou frete grátis! 🎉");
  $("meter").style.width = (limite ? Math.min(100, sub/limite*100) : 0) + "%";
  const g = $("goCheckout"); g.style.pointerEvents = lines.length ? "" : "none"; g.style.opacity = lines.length ? "" : ".5";
  updateBadge();
}

let tt;
function toast(t){ const e=$("toast"); e.textContent=t; e.classList.add("on"); clearTimeout(tt); tt=setTimeout(()=>e.classList.remove("on"),2400); }

async function loadProducts(){ PRODUCTS = await API.listProducts(); renderCart(); return PRODUCTS; }

// ===== Formulário de dados pessoais e endereço (cadastro, minha conta e checkout) =====
const onlyDigits = v => String(v||"").replace(/\D/g,"");
function maskCPF(v){ v=onlyDigits(v).slice(0,11); return v.replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d{1,2})$/,"$1-$2"); }
function maskPhone(v){ v=onlyDigits(v).slice(0,11); if(v.length<=10) return v.replace(/(\d{2})(\d)/,"($1) $2").replace(/(\d{4})(\d)/,"$1-$2"); return v.replace(/(\d{2})(\d)/,"($1) $2").replace(/(\d{5})(\d)/,"$1-$2"); }
function maskCEP(v){ v=onlyDigits(v).slice(0,8); return v.replace(/(\d{5})(\d)/,"$1-$2"); }
function validCPF(c){
  c = onlyDigits(c); if(c.length!==11 || /^(\d)\1{10}$/.test(c)) return false;
  for(let t=9;t<11;t++){ let s=0; for(let i=0;i<t;i++) s += +c[i]*(t+1-i); if(((s*10)%11)%10 !== +c[t]) return false; }
  return true;
}
const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
const GENDERS = ["Feminino","Masculino","Não-binário","Prefiro não informar"];
const PF = {
  // parts: "person" (nome, sobrenome, cpf, gênero, celular) e/ou "address"
  html(u={}, parts=["person","address"]){
    // contas antigas: separa nome/sobrenome a partir do nome completo
    if(!u.first_name && u.name){ const [f,...r] = String(u.name).trim().split(/\s+/); u = {...u, first_name:f, last_name:r.join(" ")}; }
    const v = k => esc(u[k]||"");
    let h = "";
    if(parts.includes("person")) h += `
      <div class="fgrid">
        <label class="f">Nome *<input data-pf="first_name" required autocomplete="given-name" value="${v("first_name")}"></label>
        <label class="f">Sobrenome *<input data-pf="last_name" required autocomplete="family-name" value="${v("last_name")}"></label>
        <label class="f">CPF *<input data-pf="cpf" required inputmode="numeric" placeholder="000.000.000-00" value="${esc(maskCPF(u.cpf))}"></label>
        <label class="f">Data de nascimento *<input data-pf="birth_date" type="date" required min="1900-01-01" max="${new Date().toISOString().slice(0,10)}" value="${/^\d{4}-\d{2}-\d{2}$/.test(u.birth_date||"")?u.birth_date:""}"></label>
        <label class="f">Gênero *<select data-pf="gender" required><option value="">Selecione…</option>${GENDERS.map(g=>`<option ${u.gender===g?"selected":""}>${g}</option>`).join("")}</select></label>
        <label class="f">Celular / WhatsApp *<input data-pf="phone" required inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000" value="${esc(maskPhone(u.phone))}"></label>
      </div>`;
    if(parts.includes("address")) h += `
      <div class="fgrid addr">
        <label class="f">CEP *<span class="cepwrap"><input data-pf="cep" required inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" value="${esc(maskCEP(u.cep))}"><small data-cepmsg></small></span></label>
        <label class="f span2">Rua / Avenida *<input data-pf="street" required autocomplete="address-line1" value="${v("street")}"></label>
        <label class="f">Número *<input data-pf="number" required value="${v("number")}"></label>
        <label class="f">Complemento<input data-pf="complement" placeholder="Apto, bloco… (opcional)" value="${v("complement")}"></label>
        <label class="f">Bairro *<input data-pf="neighborhood" required value="${v("neighborhood")}"></label>
        <label class="f">Cidade *<input data-pf="city" required autocomplete="address-level2" value="${v("city")}"></label>
        <label class="f">Estado *<select data-pf="state" required><option value="">UF</option>${UFS.map(x=>`<option ${String(u.state||"").toUpperCase()===x?"selected":""}>${x}</option>`).join("")}</select></label>
      </div>`;
    return h;
  },
  bind(root){
    const q = k => root.querySelector(`[data-pf="${k}"]`);
    const masks = {cpf:maskCPF, phone:maskPhone, cep:maskCEP};
    Object.entries(masks).forEach(([k,fn])=>{ const el=q(k); if(el) el.addEventListener("input", ()=>{ el.value = fn(el.value); el.setCustomValidity(""); }); });
    const cep = q("cep"); if(!cep) return;
    let last = "";
    const look = async ()=>{
      const c = onlyDigits(cep.value), msg = root.querySelector("[data-cepmsg]");
      if(c.length!==8 || c===last) return; last = c;
      msg.textContent = "Buscando endereço…"; msg.className = "";
      try{
        const r = await fetch(`https://viacep.com.br/ws/${c}/json/`); const d = await r.json();
        if(d.erro){ msg.textContent = "CEP não encontrado — preencha manualmente."; msg.className="err"; return; }
        if(d.logradouro) q("street").value = d.logradouro;
        if(d.bairro) q("neighborhood").value = d.bairro;
        q("city").value = d.localidade || ""; q("state").value = d.uf || "";
        root.dispatchEvent(new CustomEvent("pf:address", {bubbles:true}));
        msg.textContent = "✓ Endereço encontrado"; msg.className = "ok";
        (d.logradouro ? q("number") : q("street")).focus();
      }catch(e){ msg.textContent = "Não foi possível buscar o CEP — preencha manualmente."; msg.className="err"; last=""; }
    };
    cep.addEventListener("input", look); cep.addEventListener("blur", look);
  },
  // lê e valida; retorna o objeto ou lança erro (marcando o campo)
  read(root){
    const out = {};
    root.querySelectorAll("[data-pf]").forEach(el=>{ out[el.dataset.pf] = el.value.trim(); });
    const fail = (k, m) => { const el=root.querySelector(`[data-pf="${k}"]`); el.setCustomValidity(m); el.reportValidity(); el.focus(); throw new Error(m); };
    if("cpf" in out){ if(!validCPF(out.cpf)) fail("cpf","CPF inválido. Confira os números."); out.cpf = maskCPF(out.cpf); }
    if("phone" in out && onlyDigits(out.phone).length<10) fail("phone","Informe o celular com DDD.");
    if("birth_date" in out){
      const d = out.birth_date, age = d ? (Date.now()-new Date(d+"T12:00:00"))/31557600000 : -1;
      if(!d || age<0 || age>120) fail("birth_date","Informe uma data de nascimento válida.");
    }
    if("cep" in out && onlyDigits(out.cep).length!==8) fail("cep","CEP inválido.");
    if("first_name" in out) out.name = `${out.first_name} ${out.last_name}`.trim();
    if("street" in out) out.address = `${out.street}, ${out.number}${out.complement?" - "+out.complement:""} - ${out.neighborhood}`;
    return out;
  }
};

// Selo do pagamento online de um pedido (Mercado Pago)
function payTag(o){
  const ps = o.payment_status, d = o.payment_data || {};
  const how = d.method==="pix" ? "Pix" : /^(bol|pec)/.test(d.method||"") ? "boleto" : d.method ? `cartão${d.installments>1?` ${d.installments}x`:""}` : "";
  if(ps==="approved") return `<span class="pay-tag ok">✅ Pago${how?` · ${how}`:""}</span>`;
  if(["pending","in_process","authorized"].includes(ps)) return `<span class="pay-tag wait">⏳ Aguardando pagamento${how?` · ${how}`:""}</span>`;
  if(ps==="rejected") return `<span class="pay-tag bad">❌ Pagamento recusado</span>`;
  if(ps==="refunded") return `<span class="pay-tag">↩️ Pagamento devolvido</span>`;
  if(ps==="charged_back") return `<span class="pay-tag bad">⚠️ Contestação no cartão</span>`;
  if(ps==="cancelled") return `<span class="pay-tag">Pagamento expirado</span>`;
  if(ps==="amount_mismatch") return `<span class="pay-tag bad">⚠️ Valor pago diferente</span>`;
  if(o.payment===API.MP_LABEL) return `<span class="pay-tag wait">⏳ Aguardando pagamento</span>`;
  return "";
}
// Pedido pode ser pago pelo site agora?
const canPayOnline = o => o.payment===API.MP_LABEL && o.status==="novo" && o.payment_status!=="approved" && o.payment_status!=="amount_mismatch";

// Calculadora de preço pelas taxas do Mercado Pago (admin)
// opts: {settings, price(): número atual, net: valor inicial desejado, onUse(preço), onlyEnabled}
function feeCalc(root, opts){
  const id = "fc" + Math.random().toString(36).slice(2,7);
  root.innerHTML = `<div class="feecalc">
    <div class="fc-top">
      <label class="f">Quanto você quer receber (R$)<input type="number" min="0" step="0.01" id="${id}n" placeholder="Ex.: 100,00" value="${opts.net??""}"></label>
      <div class="fc-sug" id="${id}s"></div>
    </div>
    <div class="fc-scroll"><table class="table fc-table"><thead><tr><th>Forma de pagamento</th><th>Taxa</th><th>Preço necessário</th><th id="${id}h">Você recebe hoje</th></tr></thead><tbody id="${id}b"></tbody></table></div>
    <p class="muted fc-note" id="${id}x"></p></div>`;
  const q = k => root.querySelector("#"+id+k);
  function draw(){
    const S = typeof opts.settings === "function" ? opts.settings() : opts.settings;
    const F = API.mergeSettings(S).mp.fees, ms = API.feeMethods(S), net = Number(q("n").value), cur = Number(opts.price ? opts.price() : 0);
    const r90 = F.round90 !== false;
    q("h").textContent = cur > 0 ? `Você recebe a ${brl(cur)}` : "Você recebe hoje";
    q("b").innerHTML = ms.map(m=>{
      const need = net > 0 ? API.priceFor(net, m, r90) : 0, got = cur > 0 ? API.netFor(cur, m) : null;
      return `<tr><td>${esc(m.label)}</td><td class="muted">${m.rate?`${String(+m.rate.toFixed(2)).replace(".",",")}%`:""}${m.rate&&m.fixed?" + ":""}${m.fixed?brl(m.fixed):""}${!m.rate&&!m.fixed?"grátis":""}</td>
        <td><b>${need?brl(need):"—"}</b></td><td>${got===null?"—":`${brl(got)} <small class="muted">(−${brl(cur-got)})</small>`}</td></tr>`;
    }).join("");
    if(net > 0){
      const worst = ms.reduce((a,m)=> API.priceFor(net,m,r90) > API.priceFor(net,a,r90) ? m : a, ms[0]), best = API.priceFor(net, worst, r90);
      q("s").innerHTML = `<div><small class="muted">Preço sugerido (você recebe pelo menos ${brl(net)} em qualquer forma de pagamento)</small><b class="fc-price">${brl(best)}</b><small class="muted">a mais cara é: ${esc(worst.label.toLowerCase())}</small></div>
        ${opts.onUse?`<button type="button" class="btn sm" data-fcuse="${best}">Usar ${brl(best)}</button>`:""}`;
    } else q("s").innerHTML = `<small class="muted">Digite quanto quer receber para ver o preço de venda sugerido.</small>`;
    const noInst = ms.filter(m=>m.inst && !(Number(F.installments[m.inst])>0)).map(m=>m.inst);
    q("x").textContent = noInst.length ? `Parcelas sem custo cadastrado (${noInst.join(", ")}x): o Mercado Pago cobra os juros do cliente, então não são “sem juros”. Se você assume os juros, cadastre o custo de cada parcela na aba Pagamentos.` : "";
  }
  q("n").addEventListener("input", draw);
  root.addEventListener("click", e=>{ const b = e.target.closest("[data-fcuse]"); if(b && opts.onUse){ opts.onUse(+b.dataset.fcuse); draw(); } });
  draw();
  return {draw, setNet(v){ q("n").value = v; draw(); }};
}

window.UDM = {feeCalc, payTag, canPayOnline, refreshUser, Notif, PF, validCPF, maskCPF, maskPhone, maskCEP, $, esc, nl2br, onSettings, get settings(){ return SETTINGS; }, setSettings(S){ SETTINGS=API.mergeSettings(S); try{ localStorage.setItem("udm_settings", JSON.stringify(SETTINGS)); }catch(e){} settingsListeners.forEach(fn=>fn(SETTINGS)); }, brl, norm, fmtDate, safeColor, safeUrl, pic, picBg, imagesOf, vLabel, stockOf, catName, SHAPES, SHAPE_NAMES,
  renderChrome, openCart, closeOverlays, Cart, renderCart, cartLines, cartTotals, toast, loadProducts,
  get products(){ return PRODUCTS; }};
})();
