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
function pic(p){
  const url = safeUrl(p.image_url);
  if(url) return `<img src="${esc(url)}" alt="${esc(p.name)}" loading="lazy">`;
  const f = SHAPES[p.shape] || SHAPES.star;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${f(safeColor(p.color))}</svg>`;
}
const picBg = p => safeUrl(p.image_url) ? "var(--soft)" : safeColor(p.bg||"#f1e8ff");
const stockOf = p => (p.variants||[]).reduce((a,v)=>a+v.stock,0);
const catName = id => (API.CATEGORIES.find(c=>c.id===id)||{name:"Outros"}).name;

// ===== Cabeçalho / rodapé =====
function renderChrome({search=false}={}){
  const head = document.createElement("div");
  head.innerHTML = `
  ${API.mode==="demo" ? `<div class="demo-bar">Modo demonstração — os dados ficam salvos só neste navegador. Admin de teste: admin@demo.com / admin123</div>` : ""}
  <div class="promo">✨ Frete grátis acima de ${brl(C.FRETE_GRATIS)} · Parcele em até 6x sem juros ✨</div>
  <header class="site"><div class="wrap top">
    <a class="logo" href="index.html">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="11" fill="#ff4f9a"/><ellipse cx="20" cy="20" rx="19" ry="6" fill="none" stroke="#ffc94d" stroke-width="2.4" transform="rotate(-20 20 20)"/><circle cx="32" cy="8" r="2" fill="#fff"/></svg>
      <span>Universo da <em>Mari</em></span>
    </a>
    ${search ? `<label class="search">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" placeholder="Buscar vestidos, tênis, perfumes…" aria-label="Buscar produtos"></label>` : `<div style="flex:1"></div>`}
    <a class="hbtn" href="conta.html" id="accountBtn" aria-label="Minha conta">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>
      <span class="lbl" id="accountLbl">Entrar</span></a>
    <button class="hbtn cart" id="openCart" aria-label="Abrir sacola">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
      <span class="lbl">Sacola</span> <span class="badge" id="badge">0</span></button>
  </div></header>`;
  document.body.prepend(...head.childNodes);

  const foot = document.createElement("div");
  foot.innerHTML = `
  <section class="perkbar"><div class="wrap">
    <div><span class="pi">🚚</span><div><b>Frete grátis</b><small>acima de ${brl(C.FRETE_GRATIS)}</small></div></div>
    <div><span class="pi">💳</span><div><b>Até 6x sem juros</b><small>no cartão de crédito</small></div></div>
    <div><span class="pi">🔁</span><div><b>Troca grátis</b><small>em até 7 dias</small></div></div>
    <div><span class="pi">🔒</span><div><b>Compra segura</b><small>seus dados protegidos</small></div></div>
  </div></section>
  <footer class="site">
    <svg class="fstars" aria-hidden="true">${Array.from({length:40},()=>`<circle cx="${(Math.random()*100).toFixed(1)}%" cy="${(Math.random()*100).toFixed(1)}%" r="${(Math.random()*1.2+.3).toFixed(2)}" fill="#fff" opacity="${(.15+Math.random()*.4).toFixed(2)}"/>`).join("")}</svg>
    <div class="wrap fgrid-foot">
      <div class="fbrand">
        <a class="logo" href="index.html">
          <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="11" fill="#ff4f9a"/><ellipse cx="20" cy="20" rx="19" ry="6" fill="none" stroke="#ffc94d" stroke-width="2.4" transform="rotate(-20 20 20)"/><circle cx="32" cy="8" r="2" fill="#fff"/></svg>
          <span>Universo da <em>Mari</em></span></a>
        <p>Roupas, calçados, lingerie, perfumes e acessórios escolhidos com carinho — tudo num só universo. 💖</p>
        <a class="wa-btn" href="https://wa.me/${esc(C.WHATSAPP)}" target="_blank" rel="noopener">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3z"/></svg>
          <span><small>Fale com a gente</small>${esc(C.WHATSAPP_LABEL)}</span></a>
      </div>
      <nav class="fcol" aria-label="Categorias">
        <h4>Loja</h4>
        ${API.CATEGORIES.map(c=>`<a href="index.html?cat=${c.id}">${esc(c.name)}</a>`).join("")}
      </nav>
      <nav class="fcol" aria-label="Minha conta">
        <h4>Minha conta</h4>
        <a href="conta.html">Entrar ou cadastrar</a>
        <a href="conta.html">Meus pedidos</a>
        <a href="conta.html">Meus dados</a>
        <a href="#" id="footCart">Minha sacola</a>
        <a href="admin.html" id="footAdmin" class="admin-link" hidden>⚙️ Painel administrativo</a>
      </nav>
      <div class="fcol">
        <h4>Atendimento</h4>
        <span>Segunda a sábado<br>das 9h às 19h</span>
        <h4 style="margin-top:18px">Formas de pagamento</h4>
        <div class="paychips"><span>Pix</span><span>Cartão</span><span>Boleto</span></div>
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
      <a class="btn green block" id="goCheckout" href="checkout.html">Finalizar pedido</a>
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
  API.getUser().then(u=>{
    if(!u) return;
    $("accountLbl").textContent = (u.name||u.email).split(" ")[0];
    if(u.is_admin) $("footAdmin").hidden = false;   // painel só aparece para administradores
  }).catch(()=>{});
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
    <div class="it"><a class="mini" href="produto.html?id=${p.id}" style="background:${picBg(p)}">${pic(p)}</a>
      <div><h4>${esc(p.name)}</h4><small>${esc(v.size)} · ${brl(p.price)}</small>
      <div class="qty"><button data-act="dec" data-k="${k}" aria-label="Diminuir">−</button><b>${qty}</b><button data-act="inc" data-k="${k}" aria-label="Aumentar">+</button></div>
      ${qty>v.stock?`<small class="low-stock">Só restam ${v.stock}</small>`:""}</div>
      <div style="text-align:right"><b>${brl(p.price*qty)}</b><br><button class="rm" data-act="rm" data-k="${k}">remover</button></div></div>`).join("")
    : `<div class="empty">Sua sacola está vazia 🛍️<br>Explore o universo e escolha algo lindo!</div>`;
  $("cSub").textContent = brl(sub);
  $("cFrete").textContent = sub===0 ? "—" : (frete===0 ? "Grátis 🎉" : brl(frete));
  $("cTotal").textContent = brl(total);
  const falta = C.FRETE_GRATIS - sub;
  $("shipTxt").textContent = sub===0 ? `Frete grátis em compras acima de ${brl(C.FRETE_GRATIS)}` : (falta>0 ? `Faltam ${brl(falta)} para ganhar frete grátis!` : "Você ganhou frete grátis! 🎉");
  $("meter").style.width = Math.min(100, sub/C.FRETE_GRATIS*100) + "%";
  const g = $("goCheckout"); g.style.pointerEvents = lines.length ? "" : "none"; g.style.opacity = lines.length ? "" : ".5";
  updateBadge();
}

let tt;
function toast(t){ const e=$("toast"); e.textContent=t; e.classList.add("on"); clearTimeout(tt); tt=setTimeout(()=>e.classList.remove("on"),2400); }

async function loadProducts(){ PRODUCTS = await API.listProducts(); renderCart(); return PRODUCTS; }

window.UDM = {$, esc, brl, norm, fmtDate, safeColor, safeUrl, pic, picBg, stockOf, catName, SHAPES, SHAPE_NAMES,
  renderChrome, openCart, closeOverlays, Cart, renderCart, cartLines, cartTotals, toast, loadProducts,
  get products(){ return PRODUCTS; }};
})();
