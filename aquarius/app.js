/* ==========================================================
   Maqueta navegable: tienda + panel. Sin backend.
   Estado en memoria; al recargar vuelve al inicio.
   ========================================================== */
const S = {
  side: "store", palette: BRAND.palette, phone: false, notes: false, simple: false,
  route: { p: "home" }, cart: [], favs: new Set([7, 9]), user: null,
  ov: null,           // overlay abierto: cart | wa | size | modal-*
  ui: { pdp: null, f: { cat: null, sizes: [], colors: [], max: 60000, sort: "rel" }, fopen: false, authTab: "login", acct: "orders", mnav: false },
  co: { step: 1, ship: "dom", pay: "mp", gift: false, coupon: "", cp: "" , d: {} },
  admin: { logged: false, stage: "login", page: "dash", stf: "all", q: "", edit: null, order: null, seen: 1047 },
  toast: null, lastOrder: null, waits: [],
  ev: { visit: 1, view: 0, cart: 0, co: 0, buy: 0 },
};

/* ---------------- utilidades ---------------- */
const $ = s => document.querySelector(s);
const money = n => "$" + Math.round(n).toLocaleString("es-AR");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const P = id => PRODUCTS.find(p => p.id === +id);
const C = id => CUSTOMERS.find(c => c.id === +id);
const finalPrice = p => p.sale ?? p.price;
const stockOf = p => Object.values(p.stock).reduce((a, b) => a + b, 0);
const cartQty = () => S.cart.reduce((a, i) => a + i.qty, 0);
const cartSub = () => S.cart.reduce((a, i) => a + finalPrice(P(i.pid)) * i.qty, 0);
const orderTotal = o => o.total ?? o.items.reduce((a, [pid, , , q]) => a + finalPrice(P(pid)) * q, 0);
const addBizDays = n => { const d = new Date(); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++; } return d; };
const fdate = d => d.toLocaleDateString("es-AR", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
const range = (a, b) => `entre el ${fdate(addBizDays(a))} y el ${fdate(addBizDays(b))}`;
const waLink = msg => `https://wa.me/${BRAND.waNumber}?text=${encodeURIComponent(msg)}`;
const waProductMsg = (p, color, size) => BRAND.waProduct
  .replace("{producto}", p.n)
  .replace("{detalle}", (size || color) ? ` (${[size && "talle " + size, color && COLORS[color].n.toLowerCase()].filter(Boolean).join(", ")})` : "")
  .replace("{link}", `https://${BRAND.domain}/producto/${p.slug}`);
const note = (t, cls = "") => `<span class="note ${cls}">${t}</span>`;

/* ---------------- íconos ---------------- */
const WAVE = `<svg viewBox="0 0 34 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 5.5q3.75-5 7.5 0t7.5 0t7.5 0t7.5 0"/><path d="M2 12.5q3.75-5 7.5 0t7.5 0t7.5 0t7.5 0"/></svg>`;
const i = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  search: i('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  user: i('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  bag: i('<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  heart: i('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>'),
  menu: i('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  x: i('<path d="M6 6l12 12M18 6 6 18"/>'),
  truck: i('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  swap: i('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
  lock: i('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  card: i('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'),
  check: i('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  ruler: i('<path d="M3 16 16 3l5 5L8 21z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/>'),
  gift: i('<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z"/>'),
  bell: i('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  box: i('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>'),
  chart: i('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  tag: i('<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8" r="1.3"/>'),
  users: i('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14c2.5 0 4 1.5 4.6 4"/>'),
  brush: i('<path d="M14 4l6 6-8 8-6-6Z"/><path d="M6 12c-2 1-3 3-3 6 3 0 5-1 6-3"/>'),
  out: i('<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'),
  home: i('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"/>'),
  plus: i('<path d="M12 5v14M5 12h14"/>'),
  eye: i('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  sparkle: i('<path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z"/>'),
  hand: i('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-4.5a1.5 1.5 0 0 1 3 0V11m0-3a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6.5 7S5 18 4 15l-1-3.5a1.4 1.4 0 0 1 2.6-1L8 13"/>'),
  shield: i('<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  mail: i('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  funnel: i('<path d="M3 5h18l-7 8v6l-4-2v-4Z"/>'),
  globe: i('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'),
  wa: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.42 1.3-1.95 1.34-.5.05-.97.23-3.27-.68-2.76-1.09-4.5-3.92-4.64-4.1-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.24-.27.53-.34.71-.34h.51c.16 0 .38-.06.6.46.24.55.79 1.9.86 2.04.07.13.11.3.02.48-.09.18-.13.29-.27.45-.13.16-.28.35-.4.47-.13.13-.27.28-.12.55.16.27.7 1.15 1.5 1.86 1.03.92 1.89 1.2 2.16 1.34.27.13.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.13.25.09 1.58.75 1.85.88.27.13.45.2.52.31.07.11.07.65-.17 1.32Z"/></svg>`,
};

/* ---------------- ilustraciones de producto (placeholder de foto) ---------------- */
let artN = 0;
const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
const G = {
  bra: `<path d="M112 300C110 236 152 206 198 262L200 300M288 300C290 236 248 206 202 262L200 300"/><path d="M112 300Q200 326 288 300M112 300l-3 20q91 28 182 0l-3-20"/><path d="M144 224 154 140M256 224 246 140"/><path d="M128 252q8-10 16-4t16-6t14 6t14-4M226 248q14-10 14-4t16 6t14-6t16 4" opacity=".7"/>`,
  brief: `<path d="M118 200Q200 218 282 200L272 246Q238 290 216 336Q200 346 184 336Q162 290 128 246Z"/><path d="M121 216Q200 234 279 216"/><path d="M150 262q10 8 20 2t20 4t20-4t20 4t20-4" opacity=".7"/>`,
  body: `<path d="M150 110 146 200Q138 262 146 320Q170 362 200 384Q230 362 254 320Q262 262 254 200L250 110"/><path d="M146 200Q200 284 254 200"/><path d="M146 320Q176 338 186 378M254 320Q224 338 214 378"/><path d="M168 236q10 8 16 2t16 4t16-4t16 2" opacity=".7"/>`,
  pj: `<path d="M140 120 200 140 260 120 330 186 298 216 274 194 274 388H126V194L102 216 70 186Z"/><path d="M200 140 178 196M200 140 222 196M200 196V388"/><circle cx="208" cy="236" r="3"/><circle cx="208" cy="280" r="3"/><circle cx="208" cy="324" r="3"/><path d="M126 360h148" opacity=".6"/>`,
  robe: `<path d="M150 100H250L332 196 300 222 276 198 292 430H108L124 198 100 222 68 196Z"/><path d="M150 100 216 262 204 430"/><path d="M118 274Q200 290 282 274"/><path d="M190 282 172 352M206 284 222 350"/>`,
  bag: `<rect x="110" y="170" width="180" height="210" rx="26"/><path d="M110 210h180"/><path d="M124 236l16 16 16-16 16 16 16-16 16 16 16-16 16 16 16-16 16 16 16-16" opacity=".6"/>`,
};
G.set = `<g transform="translate(60 -30) scale(.7)">${G.bra}</g><g transform="translate(60 150) scale(.7)">${G.brief}</g>`;

function art(kind, colorKey, view = 0) {
  const id = "g" + (++artN);
  const c = (COLORS[colorKey] || { h: "#d9c3d0" }).h;
  const light = lum(c) > 0.55;
  const stroke = light ? "#2A1B33" : "#FFF4F7";
  const ribbon = light ? "#ffffff" : "#000000";
  const garment = view === 1
    ? `<g transform="translate(-200 -260) scale(2)">${G[kind]}</g>`
    : view === 2 ? `<g transform="translate(220 0) scale(-1 1) translate(-20 30) scale(.9)">${G[kind]}</g>` : G[kind];
  const lace = view === 1 ? `<pattern id="${id}l" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M0 22a10 10 0 0 1 20 0a10 10 0 0 1 20 0" fill="none" stroke="${stroke}" stroke-width="1.2" opacity=".35"/><circle cx="20" cy="8" r="2.2" fill="none" stroke="${stroke}" opacity=".3"/></pattern><rect width="400" height="500" fill="url(#${id}l)"/>` : "";
  const sh = [0, 60, -40][view];
  return `<div class="art"><svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><radialGradient id="${id}" cx="30%" cy="22%" r="85%"><stop offset="0" stop-color="#fff" stop-opacity="${light ? .55 : .28}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>
    <rect width="400" height="500" fill="${c}"/>
    <path d="M-20 ${380 + sh}C80 ${300 + sh} 160 ${470 + sh} 260 ${380 + sh}S420 ${300 + sh} 440 ${330 + sh}V520H-20Z" fill="${ribbon}" opacity=".08"/>
    <path d="M-20 ${120 - sh}C90 ${40 - sh} 200 ${200 - sh} 300 ${110 - sh}S430 ${60 - sh} 440 ${80 - sh}V-20H-20Z" fill="${ribbon}" opacity=".06"/>
    ${lace}
    <g fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".82">${garment}</g>
    <rect width="400" height="500" fill="url(#${id})"/>
  </svg></div>`;
}

/* ---------------- logo ---------------- */
const logo = (go = true, sub = "") => `<a class="logo" ${go ? 'href="#" data-a="go" data-p="home"' : ""} aria-label="${BRAND.name}, inicio">${WAVE}<span>${esc(BRAND.name.toLowerCase())}</span>${sub}</a>`;
const waveRule = () => `<svg class="wave-rule" viewBox="0 0 1200 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6q25-8 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/><path d="M0 14q25-8 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".3"/></svg>`;

/* ==========================================================
   TIENDA (lado clienta)
   ========================================================== */
function storeView() {
  const r = S.route;
  const pages = { home, catalog, product, checkout, mp: mpSim, ok: okPage, auth, account, favs: favsPage, contact };
  const body = (pages[r.p] || home)();
  const bare = r.p === "checkout" || r.p === "mp";
  return `${bare ? "" : announce()}${header(bare)}<main id="main">${body}</main>${bare ? "" : footer()}`;
}

function announce() {
  const items = BRAND.announce.map(t => `<span>${esc(t)} ${WAVE}</span>`).join("");
  return `<div class="announce" role="note"><div class="mq"><div class="track">${items}${items}</div><div class="still">${esc(BRAND.announce.slice(0, 2).join("  ·  "))}</div></div><button class="arrep-top" data-a="arrepOrder" data-id="">Botón de arrepentimiento</button></div>`;
}

function header(bare) {
  const nav = [["novedades", "Novedades"], ...CATEGORIES.map(c => [c.id, c.n])];
  const cur = S.route.p === "catalog" ? (S.ui.f.cat || "todo") : "";
  if (bare) return `<header class="s-header"><div class="wrap bar"><div><a href="#" class="small" data-a="go" data-p="home">Seguir comprando</a></div>${logo()}<div class="s-tools"><span class="small muted" style="display:flex;gap:6px;align-items:center">${I.lock.replace('<svg', '<svg style="width:16px"')} Compra segura</span></div></div></header>`;
  return `<header class="s-header"><div class="wrap bar">
    <div style="display:flex;align-items:center;gap:8px"><button class="icon-btn burger" data-a="mnav" aria-label="Menú">${I.menu}</button>
    <nav class="s-nav" aria-label="Categorías">${nav.slice(0, 5).map(([id, n]) => `<a href="#" data-a="cat" data-cat="${id}" class="${cur === id ? "on" : ""}">${n}</a>`).join("")}</nav></div>
    ${logo()}
    <div class="s-tools">
      <button class="icon-btn hide-sm" data-a="go" data-p="catalog" aria-label="Buscar">${I.search}</button>
      <button class="icon-btn hide-sm" data-a="go" data-p="${S.user ? "account" : "auth"}" aria-label="Mi cuenta">${I.user}</button>
      <button class="icon-btn" data-a="go" data-p="favs" aria-label="Favoritos">${I.heart}${S.favs.size ? `<span class="badge">${S.favs.size}</span>` : ""}</button>
      <button class="icon-btn" data-a="ov" data-ov="cart" aria-label="Carrito">${I.bag}${cartQty() ? `<span class="badge">${cartQty()}</span>` : ""}</button>
    </div></div>
    <div class="wrap"><nav class="mnav ${S.ui.mnav ? "open" : ""}">${nav.map(([id, n]) => `<a href="#" data-a="cat" data-cat="${id}">${n}</a>`).join("")}<a href="#" data-a="go" data-p="${S.user ? "account" : "auth"}">Mi cuenta</a><a href="#" data-a="go" data-p="contact">Contacto</a></nav></div>
  </header>`;
}

function card(p) {
  const fav = S.favs.has(p.id);
  return `<article class="card" data-a="go" data-p="product" data-id="${p.id}" tabindex="0" aria-label="${esc(p.n)}">
    <div class="tags">${p.isNew ? '<span class="tag new">Nuevo</span>' : ""}${p.sale ? `<span class="tag sale">-${Math.round(100 - p.sale / p.price * 100)}%</span>` : ""}${stockOf(p) === 0 ? '<span class="tag">Sin stock</span>' : ""}</div>
    <button class="icon-btn fav ${fav ? "on" : ""}" data-a="fav" data-id="${p.id}" aria-label="${fav ? "Quitar de" : "Agregar a"} favoritos" aria-pressed="${fav}">${I.heart}</button>
    <div class="ph">${art(p.kind, p.colors.find(c => c !== "negro") || p.colors[0])}</div>
    <button class="btn btn-primary btn-sm quick" data-a="go" data-p="product" data-id="${p.id}">Elegir talle</button>
    <div class="nm">${esc(p.n)}</div>
    <div class="pr"><span class="price">${money(finalPrice(p))}</span>${p.sale ? `<span class="strike small">${money(p.price)}</span>` : ""}</div>
    <div class="cuotas">${BRAND.cuotas} cuotas sin interés de ${money(finalPrice(p) / BRAND.cuotas)}</div>
    <div class="sws">${p.colors.map(c => `<span class="dot" style="--c:${COLORS[c].h}" title="${COLORS[c].n}"></span>`).join("")}</div>
  </article>`;
}

function caustics() {
  return `<div class="caustics" aria-hidden="true"><svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
    <defs><filter id="liq" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="140"/><feGaussianBlur stdDeviation="18"/></filter></defs>
    <g filter="url(#liq)"><circle class="blob b1" cx="780" cy="160" r="190" fill="#FF6FA3" opacity=".55"/><circle class="blob b2" cx="620" cy="470" r="210" fill="#6EE7D8" opacity=".35"/><circle class="blob b3" cx="180" cy="520" r="200" fill="#B69CFF" opacity=".4"/><circle class="blob b1" cx="300" cy="60" r="120" fill="#FFE3BF" opacity=".18"/></g>
    <g fill="none" stroke="#F6EEF8" stroke-width="1" opacity=".12">${[0, 1, 2, 3, 4, 5].map(k => `<path d="M-50 ${90 + k * 90}q60-30 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0"/>`).join("")}</g>
  </svg></div>`;
}

function home() {
  const feat = PRODUCTS.filter(p => p.feat && p.visible !== false).slice(0, 4);
  const news = PRODUCTS.filter(p => p.isNew && p.visible !== false).slice(0, 4);
  return `
  <section class="hero">${caustics()}<div class="wrap">
    <div class="hero-word" aria-hidden="true">${esc(BRAND.name.toLowerCase())}</div>
    <div class="hero-row">
      <div>
        <h1>Lencería para las que no se parecen a nadie.</h1>
        <p class="lead">Conjuntos, bodys y pijamas hechos en tandas chicas, con telas que se sienten como agua. Envíos a todo el país.</p>
        <div class="ctas"><a href="#" class="btn btn-primary" data-a="cat" data-cat="todo">Ver la colección</a><a href="#" class="btn btn-line" data-a="cat" data-cat="novedades">Novedades de verano</a></div>
        <div class="hero-stats rich"><div><b>3 cuotas</b>sin interés</div><div><b>30 días</b>para cambiar</div><div><b>48 h</b>en preparar tu pedido</div></div>
        ${note("Las fotos de Abril reemplazan estas ilustraciones. Cada paleta cambia toda la tienda.")}
      </div>
      <div class="pebbles">
        <div class="pb">${art("set", "rosa")}</div><div class="pb">${art("body", "vino")}</div><div class="pb">${art("pj", "champagne", 1)}</div>
        <button class="lbl" data-a="go" data-p="product" data-id="1">${I.sparkle.replace("<svg", '<svg style="width:16px"')} Conjunto Marea, ${money(42900)}</button>
      </div>
    </div>
  </div></section>

  <div class="trust">
    <div>${I.truck}<p style="margin:0"><b>Envíos a todo el país</b><span>Gratis desde ${money(BRAND.freeShip)}</span></p></div>
    <div>${I.swap}<p style="margin:0"><b>Cambios sin vueltas</b><span>30 días, el primero es gratis</span></p></div>
    <div>${I.shield}<p style="margin:0"><b>Pago seguro</b><span>Con Mercado Pago</span></p></div>
    <div>${I.box}<p style="margin:0"><b>Empaque discreto</b><span>Nada en la caja dice qué hay adentro</span></p></div>
  </div>

  <section class="section"><div class="wrap">
    <div class="sec-head"><div><h2>Elegí por prenda</h2></div></div>
    <div class="cats">${CATEGORIES.map(c => `<a href="#" class="cat" data-a="cat" data-cat="${c.id}">${art(c.kind, c.color)}<span>${c.n}</span></a>`).join("")}</div>
  </div></section>

  <section class="section" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><div><h2>Las más elegidas</h2><p>Lo que más se llevan este mes.</p></div><a href="#" data-a="cat" data-cat="todo">Ver todo</a></div>
    <div class="grid">${feat.map(card).join("")}</div>
  </div></section>

  <section class="section rich" style="padding-top:0"><div class="wrap">
    <div class="fit-cta"><div class="ic">${I.ruler}</div><div><h3>¿No sabés tu talle?</h3><p>Medite con un centímetro y te decimos qué talle pedir en 30 segundos. 8 de cada 10 mujeres usan un corpiño que no es su talle.</p></div><button class="btn" data-a="ov" data-ov="size">Calcular mi talle</button></div>
    ${note("Valor agregado: calculadora de talle. Menos cambios y más confianza para comprar online.")}
  </div></section>

  <section class="section" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><div><h2>Recién llegadas</h2><p>Colección verano 2027.</p></div><a href="#" data-a="cat" data-cat="novedades">Ver novedades</a></div>
    <div class="grid">${news.map(card).join("")}</div>
  </div></section>

  <div class="rich">${waveRule()}</div>
  <section class="section rich"><div class="wrap story">
    <div class="pb">${art("bra", "agua", 1)}</div>
    <div><h2>Hecha por Abril, no por una fábrica.</h2>
      <p class="muted" style="margin-top:14px">Aquarius nace de cortar, coser y probar cada prenda hasta que quede como tiene que quedar. Por eso las tandas son chicas y cada pedido sale con una nota escrita a mano.</p>
      <ul><li>${I.hand}<span>Confección propia, prenda por prenda.</span></li><li>${I.gift}<span>Opción de regalo: empaque especial, tarjeta y sin precio a la vista.</span></li><li>${I.bell}<span>¿Se agotó tu talle? Avisanos y te escribimos cuando vuelva.</span></li></ul>
      ${note("Contar la historia de la marca es lo que una marca chica tiene y una grande no.")}
    </div>
  </div></section>
  <div class="rich">${waveRule()}</div>

  <section class="section rich"><div class="wrap">
    <div class="sec-head"><div><h2>Lo que dicen las que ya compraron</h2></div></div>
    <div class="quote-row">${REVIEWS.map(r => `<figure class="quote" style="margin:0"><div class="stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div><p>“${esc(r.t)}”</p><figcaption class="who">${esc(r.n)}, ${esc(r.city)}</figcaption></figure>`).join("")}</div>
  </div></section>

  <section class="band"><div class="wrap">
    <div><h2>10% off en tu primera compra</h2><p style="margin-top:10px">Sumate a la lista y enterate antes que nadie de los lanzamientos y las tandas nuevas.</p></div>
    <form data-a="news"><label class="sr" for="nl" style="position:absolute;left:-9999px">Tu email</label><input id="nl" class="input" type="email" placeholder="Tu email" required><button class="btn btn-accent">Quiero mi 10%</button></form>
    ${note("Captura de emails para volver a venderle a la misma clienta.")}
  </div></section>`;
}

function catalog() {
  const f = S.ui.f;
  let list = PRODUCTS.filter(p => p.visible !== false);
  if (f.cat === "novedades") list = list.filter(p => p.isNew);
  else if (f.cat && f.cat !== "todo") list = list.filter(p => p.cat === f.cat);
  if (f.sizes.length) list = list.filter(p => f.sizes.some(z => p.colors.some(c => p.stock[c + "|" + z] > 0)));
  if (f.colors.length) list = list.filter(p => p.colors.some(c => f.colors.includes(c)));
  list = list.filter(p => finalPrice(p) <= f.max);
  if (f.sort === "low") list.sort((a, b) => finalPrice(a) - finalPrice(b));
  if (f.sort === "high") list.sort((a, b) => finalPrice(b) - finalPrice(a));
  if (f.sort === "new") list.sort((a, b) => b.isNew - a.isNew);
  const title = f.cat === "novedades" ? "Novedades" : f.cat && f.cat !== "todo" ? CATEGORIES.find(c => c.id === f.cat).n : "Toda la colección";
  const allSizes = ["S", "M", "L", "XL", "85", "90", "95", "100"];
  return `<div class="wrap">
    <div class="crumbs"><a href="#" data-a="go" data-p="home">Inicio</a> / ${title}</div>
    <div class="sec-head" style="margin-bottom:24px"><h1 style="font-size:clamp(2rem,5cqi,3.4rem)">${title}</h1></div>
    <div class="cat-layout">
      <aside class="filters ${S.ui.fopen ? "open" : ""}" aria-label="Filtros">
        <h4 style="margin-top:0">Prenda</h4>
        <div class="chips">${[["todo", "Todo"], ["novedades", "Novedades"], ...CATEGORIES.map(c => [c.id, c.n])].map(([id, n]) => `<button class="chip" data-a="cat" data-cat="${id}" aria-pressed="${(f.cat || "todo") === id}">${n}</button>`).join("")}</div>
        <h4>Talle con stock</h4>
        <div class="chips">${allSizes.map(z => `<button class="chip" data-a="fz" data-v="${z}" aria-pressed="${f.sizes.includes(z)}">${z}</button>`).join("")}</div>
        <h4>Color</h4>
        <div class="chips">${Object.entries(COLORS).map(([k, c]) => `<button class="chip" data-a="fc" data-v="${k}" aria-pressed="${f.colors.includes(k)}"><span class="dot" style="--c:${c.h}"></span>${c.n}</button>`).join("")}</div>
        <h4>Precio hasta ${money(f.max)}</h4>
        <input type="range" min="8000" max="60000" step="1000" value="${f.max}" data-bind="fmax" style="width:100%;accent-color:var(--accent)" aria-label="Precio máximo">
        <p style="margin-top:16px"><button class="btn-quiet small" data-a="fclear">Limpiar filtros</button></p>
      </aside>
      <section>
        <div class="toolbar"><span class="muted small">${list.length} ${list.length === 1 ? "producto" : "productos"}</span>
          <div style="display:flex;gap:8px"><button class="btn btn-line btn-sm f-toggle" data-a="fopen">Filtrar</button>
          <select class="input" data-bind="sort" aria-label="Ordenar"><option value="rel" ${f.sort === "rel" ? "selected" : ""}>Destacados</option><option value="new" ${f.sort === "new" ? "selected" : ""}>Más nuevos</option><option value="low" ${f.sort === "low" ? "selected" : ""}>Menor precio</option><option value="high" ${f.sort === "high" ? "selected" : ""}>Mayor precio</option></select></div></div>
        ${list.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${list.map(card).join("")}</div>`
          : `<div class="empty"><h3>No hay prendas con esos filtros</h3><p class="muted" style="margin-top:8px">Probá sacar algún talle o color, o consultanos: a veces hay stock que todavía no subimos.</p><button class="btn btn-line btn-sm" data-a="fclear">Limpiar filtros</button></div>`}
      </section>
    </div></div>`;
}

function pdpState(p) {
  if (!S.ui.pdp || S.ui.pdp.pid !== p.id) S.ui.pdp = { pid: p.id, color: p.colors.find(c => c !== "negro") || p.colors[0], size: null, sizeB: null, qty: 1, img: 0 };
  return S.ui.pdp;
}

function product() {
  const p = P(S.route.id); const st = pdpState(p);
  const isSet = p.kind === "set";
  const n = st.size ? p.stock[st.color + "|" + st.size] : null;
  const msg = st.size == null ? `<span class="muted">Elegí un talle para ver el stock.</span>` : n === 0 ? `Sin stock en ${st.size}, ${COLORS[st.color].n.toLowerCase()}.` : n <= 2 ? `¡Quedan ${n}! Es una tanda chica.` : `Hay stock. Sale en 48 h hábiles.`;
  const cls = st.size == null ? "" : n === 0 ? "no" : n <= 2 ? "low" : "ok";
  const ready = st.size && n > 0 && (!isSet || st.sizeB);
  const waiting = S.waits.some(w => w.pid === p.id && w.size === st.size && w.color === st.color);
  const related = PRODUCTS.filter(x => x.id !== p.id && (x.cat === p.cat || x.isNew)).slice(0, 4);
  const topSizes = p.sizes;
  return `<div class="wrap">
    <div class="crumbs"><a href="#" data-a="go" data-p="home">Inicio</a> / <a href="#" data-a="cat" data-cat="${p.cat}">${CATEGORIES.find(c => c.id === p.cat).n}</a> / ${esc(p.n)}</div>
    <div class="pdp">
      <div class="gallery">
        <div class="thumbs">${[0, 1, 2].map(k => `<button data-a="img" data-v="${k}" aria-pressed="${st.img === k}" aria-label="Foto ${k + 1}">${art(p.kind, st.color, k)}</button>`).join("")}</div>
        <div class="main">${art(p.kind, st.color, st.img)}</div>
      </div>
      <div class="pdp-info">
        <div style="display:flex;gap:6px">${p.isNew ? '<span class="tag new">Nuevo</span>' : ""}${p.sale ? '<span class="tag sale">Oferta</span>' : ""}</div>
        <h1>${esc(p.n)}</h1>
        <div style="display:flex;gap:8px;align-items:center;font-size:.9rem" class="muted rich"><span class="stars" style="margin:0">★★★★★</span> 4,8 · 23 opiniones</div>
        <div class="pr" style="margin-top:14px"><span class="price">${money(finalPrice(p))}</span>${p.sale ? `<span class="strike" style="font-size:1.1rem">${money(p.price)}</span>` : ""}</div>
        <div class="payinfo"><b>${BRAND.cuotas} cuotas sin interés</b> de ${money(finalPrice(p) / BRAND.cuotas)} · <b>${money(finalPrice(p) * (1 - BRAND.transferOff / 100))}</b> por transferencia</div>

        <div class="opt-h"><span>Color: <b>${COLORS[st.color].n}</b></span></div>
        <div class="colors">${p.colors.map(c => `<button data-a="color" data-v="${c}" aria-pressed="${st.color === c}" aria-label="${COLORS[c].n}"><span class="dot" style="--c:${COLORS[c].h}"></span></button>`).join("")}</div>

        <div class="opt-h"><span>${isSet ? "Talle de arriba" : "Talle"}</span><a href="#" data-a="ov" data-ov="size">${I.ruler.replace("<svg", '<svg style="width:15px;display:inline;vertical-align:-3px"')} Calculá tu talle</a></div>
        <div class="sizes">${topSizes.map(z => { const k = p.stock[st.color + "|" + z]; return `<button data-a="size" data-v="${z}" aria-pressed="${st.size === z}" class="${k === 0 ? "out" : ""}" aria-label="Talle ${z}${k === 0 ? ", sin stock" : ""}">${z}</button>`; }).join("")}</div>
        ${isSet ? `<div class="opt-h"><span>Talle de abajo</span><span class="tiny muted">Podés elegir talles distintos</span></div>
        <div class="sizes">${LET.map(z => `<button data-a="sizeB" data-v="${z}" aria-pressed="${st.sizeB === z}">${z}</button>`).join("")}</div>${note("Valor agregado: conjunto con talle de arriba y de abajo por separado.")}` : ""}
        <div class="stock-msg ${cls}" aria-live="polite">${msg}</div>
        ${n === 0 ? (waiting ? `<div class="alert info">${I.check.replace("<svg", '<svg style="width:18px;flex:none"')} Listo, te avisamos por email cuando vuelva el talle ${st.size}.</div>` :
          `<form class="waitlist" data-a="wait"><input class="input" type="email" placeholder="Tu email" required aria-label="Email para aviso" value="${esc(S.user?.email || "")}"><button class="btn btn-line btn-sm">${I.bell.replace("<svg", '<svg style="width:16px"')} Avisame</button></form>${note("Cada aviso le muestra a Abril qué talle y color producir.")}`) : ""}

        <div class="rich"><div class="opt-h"><span>Fit según quienes lo compraron</span></div>
        <div class="fit-meter"><div class="bar"><i style="left:52%"></i></div><div class="l"><span>Queda chico</span><span>Justo</span><span>Queda grande</span></div></div></div>

        <div class="buy"><div class="qty"><button data-a="qty" data-v="-1" aria-label="Menos">−</button><span>${st.qty}</span><button data-a="qty" data-v="1" aria-label="Más">+</button></div>
          <button class="btn btn-primary" data-a="add" ${ready ? "" : "disabled"}>${ready ? "Agregar al carrito" : st.size && n === 0 ? "Sin stock en este talle" : isSet && st.size && !st.sizeB ? "Elegí el talle de abajo" : "Elegí tu talle"}</button></div>
        <a class="btn btn-wa btn-block wa-line" target="_blank" rel="noopener" href="${waLink(waProductMsg(p, st.color, st.size))}">${I.wa.replace("<svg", '<svg style="width:20px"')} Consultanos por WhatsApp</a>
        ${note("El mensaje ya incluye producto, talle, color y link.")}
        <div class="deliv">${I.truck} Llega ${range(3, 6)} a domicilio. Gratis desde ${money(BRAND.freeShip)}.</div>

        <div class="perks" style="margin-top:20px">
          <details class="acc" open><summary>Descripción</summary><div>${esc(p.d)}</div></details>
          <details class="acc"><summary>Materiales y cuidados</summary><div>${esc(p.mat)} Lavar a mano con agua fría, secar a la sombra y no usar secarropas.</div></details>
          <details class="acc"><summary>Envíos, cambios y arrepentimiento</summary><div>Despachamos en 48 h hábiles por Correo Argentino o Andreani. El primer cambio es gratis dentro de los 30 días; por higiene, las bombachas se cambian sin uso y con el protector puesto. Si te arrepentís de la compra, tenés 10 días desde que la recibís para cancelarla con el <a href="#" data-a="arrepOrder" data-id="">botón de arrepentimiento</a>.</div></details>
        </div>
      </div>
    </div>
    <section class="reviews"><div><h3>Opiniones</h3><p class="display" style="font-size:3rem;margin:10px 0 0">4,8</p><div class="stars">★★★★★</div><p class="muted small">23 opiniones · el 87% eligió su talle habitual</p></div>
      <div>${REVIEWS.map(r => `<div class="rv"><div class="stars" style="margin:0">${"★".repeat(r.stars)}</div><p style="margin:6px 0">${esc(r.t)}</p><div class="who">${esc(r.n)}, ${esc(r.city)} · Compra verificada</div></div>`).join("")}</div></section>
    <section style="padding-bottom:80px"><div class="sec-head"><h2>Combina con</h2></div><div class="grid">${related.map(card).join("")}</div></section>
  </div>`;
}

function favsPage() {
  const list = [...S.favs].map(P);
  const msg = `Mirá mi lista de deseos de Aquarius 💝\n${list.map(p => `• ${p.n}: https://${BRAND.domain}/producto/${p.slug}`).join("\n")}`;
  return `<div class="wrap" style="padding-bottom:80px"><div class="crumbs"><a href="#" data-a="go" data-p="home">Inicio</a> / Favoritos</div>
    <div class="sec-head"><div><h1 style="font-size:clamp(2rem,5cqi,3.2rem)">Tus favoritos</h1><p>Guardalos para después o pasale la pista a quien te quiera regalar algo.</p></div>
    ${list.length ? `<a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${I.wa.replace("<svg", '<svg style="width:18px"')} Compartir mi lista</a>` : ""}</div>
    ${note("Valor agregado: la lista de deseos se comparte por WhatsApp. Cada regalo es una venta nueva.")}
    ${list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty"><h3>Todavía no guardaste nada</h3><p class="muted">Tocá el corazón en cualquier prenda para guardarla acá.</p><button class="btn btn-primary" data-a="cat" data-cat="todo">Ver la colección</button></div>`}</div>`;
}

function contact() {
  return `<div class="wrap" style="max-width:760px;padding:30px 20px 80px"><h1 style="font-size:clamp(2rem,5cqi,3rem);margin-bottom:12px">Hablemos</h1>
    <p class="muted">Respondemos de lunes a viernes de 10 a 19 h. Por WhatsApp suele ser más rápido.</p>
    <div class="row" style="flex-wrap:wrap;margin:24px 0"><a class="btn btn-wa" target="_blank" rel="noopener" href="${waLink(BRAND.waGeneral)}">${I.wa.replace("<svg", '<svg style="width:18px"')} ${BRAND.waDisplay}</a><a class="btn btn-line" href="mailto:${BRAND.email}">${BRAND.email}</a></div>
    ${note("Email con dominio propio: transmite más confianza que una casilla gratuita.")}
    <form data-a="contact" class="co-box"><div class="row"><div class="field"><label for="cn">Nombre</label><input id="cn" class="input" required></div><div class="field"><label for="ce">Email</label><input id="ce" type="email" class="input" required></div></div>
    <div class="field"><label for="cm">Mensaje</label><textarea id="cm" class="input" rows="4" required></textarea></div><button class="btn btn-primary">Enviar mensaje</button></form></div>`;
}

/* ---------------- Checkout ---------------- */
const SHIP = {
  dom: { t: "Envío a domicilio", d: "Correo Argentino", cost: 6900, days: [3, 6] },
  suc: { t: "Retiro en sucursal", d: "Andreani, la más cercana a tu código postal", cost: 4900, days: [2, 5] },
  moto: { t: "Moto en el día", d: "Solo CABA y GBA, comprando antes de las 13 h", cost: 5500, days: [0, 0] },
  pick: { t: "Retiro por el showroom", d: "Coordinamos día y horario por WhatsApp", cost: 0, days: [1, 2] },
};
function totals() {
  const sub = cartSub();
  const s = SHIP[S.co.ship];
  const ship = (S.co.ship === "dom" || S.co.ship === "suc") && sub >= BRAND.freeShip ? 0 : s.cost;
  const coupon = S.co.coupon === "BIENVENIDA10" ? sub * .1 : 0;
  const transfer = S.co.pay === "transfer" ? (sub - coupon) * BRAND.transferOff / 100 : 0;
  const gift = S.co.gift ? 2500 : 0;
  return { sub, ship, coupon, transfer, gift, total: sub - coupon - transfer + ship + gift };
}
function summary() {
  const t = totals();
  return `<aside class="summary"><div class="co-box"><h3>Tu pedido</h3>
    ${S.cart.map(it => { const p = P(it.pid); return `<div class="line-item" style="grid-template-columns:56px 1fr auto"><div class="ph">${art(p.kind, it.color)}</div><div><div class="nm">${esc(p.n)}</div><div class="var">${COLORS[it.color].n} · ${esc(it.size)} · x${it.qty}</div></div><div class="price">${money(finalPrice(p) * it.qty)}</div></div>`; }).join("")}
    <form class="row" data-a="coupon" style="margin:14px 0"><input class="input" placeholder="Código de descuento" value="${esc(S.co.coupon)}" aria-label="Código de descuento"><button class="btn btn-line btn-sm" style="flex:none">Aplicar</button></form>
    <div class="tot"><span>Subtotal</span><span class="price">${money(t.sub)}</span></div>
    ${t.coupon ? `<div class="tot" style="color:var(--ok)"><span>Cupón BIENVENIDA10</span><span>−${money(t.coupon)}</span></div>` : ""}
    ${t.transfer ? `<div class="tot" style="color:var(--ok)"><span>${BRAND.transferOff}% transferencia</span><span>−${money(t.transfer)}</span></div>` : ""}
    <div class="tot"><span>Envío</span><span>${t.ship === 0 ? "Gratis" : money(t.ship)}</span></div>
    ${t.gift ? `<div class="tot"><span>Empaque de regalo</span><span>${money(t.gift)}</span></div>` : ""}
    <div class="tot big"><span>Total</span><span class="price">${money(t.total)}</span></div>
    ${S.co.pay !== "transfer" ? `<p class="small muted" style="margin:0">o ${BRAND.cuotas} cuotas sin interés de ${money(t.total / BRAND.cuotas)}</p>` : ""}
  </div></aside>`;
}
function checkout() {
  if (!S.cart.length) return `<div class="wrap ok-page"><h2>Tu carrito está vacío</h2><p class="muted" style="margin-top:10px">Sumá alguna prenda para seguir.</p><button class="btn btn-primary" data-a="cat" data-cat="todo">Ver la colección</button></div>`;
  const st = S.co.step, d = S.co.d, u = S.user || {};
  const steps = ["Tus datos", "Envío", "Pago"].map((n, k) => `<span class="${k + 1 === st ? "on" : k + 1 < st ? "done" : ""}"><b>${k + 1 < st ? "✓" : k + 1}</b>${n}</span>`).join("<i></i>");
  let body = "";
  if (st === 1) body = `<form class="co-box" data-a="co1"><h3>Tus datos</h3>
      ${S.user ? `<p class="small muted">Comprando como <b>${esc(u.name)}</b>.</p>` : `<div class="tabs" role="tablist" style="margin-bottom:16px"><button type="button" role="tab" aria-selected="false" data-a="coLogin">Ingresar a mi cuenta</button><button type="button" role="tab" aria-selected="true">Seguir con mi email</button></div>
      <div class="alert info">${I.user.replace("<svg", '<svg style="width:18px;flex:none"')}<span>Con tu email y tu dirección te creamos la cuenta en el momento. Ahí te llega el resumen de la compra y el seguimiento; la contraseña la elegís después desde el link del email.</span></div>${note("Sin compra anónima: cada pedido queda atado a un email y una dirección, pero sin el trámite de registrarse antes.")}`}
      <div class="row"><div class="field"><label for="f1">Email</label><input id="f1" name="email" type="email" autocomplete="email" class="input" required value="${esc(d.email || u.email || "lucia.fernandez@mail.com")}"></div><div class="field"><label for="f2">Celular</label><input id="f2" name="tel" type="tel" autocomplete="tel" class="input" placeholder="11 2345 6789" value="${esc(d.tel || "11 2345 6789")}"></div></div>
      <div class="row"><div class="field"><label for="f3">Nombre y apellido</label><input id="f3" name="name" autocomplete="name" class="input" required value="${esc(d.name || u.name || "Lucía Fernández")}"></div><div class="field"><label for="f4">DNI</label><input id="f4" name="dni" inputmode="numeric" class="input" placeholder="Para la factura" value="${esc(d.dni || "")}"></div></div>
      <label class="check"><input type="checkbox" checked> Acepto recibir ofertas y novedades por email. Me puedo dar de baja cuando quiera.</label>
      <div style="margin-top:20px"><button class="btn btn-primary">Continuar al envío</button></div></form>`;
  if (st === 2) body = `<form class="co-box" data-a="co2"><h3>¿Cómo te lo llevamos?</h3>
      <div class="row" style="align-items:flex-end"><div class="field" style="max-width:200px"><label for="cp">Código postal</label><input id="cp" class="input" inputmode="numeric" value="${esc(S.co.cp || "1414")}" data-bind="cp"></div><p class="small muted" style="flex:2">Fechas estimadas para el CP ${esc(S.co.cp || "1414")}.</p></div>
      ${Object.entries(SHIP).map(([k, s]) => { const free = (k === "dom" || k === "suc") && cartSub() >= BRAND.freeShip; return `<label class="opt ${S.co.ship === k ? "on" : ""}"><input type="radio" name="ship" ${S.co.ship === k ? "checked" : ""} data-a="ship" data-v="${k}"><span class="grow"><span class="t">${s.t}</span><span class="d" style="display:block">${s.d}</span><span class="d" style="display:block;color:var(--ink)">${k === "moto" ? "Llega hoy" : k === "pick" ? "Listo " + range(...s.days) : "Llega " + range(...s.days)}</span></span><span class="r">${s.cost === 0 || free ? "Gratis" : money(s.cost)}</span></label>`; }).join("")}
      ${S.co.ship !== "pick" ? `<div class="row"><div class="field" style="flex:2"><label for="ad">Calle y número</label><input id="ad" name="addr" class="input" autocomplete="street-address" required value="Av. Siempre Viva 742"></div><div class="field"><label for="ap">Piso / depto</label><input id="ap" class="input" placeholder="Opcional"></div></div><div class="row"><div class="field"><label for="lo">Localidad</label><input id="lo" name="city" class="input" required value="CABA"></div><div class="field"><label for="pr">Provincia</label><select id="pr" class="input"><option>Ciudad de Buenos Aires</option><option>Buenos Aires</option><option>Córdoba</option><option>Santa Fe</option><option>Mendoza</option></select></div></div>` : ""}
      <div class="gift"><label class="check"><input type="checkbox" data-a="gift" ${S.co.gift ? "checked" : ""}> <span><b>Es para regalo</b> (+${money(2500)})<br><span class="muted small">Caja de regalo, tarjeta con tu mensaje y sin precio a la vista.</span></span></label>
      ${S.co.gift ? `<textarea class="input" rows="2" style="margin-top:10px" placeholder="Tu mensaje para la tarjeta" aria-label="Mensaje de regalo"></textarea>` : ""}</div>
      ${note("Valor agregado: opción de regalo con tarjeta. Sube el ticket en fechas especiales.")}
      <div style="margin-top:20px;display:flex;gap:10px"><button type="button" class="btn btn-quiet" data-a="costep" data-v="1">Volver</button><button class="btn btn-primary">Continuar al pago</button></div></form>`;
  if (st === 3) body = `<div class="co-box"><h3>¿Cómo querés pagar?</h3>
      <label class="opt ${S.co.pay === "mp" ? "on" : ""}"><input type="radio" name="pay" data-a="pay" data-v="mp" ${S.co.pay === "mp" ? "checked" : ""}><span class="grow"><span class="t"><span class="mp-badge">Mercado Pago</span></span><span class="d" style="display:block;margin-top:4px">Dinero en cuenta, tarjetas guardadas o Cuotas sin tarjeta. Te llevamos a Mercado Pago y volvés acá.</span></span></label>
      <label class="opt ${S.co.pay === "card" ? "on" : ""}"><input type="radio" name="pay" data-a="pay" data-v="card" ${S.co.pay === "card" ? "checked" : ""}><span class="grow"><span class="t">Tarjeta de crédito o débito</span><span class="d" style="display:block">Visa, Mastercard, American Express, Naranja X, Cabal. Hasta ${BRAND.cuotas} cuotas sin interés.</span>
        ${S.co.pay === "card" ? `<div class="card-form"><div class="field card-num"><label for="cc">Número de tarjeta</label><input id="cc" class="input" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" data-bind="cc"><span class="brand" id="ccb"></span></div>
          <div class="field"><label for="cn2">Nombre como figura en la tarjeta</label><input id="cn2" class="input" autocomplete="cc-name"></div>
          <div class="row"><div class="field"><label for="ce2">Vencimiento</label><input id="ce2" class="input" placeholder="MM/AA" autocomplete="cc-exp"></div><div class="field"><label for="cv">Código de seguridad</label><input id="cv" class="input" placeholder="123" inputmode="numeric" autocomplete="cc-csc"></div></div>
          <div class="field"><label for="cq">Cuotas</label><select id="cq" class="input"><option>1 pago de ${money(totals().total)}</option><option selected>3 cuotas sin interés de ${money(totals().total / 3)}</option><option>6 cuotas de ${money(totals().total * 1.18 / 6)} (CFT 37,9%)</option></select></div>
          <div class="secure-note">${I.lock} Los datos de tu tarjeta los procesa Mercado Pago de forma cifrada. Aquarius nunca los ve ni los guarda.</div>
          ${note("Seguridad: la tarjeta se tokeniza en Mercado Pago. La tienda no toca datos sensibles.")}</div>` : ""}</span></label>
      <label class="opt ${S.co.pay === "transfer" ? "on" : ""}"><input type="radio" name="pay" data-a="pay" data-v="transfer" ${S.co.pay === "transfer" ? "checked" : ""}><span class="grow"><span class="t">Transferencia bancaria</span><span class="d" style="display:block">${BRAND.transferOff}% de descuento. Te mostramos el alias al confirmar y te reservamos el pedido 48 h.</span></span><span class="r" style="color:var(--ok)">−${BRAND.transferOff}%</span></label>
      <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-quiet" data-a="costep" data-v="2">Volver</button><button class="btn btn-primary" data-a="place">${S.co.pay === "mp" ? "Pagar con Mercado Pago" : S.co.pay === "card" ? `Pagar ${money(totals().total)}` : "Confirmar pedido"}</button></div>
      <div class="secure-note">${I.shield} Conexión segura. Al comprar aceptás los <a href="#">términos</a> y la <a href="#">política de privacidad</a>.</div></div>`;
  return `<div class="wrap"><div class="co"><div><div class="co-steps">${steps}</div>${body}</div>${summary()}</div></div>`;
}
function mpSim() {
  return `<div class="wrap"><div class="mp-sim" role="region" aria-label="Simulación de Mercado Pago"><header><span>mercado pago</span><span style="font-weight:500">${money(totals().total)}</span></header><div class="b">
    <p style="margin:0 0 4px;font-weight:600">¿Cómo querés pagar?</p><p style="margin:0 0 14px;color:#777;font-size:.88rem">Pago a ${BRAND.name}</p>
    <label class="opt on"><input type="radio" checked name="m"><span class="grow"><span class="t">Dinero disponible</span><span class="d" style="display:block;color:#777">Saldo en cuenta</span></span></label>
    <label class="opt"><input type="radio" name="m"><span class="grow"><span class="t">Visa terminada en 4242</span><span class="d" style="display:block;color:#777">Hasta 3 cuotas sin interés</span></span></label>
    <label class="opt"><input type="radio" name="m"><span class="grow"><span class="t">Cuotas sin tarjeta</span></span></label>
    <button class="pay" data-a="mpPay">Pagar</button>
    <p style="font-size:.78rem;color:#888;text-align:center;margin:12px 0 0">Pantalla simulada para la maqueta. En la tienda real es el checkout oficial de Mercado Pago.</p></div></div></div>`;
}
function okPage() {
  const o = S.lastOrder; if (!o) return home();
  return `<div class="wrap ok-page"><div class="ring">${I.check}</div>
    <h1 style="font-size:clamp(2rem,5cqi,3rem)">${o.st === "pend" ? "¡Pedido reservado!" : "¡Gracias por tu compra!"}</h1>
    <p class="muted" style="margin-top:12px">Pedido <b>#${o.id}</b>. Te mandamos el resumen a <b>${esc(o.email)}</b>.</p>
    <p><button class="btn btn-line btn-sm" data-a="mail" data-id="${o.id}">${I.mail.replace("<svg", '<svg style="width:16px"')} Ver el email que te llegó</button></p>
    ${o.st === "pend" ? `<div class="co-box" style="text-align:left;margin-top:24px"><h3>Datos para transferir</h3><p style="margin:0">Alias: <b>aquarius.lenceria</b><br>Titular: Abril (a confirmar)<br>Monto: <b>${money(o.total)}</b></p><p class="small muted" style="margin:10px 0 0">Mandanos el comprobante por WhatsApp o respondiendo el email. Reservamos tu pedido 48 h.</p></div>` : ""}
    <div class="co-box" style="text-align:left"><h3>¿Qué sigue?</h3><ul class="timeline"><li>Preparamos tu pedido en 48 h hábiles.</li><li>Te mandamos el código de seguimiento por email y WhatsApp.</li><li>Llega ${range(3, 6)}.</li></ul></div>
    ${o.newAcct ? `<div class="alert info" style="text-align:left">${I.user.replace("<svg", '<svg style="width:18px;flex:none"')}<span>Tu cuenta quedó creada con <b>${esc(o.email)}</b>. En el email tenés un link para elegir tu contraseña.</span></div>` : ""}
    <button class="btn btn-primary" data-a="go" data-p="account">Ver mi pedido</button>
    <p style="margin-top:20px"><a href="#" data-a="go" data-p="home">Volver a la tienda</a></p></div>`;
}

/* ---------------- Cuenta ---------------- */
function auth() {
  const t = S.ui.authTab;
  return `<section class="auth"><div class="side">${caustics()}<div class="msg"><h2 style="font-size:clamp(1.8rem,4cqi,2.8rem)">${t === "login" ? "Qué bueno verte de nuevo." : "Sumate a Aquarius."}</h2><p style="color:#C9BFE3;margin-top:10px">Seguí tus pedidos, guardá favoritos y comprá más rápido.</p></div></div>
    <div class="form"><div class="tabs" role="tablist"><button role="tab" aria-selected="${t === "login"}" data-a="authTab" data-v="login">Ingresar</button><button role="tab" aria-selected="${t === "reg"}" data-a="authTab" data-v="reg">Crear cuenta</button></div>
    <form data-a="login">
      ${t === "reg" ? `<div class="field"><label for="an">Nombre</label><input id="an" class="input" autocomplete="name" value="Camila Ríos" required></div>` : ""}
      <div class="field"><label for="ae">Email</label><input id="ae" type="email" class="input" autocomplete="email" value="cami.rios@mail.com" required></div>
      <div class="field"><label for="ap2">Contraseña</label><input id="ap2" type="password" class="input" autocomplete="${t === "reg" ? "new-password" : "current-password"}" value="demo-demo" required>${t === "reg" ? '<span class="tiny muted">Mínimo 10 caracteres.</span>' : ""}</div>
      ${t === "reg" ? `<label class="check" style="margin-bottom:14px"><input type="checkbox" checked> Quiero el 10% de bienvenida y novedades por email</label>` : `<p style="text-align:right;margin-top:-6px"><a href="#" class="small" data-a="toast" data-v="Si hay una cuenta con ese email, te llega un link para crear una contraseña nueva.">¿Olvidaste tu contraseña?</a></p>`}
      <button class="btn btn-primary btn-block">${t === "reg" ? "Crear cuenta" : "Ingresar"}</button>
      <div class="or">o</div>
      <button type="button" class="btn btn-line btn-block" data-a="googleLogin"><svg viewBox="0 0 24 24" style="width:18px"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12s4.3 9.7 9.7 9.7c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12Z"/></svg> Continuar con Google</button>
      ${S.ui.regSent ? `<div class="alert info" style="margin-top:16px">${I.mail.replace("<svg", '<svg style="width:18px;flex:none"')}<span>Si ese email puede registrarse, en unos minutos te llega un mensaje para activar tu cuenta. Revisá también la carpeta de spam. <a href="#" data-a="activate">Simular el link del email</a></span></div>` : ""}
      ${S.ui.loginErr ? `<div class="alert" style="margin-top:16px">Email o contraseña incorrectos.</div>` : ""}
      ${note("Anti enumeración: registro, ingreso y recuperación responden siempre lo mismo, exista o no el email, y en el mismo tiempo.")}
    </form></div></section>`;
}
function account() {
  if (!S.user) { S.route = { p: "auth" }; return auth(); }
  const mine = ORDERS.filter(o => o.cust === S.user.cid || o.email === S.user.email);
  const tab = S.ui.acct;
  const tabs = [["orders", "Mis pedidos"], ["data", "Mis datos"], ["addr", "Direcciones"], ["favs", "Favoritos"]];
  let body = "";
  if (tab === "orders") body = mine.length ? mine.map(o => { const k = FLOW.indexOf(o.st); return `<div class="order-card"><div class="top"><div><b>Pedido #${o.id}</b><div class="small muted">${o.date} · ${money(orderTotal(o))}</div></div><span class="st ${ST[o.st].c}">${ST[o.st].n}</span></div>
      <div style="display:flex;gap:10px">${o.items.map(([pid, c]) => `<div style="width:48px;height:60px;border-radius:6px;overflow:hidden;position:relative">${art(P(pid).kind, c)}</div>`).join("")}</div>
      ${o.st !== "cancel" ? `<div class="otrack">${FLOW.map((f, j) => `${j ? `<span class="${j <= k ? "on" : ""}"></span>` : ""}<i class="${j <= k ? "on" : ""}"></i>`).join("")}</div><div class="otrack-l">${FLOW.map(f => `<span>${ST[f].n}</span>`).join("")}</div>` : ""}
      ${o.track && o.track !== "—" ? `<p class="small" style="margin:12px 0 0">Seguimiento: <b>${o.track}</b> · <a href="#">Ver en Correo Argentino</a></p>` : ""}
      <p style="margin:12px 0 0;display:flex;gap:14px;flex-wrap:wrap" class="small"><a href="${waLink(`¡Hola! Consulto por mi pedido #${o.id}`)}" target="_blank" rel="noopener">Consultar por este pedido</a><a href="#" data-a="mail" data-id="${o.id}">Ver el email de la compra</a><a href="${waLink(`¡Hola! Quiero cambiar un talle del pedido #${o.id}`)}" target="_blank" rel="noopener">Pedir un cambio</a></p>
      ${o.st !== "cancel" ? `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line);display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="arrep" data-a="arrepOrder" data-id="${o.id}">Botón de arrepentimiento</button><span class="tiny muted">Podés cancelar esta compra hasta 10 días después de recibirla.</span></div>` : `<p class="tiny muted" style="margin:10px 0 0">Compra cancelada. Te devolvimos el dinero por el mismo medio de pago.</p>`}
      ${o.arrep ? `<div class="alert" style="margin-top:10px">Solicitud de arrepentimiento enviada. Código de trámite: <b>${o.arrep}</b></div>` : ""}</div>`; }).join("")
    : `<div class="empty"><h3>Todavía no hiciste pedidos</h3><button class="btn btn-primary" data-a="cat" data-cat="todo">Ver la colección</button></div>`;
  if (tab === "data") body = `<form class="co-box" data-a="toast" data-v="Datos guardados"><div class="row"><div class="field"><label>Nombre</label><input class="input" value="${esc(S.user.name)}"></div><div class="field"><label>Email</label><input class="input" value="${esc(S.user.email)}"></div></div><div class="row"><div class="field"><label>Celular</label><input class="input" value="11 5555 0123"></div><div class="field"><label>Cumpleaños</label><input class="input" placeholder="dd/mm" value="21/01"></div></div><p class="tiny muted">Para tu cumple te regalamos un 15% ♒</p><button class="btn btn-primary">Guardar cambios</button></form>`;
  if (tab === "addr") body = `<div class="co-box"><b>Casa</b><p class="muted" style="margin:6px 0 0">Av. Siempre Viva 742, CABA (1414)</p></div><button class="btn btn-line btn-sm">${I.plus.replace("<svg", '<svg style="width:16px"')} Agregar dirección</button>`;
  if (tab === "favs") body = `<div class="grid">${[...S.favs].map(P).map(card).join("")}</div>`;
  return `<div class="wrap"><div class="acct"><nav aria-label="Mi cuenta"><p style="padding:0 14px"><b>Hola, ${esc(S.user.name.split(" ")[0])}</b></p>${tabs.map(([k, n]) => `<button data-a="acct" data-v="${k}" aria-current="${tab === k}">${n}</button>`).join("")}<button data-a="logout">Cerrar sesión</button></nav><section>${body}</section></div></div>`;
}

function footer() {
  return `<footer class="s-footer"><div class="wrap">
    <div class="cols">
      <div>${logo()}<p class="muted small" style="margin-top:16px;max-width:34ch">Lencería de autora, hecha en tandas chicas. Envíos a todo el país desde Buenos Aires.</p>
        <p class="small" style="margin:0"><a href="mailto:${BRAND.email}">${BRAND.email}</a><br><a href="#">${BRAND.instagram}</a><br><a href="${waLink(BRAND.waGeneral)}" target="_blank" rel="noopener">WhatsApp ${BRAND.waDisplay}</a></p></div>
      <div><h4>Comprar</h4><ul>${CATEGORIES.map(c => `<li><a href="#" data-a="cat" data-cat="${c.id}">${c.n}</a></li>`).join("")}</ul></div>
      <div><h4>Ayuda</h4><ul><li><a href="#" data-a="ov" data-ov="size">Guía de talles</a></li><li><a href="#">Envíos</a></li><li><a href="#">Cambios y devoluciones</a></li><li><a href="#">Preguntas frecuentes</a></li><li><a href="#" data-a="go" data-p="contact">Contacto</a></li></ul></div>
      <div><h4>Pagá como quieras</h4><div class="pay-logos"><span>Mercado Pago</span><span>Visa</span><span>Mastercard</span><span>Amex</span><span>Naranja X</span><span>Transferencia</span></div>
        <div style="display:flex;gap:12px;align-items:center;margin-top:18px"><div class="afip">Data fiscal<br>QR</div><span class="tiny muted">Defensa de las y los Consumidores. <a href="#">Reclamos</a></span></div></div>
    </div>
    <div class="legal"><span>© 2027 ${BRAND.name}. Todos los derechos reservados.</span><span style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><a href="#">Términos</a><a href="#">Privacidad</a><a href="#" data-a="arrepOrder" data-id="">Botón de arrepentimiento</a>${note("El trámite se hace desde cada pedido. Dejamos este link chico porque la Res. 424/2020 pide acceso desde la página principal.")}</span></div>
  </div></footer>`;
}

/* ---------------- Overlays de la tienda ---------------- */
function cartDrawer() {
  const sub = cartSub(); const left = Math.max(0, BRAND.freeShip - sub);
  return `<div class="scrim" data-a="close"></div><aside class="drawer" role="dialog" aria-label="Carrito" aria-modal="true">
    <header><h3>Tu carrito (${cartQty()})</h3><button class="icon-btn" data-a="close" aria-label="Cerrar">${I.x}</button></header>
    ${S.cart.length ? `<div class="items">${S.cart.map((it, k) => { const p = P(it.pid); return `<div class="line-item"><div class="ph">${art(p.kind, it.color)}</div><div><div class="nm">${esc(p.n)}</div><div class="var">${COLORS[it.color].n} · Talle ${esc(it.size)}</div><div class="qty" style="margin-top:8px"><button data-a="cq" data-k="${k}" data-v="-1" aria-label="Menos">−</button><span>${it.qty}</span><button data-a="cq" data-k="${k}" data-v="1" aria-label="Más">+</button></div><button class="rm" data-a="crm" data-k="${k}">Quitar</button></div><div class="price">${money(finalPrice(p) * it.qty)}</div></div>`; }).join("")}</div>
    <footer><div class="free-ship">${left ? `Te faltan <b>${money(left)}</b> para el envío gratis.` : "¡Tenés envío gratis! ♒"}</div><div class="meter"><i style="width:${Math.min(100, sub / BRAND.freeShip * 100)}%"></i></div>
      <div class="tot"><span>Subtotal</span><span class="price">${money(sub)}</span></div>
      <div class="tot small muted"><span>Envío estimado</span><span>${left ? "desde " + money(4900) : "Gratis"}</span></div>
      <div class="tot big"><span>Total estimado</span><span class="price">${money(sub + (left ? 4900 : 0))}</span></div>
      <button class="btn btn-primary btn-block" data-a="toCheckout">Iniciar compra</button>
      <p class="small muted" style="text-align:center;margin:10px 0 0">o ${BRAND.cuotas} cuotas sin interés de ${money(sub / BRAND.cuotas)}</p>
      ${note("Barra de envío gratis: incentiva a sumar una prenda más.")}</footer>`
    : `<div class="items"><div class="empty" style="margin-top:20px"><h3>Tu carrito está vacío</h3><p class="muted">Las novedades de verano ya están online.</p><button class="btn btn-primary" data-a="cat" data-cat="novedades">Ver novedades</button></div></div>`}
  </aside>`;
}
function waPop() {
  return `<div class="wa-pop" role="dialog" aria-label="WhatsApp"><header><div class="av">${WAVE}</div><div><b>${BRAND.name}</b><div class="tiny" style="opacity:.85">Suele responder en menos de 1 hora</div></div><button class="icon-btn" style="margin-left:auto;color:#fff" data-a="close" aria-label="Cerrar">${I.x}</button></header>
    <div class="body"><div class="bubble">¡Hola! 👋 Soy Abril. ¿En qué te puedo ayudar?</div></div>
    <div class="opts">${[["Tengo una consulta", BRAND.waGeneral], ["Quiero ayuda con mi talle", "¡Hola Aquarius! Necesito ayuda para elegir mi talle."], ["Consultar por mi pedido", "¡Hola Aquarius! Quería consultar por mi pedido #"], ["Ventas por mayor", "¡Hola Aquarius! Me interesa comprar por mayor."]].map(([t, m]) => `<a href="${waLink(m)}" target="_blank" rel="noopener">${t}</a>`).join("")}</div></div>`;
}
function sizeModal() {
  const r = S.ui.sizeRes;
  return `<div class="scrim" data-a="close"></div><div class="modal" role="dialog" aria-modal="true" aria-label="Calculá tu talle"><button class="icon-btn x" data-a="close" aria-label="Cerrar">${I.x}</button>
    <h3 style="font-size:1.7rem">Calculá tu talle</h3><p class="muted small" style="margin-top:6px">Medite sin ajustar el centímetro, con un corpiño sin relleno.</p>
    <form data-a="calc"><div class="row"><div class="field"><label for="m1">Contorno bajo busto (cm)</label><input id="m1" class="input" inputmode="numeric" value="${r?.a || 74}"></div><div class="field"><label for="m2">Contorno de busto (cm)</label><input id="m2" class="input" inputmode="numeric" value="${r?.b || 90}"></div></div>
    <div class="field"><label for="m3">Contorno de cadera (cm)</label><input id="m3" class="input" inputmode="numeric" value="${r?.c || 96}"></div>
    <button class="btn btn-primary btn-block">Ver mi talle</button></form>
    ${r ? `<div class="size-res"><span class="small">Tu talle en Aquarius</span><b>Corpiño ${r.bra} · Bombacha ${r.let}</b><span class="small">Copa ${r.cup}. En conjuntos podés elegir arriba y abajo por separado.</span></div>` : ""}
    <table class="tbl" style="margin-top:18px"><thead><tr><th>Talle</th><th>Busto</th><th>Bajo busto</th><th>Cadera</th></tr></thead><tbody><tr><td>S / 85</td><td>82–87</td><td>68–72</td><td>88–93</td></tr><tr><td>M / 90</td><td>88–93</td><td>73–77</td><td>94–99</td></tr><tr><td>L / 95</td><td>94–99</td><td>78–82</td><td>100–105</td></tr><tr><td>XL / 100</td><td>100–105</td><td>83–87</td><td>106–111</td></tr></tbody></table>
    <p class="tiny muted" style="margin:10px 0 0">Tabla de ejemplo: se reemplaza por la de Abril.</p></div>`;
}
function arrepModal() {
  return `<div class="scrim" data-a="close"></div><div class="modal" role="dialog" aria-modal="true" aria-label="Botón de arrepentimiento"><button class="icon-btn x" data-a="close" aria-label="Cerrar">${I.x}</button>
    <h3 style="font-size:1.6rem">Arrepentimiento de compra</h3><p class="muted small" style="margin-top:6px">Tenés 10 días corridos desde que recibiste tu pedido para cancelarlo sin dar explicaciones.</p>
    ${S.ui.arrepOrder ? `<form data-a="arrep"><div class="co-box" style="padding:14px 16px"><b>Pedido #${S.ui.arrepOrder}</b><div class="small muted">${esc(S.user?.email || "")}</div></div><div class="field"><label for="am">Motivo (opcional)</label><textarea id="am" class="input" rows="2"></textarea></div><button class="btn btn-primary">Cancelar esta compra</button></form>`
    : `<p class="small">La forma más rápida es desde <a href="#" data-a="go" data-p="${S.user ? "account" : "auth"}">Mi cuenta</a>, en el pedido que querés cancelar. Si compraste con tu email, completá estos datos:</p><form data-a="arrep"><div class="row"><div class="field"><label>Número de pedido</label><input class="input" placeholder="#1047" required></div><div class="field"><label>Email de la compra</label><input type="email" class="input" required></div></div><button class="btn btn-primary">Enviar solicitud</button></form>`}
    <p class="tiny muted" style="margin:12px 0 0">Te enviamos un código de trámite por email dentro de las 24 h.</p></div>`;
}

/* ==========================================================
   PANEL DE ABRIL
   ========================================================== */
const ADM = [["dash", "Resumen", "chart"], ["orders", "Pedidos", "box"], ["products", "Productos y stock", "tag"], ["customers", "Clientas", "users"], ["coupons", "Descuentos", "sparkle"], ["mailing", "Ofertas por mail", "mail"], ["metrics", "Métricas", "funnel"], ["brand", "Marca y tienda", "brush"]];
function adminView() {
  const A = S.admin;
  if (!A.logged) return adminLogin();
  const newCount = ORDERS.filter(o => o.st === "paid" || o.st === "pend").length;
  const pages = { dash: aDash, orders: aOrders, products: aProducts, customers: aCustomers, coupons: aCoupons, mailing: aMail, metrics: aMetrics, brand: aBrand };
  return `<div class="adm"><aside class="adm-side"><div class="in">${logo(false, '<small style="display:none"></small>')}<span class="small muted" style="padding:0 12px 12px;margin-top:-10px">Panel de ${esc(BRAND.name)}</span>
    ${ADM.map(([k, n, ic]) => `<button data-a="apage" data-v="${k}" aria-current="${A.page === k}">${I[ic]}${n}${k === "orders" && newCount ? `<span class="count">${newCount}</span>` : ""}</button>`).join("")}
    <div class="bottom"><button data-a="side" data-v="store">${I.eye}Ver mi tienda</button><button data-a="alogout">${I.out}Cerrar sesión</button></div></div></aside>
    <div style="min-width:0"><nav class="adm-tabs">${ADM.map(([k, n]) => `<button class="chip" data-a="apage" data-v="${k}" aria-pressed="${A.page === k}">${n}</button>`).join("")}</nav>
    <main class="adm-main">${pages[A.page]()}</main></div></div>`;
}
function adminLogin() {
  const code = S.admin.stage === "code";
  return `<div class="adm-login"><form class="box" data-a="alogin">${logo(false)}
    ${code ? `<h2 style="font-size:1.6rem">Revisá tu email</h2><p class="muted small" style="margin:8px 0 18px">Te mandamos un código de 6 dígitos a abril@${BRAND.domain}.</p>
      <div class="field"><label for="c6">Código</label><input id="c6" class="input" inputmode="numeric" autocomplete="one-time-code" value="482 913" style="letter-spacing:.3em;font-size:1.3rem;text-align:center"></div>
      <button class="btn btn-primary btn-block">Entrar al panel</button>${note("Doble verificación: aunque alguien sepa la contraseña de Abril, no entra.")}`
    : `<h2 style="font-size:1.6rem">Hola, Abril</h2><p class="muted small" style="margin:8px 0 18px">Entrá para ver tus ventas y pedidos.</p>
      <div class="field"><label for="ae1">Email</label><input id="ae1" class="input" type="email" autocomplete="username" value="abril@${BRAND.domain}"></div>
      <div class="field"><label for="ap1">Contraseña</label><input id="ap1" class="input" type="password" autocomplete="current-password" value="demo-demo-demo"></div>
      <button class="btn btn-primary btn-block">Continuar</button><p class="tiny muted" style="margin:14px 0 0;text-align:center">Panel privado: sólo Abril (y quien ella autorice) puede entrar.</p>`}
  </form></div>`;
}
function chart() {
  const W = 640, H = 220, pad = 30, max = 260000, bw = (W - pad) / WEEKS.length;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ventas por semana, últimas 12 semanas">
    ${[0, 100000, 200000].map(v => { const y = H - 24 - (v / max) * (H - 40); return `<line class="grid-l" x1="${pad}" x2="${W}" y1="${y}" y2="${y}"/><text x="0" y="${y + 4}">${v / 1000}k</text>`; }).join("")}
    ${WEEKS.map(([l, v], k) => { const h = (v / max) * (H - 40), x = pad + k * bw + 6; return `<rect class="bar ${k === WEEKS.length - 1 ? "cur" : ""}" x="${x}" y="${H - 24 - h}" width="${bw - 12}" height="${h}" rx="4"><title>Semana del ${l}: ${money(v)}</title></rect>${k % 2 === 1 || k === WEEKS.length - 1 ? `<text x="${x + (bw - 12) / 2}" y="${H - 6}" text-anchor="middle">${l}</text>` : ""}`; }).join("")}
  </svg>`;
}
function aDash() {
  const toPrep = ORDERS.filter(o => o.st === "paid").length, toConfirm = ORDERS.filter(o => o.st === "pend").length;
  const low = [];
  PRODUCTS.forEach(p => Object.entries(p.stock).forEach(([k, n]) => { if (n <= 1) low.push([p, k, n]); }));
  const fresh = ORDERS.filter(o => o.id > S.admin.seen);
  return `<div class="adm-top"><div><h1>Hola, Abril</h1><p>Así viene diciembre. Datos de ejemplo.</p></div><button class="btn btn-primary btn-sm" data-a="newProd">${I.plus.replace("<svg", '<svg style="width:16px"')} Cargar producto</button></div>
    ${fresh.length ? `<div class="alert info">${I.sparkle.replace("<svg", '<svg style="width:18px;flex:none"')}<span><b>¡Venta nueva!</b> Pedido #${fresh[0].id} de ${esc(fresh[0].name || C(fresh[0].cust)?.n)} por ${money(orderTotal(fresh[0]))}. <a href="#" data-a="aorder" data-id="${fresh[0].id}">Ver pedido</a></span></div>` : ""}
    <div class="kpis">
      <div class="kpi"><div class="k">Ventas de diciembre</div><div class="v">${money(684300 + fresh.reduce((a, o) => a + orderTotal(o), 0))}</div><div class="d up">+18% vs. noviembre</div></div>
      <div class="kpi"><div class="k">Pedidos</div><div class="v">${19 + fresh.length}</div><div class="d up">+5 vs. noviembre</div></div>
      <div class="kpi"><div class="k">Ticket promedio</div><div class="v">${money(36016)}</div><div class="d up">+6%</div></div>
      <div class="kpi"><div class="k">Visitas que compran</div><div class="v">1,4%</div><div class="d muted">2.140 visitas</div></div>
    </div>
    <div class="two">
      <section class="panel"><header><h3>Ventas por semana</h3><span class="small muted">Últimas 12 semanas</span></header>${chart()}</section>
      <section class="panel"><header><h3>Para hacer hoy</h3></header>
        <div class="list-row"><span class="st st-paid">${toPrep}</span><span class="grow">pedidos pagos para preparar</span><a href="#" class="small" data-a="aflt" data-v="paid">Ver</a></div>
        <div class="list-row"><span class="st st-pend">${toConfirm}</span><span class="grow">transferencias para confirmar</span><a href="#" class="small" data-a="aflt" data-v="pend">Ver</a></div>
        <div class="list-row"><span class="st st-cancel">${low.length}</span><span class="grow">variantes con 1 o 0 unidades</span><a href="#" class="small" data-a="apage" data-v="products">Ver</a></div>
        <div class="list-row"><span class="st st-ship">23</span><span class="grow">consultas por WhatsApp esta semana</span></div>
        <div class="list-row"><span class="st st-pend">18</span><span class="grow">carritos abandonados esta semana (${money(612400)})</span><a href="#" class="small" data-a="apage" data-v="metrics">Ver</a></div>
      </section>
    </div>
    <div class="two-eq">
      <section class="panel demand"><header><h3>Qué te están pidiendo</h3><span class="small muted">Avisos de “avisame cuando vuelva”</span></header>
        ${[...WAITLIST, ...S.waits.map(w => ({ ...w, n: 1 }))].map(w => { const p = P(w.pid); return `<div class="list-row"><div class="ph">${art(p.kind, w.color)}</div><div class="grow"><div>${esc(p.n)}</div><div class="small muted">${COLORS[w.color].n} · Talle ${w.size}</div></div><b>${w.n}</b><span class="small muted">esperando</span></div>`; }).join("")}
        ${note("Valor agregado: Abril sabe qué producir en la próxima tanda antes de cortar tela.")}</section>
      <section class="panel"><header><h3>Lo más vendido</h3><span class="small muted">Diciembre</span></header>
        ${[[7, 8], [1, 7], [9, 5], [6, 4], [2, 3]].map(([id, u]) => { const p = P(id); return `<div class="list-row"><div class="ph">${art(p.kind, p.colors[0])}</div><div class="grow"><div>${esc(p.n)}</div><div class="small muted">${money(finalPrice(p))}</div></div><b>${u}</b><span class="small muted">vendidos</span></div>`; }).join("")}
        <h4 style="margin:18px 0 8px;font-family:var(--font-body);font-size:.95rem">Cómo te encontraron</h4>
        ${[["Instagram", 58], ["WhatsApp", 21], ["Google", 14], ["Directo", 7]].map(([n, v]) => `<div style="display:grid;grid-template-columns:90px 1fr 40px;gap:10px;align-items:center;font-size:.88rem;margin-bottom:6px"><span>${n}</span><div class="meter" style="margin:0"><i style="width:${v}%"></i></div><span class="muted" style="text-align:right">${v}%</span></div>`).join("")}
      </section>
    </div>`;
}
function aOrders() {
  const A = S.admin;
  const list = ORDERS.filter(o => (A.stf === "all" || o.st === A.stf) && (!A.q || (`${o.id} ${o.name || C(o.cust)?.n}`).toLowerCase().includes(A.q.toLowerCase())));
  const cnt = k => ORDERS.filter(o => o.st === k).length;
  return `<div class="adm-top"><div><h1>Pedidos</h1><p>Cambiá el estado y la clienta recibe el aviso por email.</p></div><button class="btn btn-line btn-sm" data-a="toast" data-v="Exportamos los pedidos a Excel">Exportar</button></div>
    <section class="panel"><div class="filters-bar"><input class="input" placeholder="Buscar por número o clienta" value="${esc(A.q)}" data-bind="aq" aria-label="Buscar pedidos">
      <button class="chip" data-a="aflt" data-v="all" aria-pressed="${A.stf === "all"}">Todos (${ORDERS.length})</button>${Object.entries(ST).map(([k, s]) => `<button class="chip" data-a="aflt" data-v="${k}" aria-pressed="${A.stf === k}">${s.n} (${cnt(k)})</button>`).join("")}</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pedido</th><th>Fecha</th><th>Clienta</th><th>Productos</th><th>Pago</th><th class="num">Total</th><th>Estado</th></tr></thead><tbody>
    ${list.map(o => `<tr class="click" data-a="aorder" data-id="${o.id}" tabindex="0"><td><b>#${o.id}</b>${o.id > A.seen ? ' <span class="tag new">Nuevo</span>' : ""}</td><td class="small">${o.date}</td><td>${esc(o.name || C(o.cust)?.n)}</td><td class="small">${o.items.map(([pid, , , q]) => `${q}× ${esc(P(pid).n)}`).join("<br>")}</td><td class="small">${o.pay}</td><td class="num">${money(orderTotal(o))}</td><td><span class="st ${ST[o.st].c}">${ST[o.st].n}</span></td></tr>`).join("")}
    </tbody></table></div>${list.length ? "" : `<div class="empty" style="margin-top:14px">No hay pedidos con ese filtro.</div>`}</section>`;
}
function orderModal() {
  const o = ORDERS.find(x => x.id === S.admin.order); const c = C(o.cust) || { n: o.name, e: o.email, city: "CABA" };
  const k = FLOW.indexOf(o.st); const next = FLOW[k + 1];
  const labels = { paid: "Marcar como pagado", prep: "Empezar a preparar", ship: "Marcar como enviado", done: "Marcar como entregado" };
  const waMsg = `¡Hola ${c.n.split(" ")[0]}! Te escribimos de ${BRAND.name}: tu pedido #${o.id} está ${ST[o.st].n.toLowerCase()}.${o.track && o.track !== "—" ? " Código de seguimiento: " + o.track : ""} ¡Gracias por elegirnos! ♒`;
  return `<div class="scrim" data-a="close"></div><div class="modal wide" role="dialog" aria-modal="true" aria-label="Pedido ${o.id}"><button class="icon-btn x" data-a="close" aria-label="Cerrar">${I.x}</button>
    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><h3 style="font-size:1.7rem">Pedido #${o.id}</h3><span class="st ${ST[o.st].c}">${ST[o.st].n}</span></div><p class="small muted" style="margin:4px 0 18px">${o.date}</p>
    <div class="two-eq"><div>
      ${o.items.map(([pid, col, size, q]) => { const p = P(pid); return `<div class="list-row"><div class="ph">${art(p.kind, col)}</div><div class="grow"><div>${esc(p.n)}</div><div class="small muted">${COLORS[col].n} · Talle ${size} · x${q}</div></div><span class="price">${money(finalPrice(p) * q)}</span></div>`; }).join("")}
      <div class="tot big" style="margin-top:12px"><span>Total</span><span>${money(orderTotal(o))}</span></div>
      <p class="small" style="margin:0"><b>Pago:</b> ${o.pay}<br><b>Envío:</b> ${o.ship}${o.gift ? "<br><b>🎁 Es para regalo</b>" : ""}</p>
    </div><div>
      <div class="co-box" style="padding:16px"><b>${esc(c.n)}</b><p class="small muted" style="margin:4px 0 0">${esc(c.e)}<br>${esc(c.city)}</p></div>
      ${o.st === "prep" || o.st === "ship" ? `<div class="field"><label for="trk">Código de seguimiento</label><input id="trk" class="input" value="${esc(o.track && o.track !== "—" ? o.track : "")}" placeholder="CA000000000AR" data-bind="track"></div>` : ""}
      <div style="display:flex;flex-direction:column;gap:8px">
        ${next && o.st !== "cancel" ? `<button class="btn btn-primary" data-a="ost" data-v="${next}">${labels[next]}</button>` : ""}
        <a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(waMsg)}">${I.wa.replace("<svg", '<svg style="width:18px"')} Avisarle por WhatsApp</a>
        <button class="btn btn-line" data-a="toast" data-v="Etiqueta de envío lista para imprimir">Imprimir etiqueta</button>
        <button class="btn btn-quiet small" data-a="mail" data-id="${o.id}">Ver el email que recibió</button>
        ${o.st !== "cancel" && o.st !== "done" ? `<button class="btn-quiet small" data-a="ost" data-v="cancel">Cancelar pedido</button>` : ""}
      </div></div></div></div>`;
}
function aProducts() {
  const q = (S.admin.pq || "").toLowerCase();
  const list = PRODUCTS.filter(p => !q || p.n.toLowerCase().includes(q));
  return `<div class="adm-top"><div><h1>Productos y stock</h1><p>${PRODUCTS.length} productos. Lo que cargues acá aparece al instante en la tienda.</p></div><button class="btn btn-primary btn-sm" data-a="newProd">${I.plus.replace("<svg", '<svg style="width:16px"')} Cargar producto</button></div>
    ${note("Abril carga fotos, precios y stock sola, sin depender del programador.")}
    <section class="panel"><div class="filters-bar"><input class="input" placeholder="Buscar producto" value="${esc(S.admin.pq || "")}" data-bind="pq" aria-label="Buscar productos"></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Producto</th><th class="num">Precio</th><th>Stock por talle</th><th>Visible</th><th>Destacado</th><th></th></tr></thead><tbody>
    ${list.map(p => { const byS = {}; p.sizes.forEach(z => byS[z] = p.colors.reduce((a, c) => a + p.stock[c + "|" + z], 0)); return `<tr><td><div class="ph">${art(p.kind, p.colors[0])}</div></td><td><b style="font-weight:500">${esc(p.n)}</b><div class="small muted">${CATEGORIES.find(c => c.id === p.cat).n} · ${p.colors.length} colores</div></td><td class="num">${money(finalPrice(p))}${p.sale ? `<div class="small strike">${money(p.price)}</div>` : ""}</td>
      <td><div class="stock-cell">${p.sizes.map(z => `<span class="${byS[z] === 0 ? "zero" : byS[z] <= 2 ? "low" : ""}">${z}: ${byS[z]}</span>`).join("")}</div></td>
      <td><label class="switch"><input type="checkbox" ${p.visible !== false ? "checked" : ""} data-a="pvis" data-id="${p.id}" aria-label="Visible en la tienda"><i></i></label></td>
      <td><label class="switch"><input type="checkbox" ${p.feat ? "checked" : ""} data-a="pfeat" data-id="${p.id}" aria-label="Destacado en el inicio"><i></i></label></td>
      <td><button class="btn btn-line btn-sm" data-a="editProd" data-id="${p.id}">Editar</button></td></tr>`; }).join("")}
    </tbody></table></div></section>`;
}
function prodModal() {
  const e = S.admin.edit; const p = e.id ? P(e.id) : null;
  const d = e.draft;
  return `<div class="scrim" data-a="close"></div><form class="modal wide" role="dialog" aria-modal="true" aria-label="${p ? "Editar producto" : "Nuevo producto"}" data-a="saveProd"><button type="button" class="icon-btn x" data-a="close" aria-label="Cerrar">${I.x}</button>
    <h3 style="font-size:1.7rem;margin-bottom:18px">${p ? "Editar producto" : "Nuevo producto"}</h3>
    <div class="upload">${d.colors.slice(0, 3).map((c, k) => `<div class="ph">${art(d.kind, c, k)}</div>`).join("")}<div class="add" title="Subir fotos">+</div><p style="flex-basis:100%;margin:6px 0 0">Arrastrá tus fotos acá o tocá + para subirlas desde el celu. Se optimizan solas.</p></div>
    <div class="row" style="margin-top:16px"><div class="field" style="flex:2"><label for="pn">Nombre</label><input id="pn" name="n" class="input" required value="${esc(d.n)}"></div>
      <div class="field"><label for="pc">Categoría</label><select id="pc" name="cat" class="input">${CATEGORIES.map(c => `<option value="${c.id}" ${d.cat === c.id ? "selected" : ""}>${c.n}</option>`).join("")}</select></div></div>
    <div class="row"><div class="field"><label for="pp">Precio</label><input id="pp" name="price" class="input" inputmode="numeric" required value="${d.price}"></div><div class="field"><label for="ps">Precio de oferta</label><input id="ps" name="sale" class="input" inputmode="numeric" placeholder="Opcional" value="${d.sale ?? ""}"></div></div>
    <div class="field"><label for="pd">Descripción</label><textarea id="pd" name="d" class="input" rows="2">${esc(d.d)}</textarea></div>
    <div class="field"><label>Colores</label><div class="chips" style="display:flex;flex-wrap:wrap;gap:6px">${Object.entries(COLORS).map(([k, c]) => `<button type="button" class="chip" data-a="pcol" data-v="${k}" aria-pressed="${d.colors.includes(k)}"><span class="dot" style="--c:${c.h}"></span>${c.n}</button>`).join("")}</div></div>
    <div class="field"><label>Stock por talle y color</label>
      <div class="var-grid" style="grid-template-columns:130px repeat(${d.sizes.length},1fr)"><span></span>${d.sizes.map(z => `<span class="h" style="justify-content:center">${z}</span>`).join("")}
      ${d.colors.map(c => `<span class="h"><span class="dot" style="--c:${COLORS[c].h}"></span>${COLORS[c].n}</span>${d.sizes.map(z => `<input inputmode="numeric" aria-label="Stock ${COLORS[c].n} ${z}" data-bind="stk" data-k="${c}|${z}" value="${d.stock[c + "|" + z] ?? 0}">`).join("")}`).join("")}</div></div>
    <div class="sw-row"><span>Marcar como novedad</span><label class="switch"><input type="checkbox" name="isNew" ${d.isNew ? "checked" : ""}><i></i></label></div>
    <div class="sw-row"><span>Destacar en el inicio</span><label class="switch"><input type="checkbox" name="feat" ${d.feat ? "checked" : ""}><i></i></label></div>
    <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px"><button type="button" class="btn btn-quiet" data-a="close">Cancelar</button><button class="btn btn-primary">${p ? "Guardar cambios" : "Publicar producto"}</button></div>
  </form>`;
}
function aCustomers() {
  const all = [...CUSTOMERS];
  return `<div class="adm-top"><div><h1>Clientas</h1><p>${all.length} clientas · ${all.filter(c => c.news).length} suscriptas al newsletter</p></div><button class="btn btn-line btn-sm" data-a="toast" data-v="Lista de emails copiada para tu newsletter">Exportar emails</button></div>
    <section class="panel"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nombre</th><th>Ciudad</th><th class="num">Pedidos</th><th class="num">Total comprado</th><th>Última compra</th><th>Newsletter</th><th></th></tr></thead><tbody>
    ${all.sort((a, b) => b.total - a.total).map(c => `<tr><td><b style="font-weight:500">${esc(c.n)}</b><div class="small muted">${esc(c.e)}</div></td><td>${esc(c.city)}</td><td class="num">${c.orders}</td><td class="num">${money(c.total)}</td><td class="small">${c.last}</td><td>${c.news ? '<span class="st st-done">Sí</span>' : '<span class="st st-cancel">No</span>'}</td><td><a class="small" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`¡Hola ${c.n.split(" ")[0]}! Te escribo de ${BRAND.name} ♒`)}">Escribirle</a></td></tr>`).join("")}
    </tbody></table></div></section>
    <div class="alert info">${I.sparkle.replace("<svg", '<svg style="width:18px;flex:none"')} <span><b>Camila Ríos</b> compró 4 veces. Podés mandarle un cupón de clienta frecuente.</span></div>`;
}
function aCoupons() {
  return `<div class="adm-top"><div><h1>Descuentos</h1><p>Cupones para newsletter, fechas especiales o clientas frecuentes.</p></div><button class="btn btn-primary btn-sm" data-a="toast" data-v="Cupón creado">${I.plus.replace("<svg", '<svg style="width:16px"')} Crear cupón</button></div>
    <section class="panel">${COUPONS.map((c, k) => `<div class="sw-row"><div><b style="font-family:var(--font-display)">${c.code}</b><div class="small muted">${esc(c.d)} · ${c.uses} usos</div></div><label class="switch"><input type="checkbox" ${c.on ? "checked" : ""} data-a="cpn" data-k="${k}" aria-label="Activar ${c.code}"><i></i></label></div>`).join("")}</section>
    <section class="panel"><header><h3>Fechas que conviene preparar</h3></header><div class="list-row"><span class="grow">San Valentín</span><span class="muted small">14 de febrero</span></div><div class="list-row"><span class="grow">Hot Sale</span><span class="muted small">mayo</span></div><div class="list-row"><span class="grow">Día de la Madre</span><span class="muted small">octubre</span></div><div class="list-row"><span class="grow">CyberMonday</span><span class="muted small">noviembre</span></div></section>`;
}
function aBrand() {
  const prev = waProductMsg(P(1), "rosa", "M");
  return `<div class="adm-top"><div><h1>Marca y tienda</h1><p>Cambiá colores, textos y datos de contacto sin tocar código.</p></div></div>
    ${note("Esta pantalla es la base reutilizable: para otro cliente se cambia la marca acá.")}
    <section class="panel"><header><h3>Paleta de colores</h3><span class="small muted">Se aplica a toda la tienda al instante</span></header>
      <div class="pal-pick">${PALETTES.map(p => `<button data-a="pal" data-v="${p.id}" aria-pressed="${S.palette === p.id}"><div class="strip">${p.c.map(c => `<i style="background:${c}"></i>`).join("")}</div><b>${p.name}</b><div class="small muted">${p.desc}</div></button>`).join("")}</div></section>
    <div class="two-eq">
      <section class="panel"><header><h3>Identidad</h3></header>
        <div class="field"><label>Logo</label><div class="upload" style="padding:14px;justify-content:flex-start;align-items:center">${logo(false)}<span class="small" style="margin-left:auto">Logo provisorio · <a href="#">Subir el definitivo</a></span></div></div>
        <div class="field"><label for="bn">Nombre de la marca</label><input id="bn" class="input" value="${esc(BRAND.name)}" data-bind="bname"></div>
        <div class="field"><label for="ba">Mensajes de la barra superior (uno por línea)</label><textarea id="ba" class="input" rows="4" data-bind="bann">${esc(BRAND.announce.join("\n"))}</textarea></div>
        <div class="field"><label>Dominio</label><div class="co-box" style="padding:12px 14px;margin:0;display:flex;gap:10px;align-items:center">${I.globe.replace("<svg", '<svg style="width:18px"')}<b>${BRAND.domain}</b><span class="st st-done" style="margin-left:auto">Activo con candado</span></div></div>
      </section>
      <section class="panel"><header><h3>WhatsApp y contacto</h3></header>
        <div class="row"><div class="field"><label for="bw">Número de WhatsApp</label><input id="bw" class="input" value="${esc(BRAND.waDisplay)}"></div><div class="field"><label for="be">Email de contacto</label><input id="be" class="input" value="${esc(BRAND.email)}"></div></div>
        <div class="field"><label for="bt">Mensaje cuando consultan por un producto</label><textarea id="bt" class="input" rows="2" data-bind="watpl">${esc(BRAND.waProduct)}</textarea><span class="tiny muted">Podés usar {producto}, {detalle} y {link}.</span></div>
        <div class="wa-preview"><div>${esc(prev)}</div></div>
      </section>
    </div>
    <div class="two-eq">
      <section class="panel"><header><h3>Pagos</h3></header>
        <div class="sw-row"><span><span class="mp-badge">Mercado Pago</span> <span class="small muted">Cuenta conectada</span></span><span class="st st-done">Activo</span></div>
        <div class="sw-row"><span>Cuotas sin interés</span><select class="input" style="width:auto" data-bind="cuotas">${[1, 3, 6].map(n => `<option ${BRAND.cuotas === n ? "selected" : ""}>${n}</option>`).join("")}</select></div>
        <div class="sw-row"><span>Descuento por transferencia</span><select class="input" style="width:auto" data-bind="toff">${[0, 5, 10, 15].map(n => `<option value="${n}" ${BRAND.transferOff === n ? "selected" : ""}>${n}%</option>`).join("")}</select></div>
      </section>
      <section class="panel"><header><h3>Envíos</h3></header>
        <div class="sw-row"><span>Envío gratis desde</span><input class="input" style="width:130px" value="${BRAND.freeShip}" data-bind="fship" inputmode="numeric"></div>
        <div class="sw-row"><span>Correo Argentino</span><label class="switch"><input type="checkbox" checked><i></i></label></div>
        <div class="sw-row"><span>Andreani</span><label class="switch"><input type="checkbox" checked><i></i></label></div>
        <div class="sw-row"><span>Moto en el día (CABA y GBA)</span><label class="switch"><input type="checkbox" checked><i></i></label></div>
        <div class="sw-row"><span>Retiro por el showroom</span><label class="switch"><input type="checkbox" checked><i></i></label></div>
      </section>
    </div>`;
}

/* ---------------- Email de confirmación (vista previa) ---------------- */
function mailModal() {
  const o = ORDERS.find(x => x.id === S.ui.mailOrder); if (!o) return "";
  const c = C(o.cust) || { n: o.name, e: o.email };
  const sub = o.items.reduce((a, [pid, , , q]) => a + finalPrice(P(pid)) * q, 0);
  const t = o.tot || { sub, coupon: 0, transfer: 0, ship: sub >= BRAND.freeShip ? 0 : 6900, gift: 0, total: orderTotal(o) };
  const link = `https://${BRAND.domain}/mi-cuenta/pedidos/${o.id}`;
  const row = (a, b, st = "") => `<tr><td style="padding:4px 0;${st}">${a}</td><td style="padding:4px 0;text-align:right;${st}">${b}</td></tr>`;
  return `<div class="scrim" data-a="close"></div><div class="modal wide" role="dialog" aria-modal="true" aria-label="Email de confirmación" style="padding:0;background:#ECE8F3">
    <button class="icon-btn x" data-a="close" aria-label="Cerrar" style="color:#16102F">${I.x}</button>
    <div style="padding:14px 22px;border-bottom:1px solid #d8d2e6;font:14px/1.5 system-ui,sans-serif;color:#555">
      <div><b style="color:#222">De:</b> ${esc(BRAND.name)} &lt;pedidos@${BRAND.domain}&gt;</div><div><b style="color:#222">Para:</b> ${esc(c.e)}</div><div><b style="color:#222">Asunto:</b> Tu pedido #${o.id} está confirmado ♒</div></div>
    <div style="max-width:560px;margin:22px auto 26px;background:#fff;color:#1B1540;border-radius:14px;overflow:hidden;font-family:var(--font-body)">
      <div style="background:#120F2B;padding:26px;text-align:center">${logo(false)}</div>
      <div style="padding:26px 28px">
        <h2 style="font-size:1.6rem;color:#1B1540">¡Gracias, ${esc(c.n.split(" ")[0])}!</h2>
        <p style="color:#555;margin-top:8px">${o.st === "pend" ? `Reservamos tu pedido 48 h. Transferí <b>${money(t.total)}</b> al alias <b>aquarius.lenceria</b> y respondé este email con el comprobante.` : "Recibimos tu pago. Te avisamos apenas despachemos tu pedido."}</p>
        <p style="margin:0 0 14px;color:#555;font-size:.9rem">Pedido <b style="color:#1B1540">#${o.id}</b> · ${o.date}</p>
        <table style="width:100%;border-collapse:collapse;font-size:.92rem">
          ${o.items.map(([pid, col, size, q]) => { const p = P(pid); return `<tr style="border-top:1px solid #eee"><td style="padding:10px 10px 10px 0;width:52px"><div style="width:48px;height:60px;border-radius:8px;overflow:hidden;position:relative">${art(p.kind, col)}</div></td><td style="padding:10px 0"><a href="https://${BRAND.domain}/producto/${p.slug}" style="color:#1B1540;font-weight:500">${esc(p.n)}</a><div style="color:#777;font-size:.84rem">${COLORS[col].n} · Talle ${esc(size)} · ${q} × ${money(finalPrice(p))}</div></td><td style="text-align:right">${money(finalPrice(p) * q)}</td></tr>`; }).join("")}
        </table>
        <table style="width:100%;border-collapse:collapse;font-size:.92rem;margin-top:10px;border-top:1px solid #eee;padding-top:8px">
          ${row("Subtotal", money(t.sub))}${t.coupon ? row("Cupón", "−" + money(t.coupon)) : ""}${t.transfer ? row("Descuento transferencia", "−" + money(t.transfer)) : ""}${row("Envío", t.ship ? money(t.ship) : "Gratis")}${t.gift ? row("Empaque de regalo", money(t.gift)) : ""}${row("<b>Total</b>", "<b>" + money(t.total) + "</b>", "font-size:1.05rem;padding-top:8px")}
        </table>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px;font-size:.86rem;color:#555">
          <div><b style="color:#1B1540">Envío</b><br>${esc(o.ship)}<br>${esc(o.addr || c.city || "")}<br>Llega ${range(3, 6)}</div>
          <div><b style="color:#1B1540">Pago</b><br>${esc(o.pay)}</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a href="#" style="background:#1B1540;color:#fff;text-decoration:none;border-radius:999px;padding:11px 20px;font-weight:500">Ver mi pedido</a><a href="${waLink("¡Hola! Consulto por mi pedido #" + o.id)}" target="_blank" rel="noopener" style="border:1px solid #1B1540;color:#1B1540;text-decoration:none;border-radius:999px;padding:10px 20px">Consultar por WhatsApp</a></div>
        <p style="font-size:.8rem;color:#888;margin:14px 0 0;word-break:break-all">${link}</p>
        ${o.newAcct ? `<p style="background:#F3EEFB;border-radius:10px;padding:12px 14px;font-size:.88rem;margin-top:16px">Creamos tu cuenta con este email. <a href="#" style="color:#D62F6B">Elegí tu contraseña</a> para seguir tus pedidos y comprar más rápido.</p>` : ""}
      </div>
      <div style="background:#F6F3FA;padding:18px 28px;font-size:.78rem;color:#888;line-height:1.6">${esc(BRAND.name)} · ${BRAND.email} · ${BRAND.instagram}<br>¿Te arrepentiste? Podés cancelar esta compra desde <a href="#" style="color:#888">el botón de arrepentimiento de tu pedido</a> hasta 10 días después de recibirla.</div>
    </div>
    ${note("Llega solo al confirmar la compra. Cada vez que cambia el estado del pedido, sale otro email parecido.")}
  </div>`;
}

/* ---------------- Panel: ofertas por mail ---------------- */
const AUTOS = [
  { n: "Bienvenida con 10% off", when: "Cuando se registra", sent: 41, open: 62, sales: 214300, on: true },
  { n: "Carrito abandonado", when: "3 horas después de dejar prendas en el carrito", sent: 28, open: 54, sales: 168900, on: true },
  { n: "Volvé a comprar", when: "30 días después de su última compra", sent: 19, open: 47, sales: 76400, on: true },
  { n: "Feliz cumple con 15% off", when: "El día de su cumpleaños", sent: 4, open: 75, sales: 38900, on: true },
  { n: "Volvió tu talle", when: "Cuando cargás stock de un talle que pidió", sent: 12, open: 81, sales: 92100, on: true },
  { n: "Lanzamientos", when: "Cuando publicás un producto marcado como novedad", sent: 0, open: 0, sales: 0, on: false },
];
function aMail() {
  const subs = CUSTOMERS.filter(c => c.news).length + 33;
  const tab = S.admin.mtab || "auto";
  const autos = `<section class="panel"><header><h3>Envíos automáticos</h3><span class="small muted">Se mandan solos, sin que tengas que hacer nada</span></header>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Email</th><th>Cuándo sale</th><th class="num">Enviados</th><th class="num">Abiertos</th><th class="num">Ventas que generó</th><th>Activo</th></tr></thead><tbody>
      ${AUTOS.map((a, k) => `<tr><td><b style="font-weight:500">${a.n}</b></td><td class="small muted">${a.when}</td><td class="num">${a.sent}</td><td class="num">${a.open ? a.open + "%" : "–"}</td><td class="num">${a.sales ? money(a.sales) : "–"}</td><td><label class="switch"><input type="checkbox" ${a.on ? "checked" : ""} data-a="auto" data-k="${k}" aria-label="Activar ${a.n}"><i></i></label></td></tr>`).join("")}
      </tbody></table></div></section>`;
  const camp = `<div class="two">
      <section class="panel"><header><h3>Nueva oferta</h3></header>
        <div class="field"><label for="ms">Asunto</label><input id="ms" class="input" value="${esc(S.admin.mSubj ?? "☀️ Verano Aquarius: 15% en pijamas y batas")}" data-bind="msubj"></div>
        <div class="field"><label for="mb">Mensaje</label><textarea id="mb" class="input" rows="3" data-bind="mbody">${esc(S.admin.mBody ?? "Llegaron los satenes frescos para las noches de calor. Usá el código VERANO15 hasta el 31 de enero.")}</textarea></div>
        <div class="row"><div class="field"><label for="mc">Cupón</label><select id="mc" class="input">${COUPONS.map(c => `<option>${c.code}</option>`).join("")}<option>Sin cupón</option></select></div>
          <div class="field"><label for="ma">A quién</label><select id="ma" class="input"><option>Todas las suscriptas (${subs})</option><option>Compraron en los últimos 90 días (27)</option><option>Se registraron y nunca compraron (19)</option><option>Compraron pijamas o batas (11)</option></select></div></div>
        <div class="row"><div class="field"><label for="md">Día</label><input id="md" class="input" value="Vie 18/12"></div><div class="field"><label for="mh">Hora</label><input id="mh" class="input" value="19:00"></div></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" data-a="toast" data-v="Oferta programada para el viernes 18/12 a las 19 h">Programar envío</button><button class="btn btn-line" data-a="toast" data-v="Te mandamos una prueba a abril@${BRAND.domain}">Mandarme una prueba</button></div>
      </section>
      <section class="panel"><header><h3>Así le llega</h3></header>
        <div style="background:#fff;color:#1B1540;border-radius:12px;overflow:hidden;border:1px solid #e6e0ef">
          <div style="background:#120F2B;padding:16px;text-align:center">${logo(false)}</div>
          <div style="padding:18px"><b id="mPrevS">${esc(S.admin.mSubj ?? "☀️ Verano Aquarius: 15% en pijamas y batas")}</b><p id="mPrevB" style="color:#555;font-size:.9rem;margin:8px 0 12px">${esc(S.admin.mBody ?? "Llegaron los satenes frescos para las noches de calor. Usá el código VERANO15 hasta el 31 de enero.")}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${[9, 10].map(id => { const p = P(id); return `<div><div style="aspect-ratio:4/5;border-radius:10px;overflow:hidden;position:relative">${art(p.kind, p.colors[0])}</div><div style="font-size:.8rem;margin-top:4px">${esc(p.n)}</div></div>`; }).join("")}</div>
          <div style="margin-top:14px;background:#1B1540;color:#fff;text-align:center;border-radius:999px;padding:10px;font-weight:500">Ver la colección</div>
          <p style="font-size:.72rem;color:#999;margin:12px 0 0;text-align:center">Recibís este email porque te suscribiste en ${BRAND.domain}. <u>Darme de baja</u></p></div></div>
      </section></div>`;
  return `<div class="adm-top"><div><h1>Ofertas por mail</h1><p>Le llegan solo a las ${subs} clientas registradas que aceptaron recibir emails.</p></div></div>
    ${note("Todas las ofertas tienen link para darse de baja, como pide la Ley de Protección de Datos Personales.")}
    <div class="filters-bar"><button class="chip" data-a="mtab" data-v="auto" aria-pressed="${tab === "auto"}">Automáticos</button><button class="chip" data-a="mtab" data-v="camp" aria-pressed="${tab === "camp"}">Mandar una oferta</button></div>
    ${tab === "auto" ? autos : camp}
    <section class="panel"><header><h3>Últimos envíos</h3></header>
      <div class="list-row"><span class="grow"><div>Black Friday: 20% en todo</div><div class="small muted">27/11 · 76 enviados</div></span><span class="small">58% abiertos</span><b>${money(284600)}</b></div>
      <div class="list-row"><span class="grow"><div>Llegó la colección de verano</div><div class="small muted">01/12 · 81 enviados</div></span><span class="small">49% abiertos</span><b>${money(131800)}</b></div></section>`;
}

/* ---------------- Panel: métricas ---------------- */
function aMetrics() {
  const fresh = ORDERS.filter(o => o.id > 1047).length;
  const F_ = [["Entraron a la tienda", 2140], ["Vieron un producto", 1310], ["Agregaron al carrito", 214], ["Empezaron a pagar", 96], ["Compraron", 30 + fresh]];
  const per = S.admin.per || "30";
  return `<div class="adm-top"><div><h1>Métricas</h1><p>Cómo se mueve la gente en tu tienda, para saber qué mejorar.</p></div>
      <div class="filters-bar" style="margin:0">${[["7", "7 días"], ["30", "30 días"], ["90", "90 días"]].map(([k, n]) => `<button class="chip" data-a="per" data-v="${k}" aria-pressed="${per === k}">${n}</button>`).join("")}</div></div>
    ${note("Medición propia, sin vender datos ni usar cookies de publicidad. Cada número sale de eventos que registra la tienda.")}
    <div class="kpis">
      <div class="kpi"><div class="k">Visitas</div><div class="v">2.140</div><div class="d muted">612 con sesión · 1.528 sin sesión</div></div>
      <div class="kpi"><div class="k">Carritos abandonados</div><div class="v">118</div><div class="d down">${money(3874200)} que quedaron sin comprar</div></div>
      <div class="kpi"><div class="k">Recuperados por mail</div><div class="v">7</div><div class="d up">${money(168900)} en ventas</div></div>
      <div class="kpi"><div class="k">Visitas que compran</div><div class="v">1,4%</div><div class="d muted">Con sesión 3,6% · sin sesión 0,5%</div></div>
    </div>
    <div class="two">
      <section class="panel"><header><h3>Del ingreso a la compra</h3><span class="small muted">Últimos ${per} días</span></header>
        ${F_.map(([n, v], k) => { const pct = v / F_[0][1] * 100; const step = k ? Math.round(v / F_[k - 1][1] * 100) : 100; return `<div style="display:grid;grid-template-columns:160px 1fr 110px;gap:12px;align-items:center;margin-bottom:12px;font-size:.92rem"><span>${n}</span><div class="meter" style="margin:0;height:22px;border-radius:6px"><i style="width:${Math.max(pct, 1.5)}%;border-radius:6px;background:${k === F_.length - 1 ? "var(--accent-2)" : "var(--accent)"}"></i></div><span style="text-align:right"><b>${v.toLocaleString("es-AR")}</b> <span class="small muted">${k ? step + "% sigue" : ""}</span></span></div>`; }).join("")}
        <div class="alert info" style="margin-top:14px">${I.sparkle.replace("<svg", '<svg style="width:18px;flex:none"')}<span>El paso que más pierde es del producto al carrito. Mejores fotos y la calculadora de talle suelen ayudar justo ahí.</span></div>
      </section>
      <section class="panel"><header><h3>Dónde dejan la compra</h3><span class="small muted">De 96 que empezaron a pagar</span></header>
        ${[["En sus datos", 14], ["Al ver el envío", 41], ["En el pago", 11]].map(([n, v]) => `<div style="display:grid;grid-template-columns:120px 1fr 40px;gap:10px;align-items:center;font-size:.9rem;margin-bottom:10px"><span>${n}</span><div class="meter" style="margin:0"><i style="width:${v / 41 * 100}%"></i></div><b style="text-align:right">${v}</b></div>`).join("")}
        <p class="small muted" style="margin-top:12px">41 se fueron al ver el costo de envío. Probá bajar el envío gratis a ${money(70000)} y compará el mes que viene.</p>
        <h4 style="margin:18px 0 8px;font-family:var(--font-body);font-size:.95rem">Desde dónde entran</h4>
        ${[["Celular", 78], ["Computadora", 22]].map(([n, v]) => `<div style="display:grid;grid-template-columns:100px 1fr 40px;gap:10px;align-items:center;font-size:.88rem;margin-bottom:6px"><span>${n}</span><div class="meter" style="margin:0"><i style="width:${v}%"></i></div><span class="muted" style="text-align:right">${v}%</span></div>`).join("")}
      </section>
    </div>
    <section class="panel"><header><h3>Producto por producto</h3><span class="small muted">Qué miran, qué agregan y qué compran</span></header>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Producto</th><th class="num">Visitas</th><th class="num">Al carrito</th><th class="num">Compras</th><th class="num">Consultas WhatsApp</th><th class="num">Compran</th></tr></thead><tbody>
      ${[[7, 412, 46, 8, 9], [1, 368, 41, 7, 12], [9, 291, 33, 5, 4], [3, 240, 29, 1, 6], [6, 188, 22, 4, 1], [10, 174, 9, 0, 5]].map(([id, v, c, b, w]) => `<tr><td>${esc(P(id).n)}</td><td class="num">${v}</td><td class="num">${c}</td><td class="num">${b}</td><td class="num">${w}</td><td class="num ${b / v < .01 ? "down" : ""}">${(b / v * 100).toFixed(1).replace(".", ",")}%</td></tr>`).join("")}
      </tbody></table></div>
      <p class="small muted" style="margin:12px 0 0">El Corpiño Coral se mira mucho y casi no se compra: vale la pena revisar el precio o las fotos.</p></section>
    <section class="panel"><header><h3>En vivo</h3><span class="small muted">Lo que pasó en esta demo, medido igual que en la tienda real</span></header>
      <div class="kpis" style="margin:0;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${[["Visitas", S.ev.visit], ["Vieron productos", S.ev.view], ["Agregaron al carrito", S.ev.cart], ["Empezaron a pagar", S.ev.co], ["Compraron", S.ev.buy]].map(([n, v]) => `<div class="kpi"><div class="k">${n}</div><div class="v">${v}</div></div>`).join("")}</div></section>`;
}

/* ==========================================================
   Render y eventos
   ========================================================== */
const scroller = () => $("#scroller");
function urlFor() {
  if (S.side === "admin") return `${BRAND.domain}/panel${S.admin.logged ? "/" + ({ dash: "", orders: "pedidos", products: "productos", customers: "clientas", coupons: "descuentos", mailing: "ofertas-por-mail", metrics: "metricas", brand: "marca" }[S.admin.page]) : "/ingresar"}`;
  const r = S.route;
  const m = { home: "", catalog: "tienda" + (S.ui.f.cat && S.ui.f.cat !== "todo" ? "/" + S.ui.f.cat : ""), product: "producto/" + (P(r.id)?.slug || ""), checkout: "checkout", mp: "checkout/pago", ok: "checkout/gracias", auth: "ingresar", account: "mi-cuenta", favs: "favoritos", contact: "contacto" };
  return BRAND.domain + "/" + (m[r.p] ?? "");
}
function render(keepScroll = true) {
  const top = scroller().scrollTop;
  document.documentElement.dataset.palette = S.palette;
  document.body.classList.toggle("phone", S.phone);
  document.body.classList.toggle("notes", S.notes);
  document.body.classList.toggle("simple", S.simple);
  document.querySelectorAll(".demo [data-a=style]").forEach(b => b.setAttribute("aria-pressed", (b.dataset.v === "simple") === S.simple));
  document.querySelectorAll("[data-a=side]").forEach(b => b.closest(".demo") && b.setAttribute("aria-pressed", b.dataset.v === S.side));
  document.querySelectorAll(".demo [data-a=pal]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === S.palette));
  $("#bPhone").setAttribute("aria-pressed", S.phone); $("#bNotes").setAttribute("aria-pressed", S.notes);
  $("#addr").textContent = urlFor();
  scroller().innerHTML = S.side === "store" ? storeView() : adminView();
  let ov = "";
  if (S.side === "store") {
    if (!["checkout", "mp"].includes(S.route.p)) ov += `<button class="wa-float" data-a="ov" data-ov="wa" aria-label="Consultanos por WhatsApp">${I.wa}<span>Consultanos</span></button>`;
    if (S.ov === "cart") ov += cartDrawer();
    if (S.ov === "wa") ov += waPop();
    if (S.ov === "size") ov += sizeModal();
    if (S.ov === "arrep") ov += arrepModal();
    if (S.ov === "mail") ov += mailModal();
  } else {
    if (S.ov === "order") ov += orderModal();
    if (S.ov === "prod") ov += prodModal();
    if (S.ov === "mail") ov += mailModal();
  }
  if (S.toast) ov += `<div class="toast" role="status">${esc(S.toast)}</div>`;
  $("#overlays").innerHTML = ov;
  scroller().scrollTop = keepScroll ? top : 0;
  fitWord();
  document.title = S.side === "store" ? `${BRAND.name} · Lencería` : `Panel · ${BRAND.name}`;
}
function fitWord() {
  const el = document.querySelector(".hero-word"); if (!el) return;
  el.style.fontSize = "";
  const cs = getComputedStyle(el.parentElement);
  const avail = el.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const r = document.createRange(); r.selectNodeContents(el); const w = r.getBoundingClientRect().width;
  if (w > avail) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * avail / w * 0.985) + "px";
}
window.addEventListener("resize", fitWord);
let toastT;
function toast(t) { S.toast = t; clearTimeout(toastT); toastT = setTimeout(() => { S.toast = null; render(); }, 2600); }
function go(p, extra = {}) { S.route = { p, ...extra }; S.ov = null; S.ui.mnav = false; render(false); }

const A = {
  side: d => { S.side = d.v; S.ov = null; render(false); },
  pal: d => { S.palette = d.v; render(); },
  phone: () => { S.phone = !S.phone; render(); },
  style: d => { S.simple = d.v === "simple"; render(); },
  notes: () => { S.notes = !S.notes; render(); },
  url: () => { document.body.classList.toggle("no-url"); },
  hidebar: () => { document.body.classList.add("bar-off"); $(".demo").classList.add("hidden"); },
  showbar: () => { document.body.classList.remove("bar-off"); $(".demo").classList.remove("hidden"); },
  go: d => { if (d.p === "product") S.ev.view++; if (d.p === "account" && S.ui.back) S.ui.back = null; go(d.p, d.id ? { id: +d.id } : {}); },
  cat: d => { S.ui.f.cat = d.cat; go("catalog"); },
  mnav: () => { S.ui.mnav = !S.ui.mnav; render(); },
  fz: d => { const a = S.ui.f.sizes; a.includes(d.v) ? a.splice(a.indexOf(d.v), 1) : a.push(d.v); render(); },
  fc: d => { const a = S.ui.f.colors; a.includes(d.v) ? a.splice(a.indexOf(d.v), 1) : a.push(d.v); render(); },
  fclear: () => { Object.assign(S.ui.f, { sizes: [], colors: [], max: 60000, sort: "rel" }); render(); },
  fopen: () => { S.ui.fopen = !S.ui.fopen; render(); },
  fav: d => { const id = +d.id; S.favs.has(id) ? S.favs.delete(id) : (S.favs.add(id), toast("Guardado en favoritos")); render(); },
  color: d => { S.ui.pdp.color = d.v; render(); },
  size: d => { S.ui.pdp.size = d.v; render(); },
  sizeB: d => { S.ui.pdp.sizeB = d.v; render(); },
  img: d => { S.ui.pdp.img = +d.v; render(); },
  qty: d => { S.ui.pdp.qty = Math.max(1, Math.min(5, S.ui.pdp.qty + +d.v)); render(); },
  add: () => {
    const st = S.ui.pdp; const p = P(st.pid);
    const size = p.kind === "set" ? `${st.size} / ${st.sizeB}` : st.size;
    const ex = S.cart.find(i => i.pid === st.pid && i.color === st.color && i.size === size);
    ex ? ex.qty += st.qty : S.cart.push({ pid: st.pid, color: st.color, size, qty: st.qty });
    S.ev.cart++; S.ov = "cart"; render();
  },
  ov: d => { S.ov = d.ov; render(); },
  close: () => { S.ov = null; render(); },
  cq: d => { const it = S.cart[+d.k]; it.qty = Math.max(1, it.qty + +d.v); render(); },
  crm: d => { S.cart.splice(+d.k, 1); render(); },
  toCheckout: () => { S.co.step = 1; S.ev.co++; go("checkout"); },
  costep: d => { S.co.step = +d.v; render(false); },
  ship: d => { S.co.ship = d.v; render(); },
  pay: d => { S.co.pay = d.v; render(); },
  gift: () => { S.co.gift = !S.co.gift; render(); },
  place: () => { if (S.co.pay === "mp") return go("mp"); finishOrder(); },
  mpPay: () => finishOrder(),
  authTab: d => { S.ui.authTab = d.v; render(); },
  googleLogin: () => { S.user = { name: "Camila Ríos", email: "cami.rios@mail.com", cid: 1 }; toast("Ingresaste con Google"); go("account"); },
  acct: d => { S.ui.acct = d.v; render(); },
  logout: () => { S.user = null; go("home"); },
  coLogin: () => { S.ui.authTab = "login"; S.ui.back = "checkout"; go("auth"); },
  activate: () => { S.ui.regSent = false; S.user = { name: S.ui.regName, email: S.ui.regEmail, cid: null }; toast("¡Cuenta activada! Tu 10% de bienvenida ya está en tu email."); go(S.cart.length ? "checkout" : "account"); },
  mail: d => { S.ui.mailOrder = +d.id; S.ov = "mail"; render(); },
  arrepOrder: d => { S.ui.arrepOrder = d.id ? +d.id : null; S.ov = "arrep"; render(); },
  mtab: d => { S.admin.mtab = d.v; render(); },
  per: d => { S.admin.per = d.v; render(); },
  auto: d => { AUTOS[+d.k].on = !AUTOS[+d.k].on; toast(AUTOS[+d.k].on ? "Envío automático activado" : "Envío automático pausado"); render(); },
  quickAcct: () => { const o = S.lastOrder; S.user = { name: o.name, email: o.email, cid: null }; toast("¡Cuenta creada!"); go("account"); },
  toast: d => { toast(d.v); render(); },
  apage: d => { S.admin.page = d.v; S.ov = null; if (d.v === "orders") S.admin.stf = "all"; render(false); },
  aflt: d => { S.admin.page = "orders"; S.admin.stf = d.v; render(); },
  aorder: d => { S.admin.order = +d.id; S.ov = "order"; render(); },
  ost: d => { const o = ORDERS.find(x => x.id === S.admin.order); o.st = d.v; if (d.v === "ship" && !o.track) o.track = "CA" + Math.floor(1e8 + Math.random() * 9e8) + "AR"; toast(`Pedido #${o.id}: ${ST[d.v].n}. Le avisamos a la clienta por email.`); render(); },
  alogout: () => { S.admin.logged = false; S.admin.stage = "login"; render(false); },
  newProd: () => { S.admin.edit = { id: null, draft: { n: "", cat: "conjuntos", kind: "set", price: 39900, sale: null, d: "", colors: ["negro", "rosa"], sizes: LET, stock: {}, isNew: true, feat: false } }; S.ov = "prod"; render(); },
  editProd: d => { const p = P(d.id); S.admin.edit = { id: p.id, draft: JSON.parse(JSON.stringify(p)) }; S.ov = "prod"; render(); },
  pcol: d => { const dr = S.admin.edit.draft; captureDraft(); dr.colors.includes(d.v) ? dr.colors.length > 1 && dr.colors.splice(dr.colors.indexOf(d.v), 1) : dr.colors.push(d.v); render(); },
  pvis: d => { const p = P(d.id); p.visible = p.visible === false; toast(p.visible === false ? "Oculto en la tienda" : "Visible en la tienda"); render(); },
  pfeat: d => { const p = P(d.id); p.feat = !p.feat; toast(p.feat ? "Destacado en el inicio" : "Ya no está destacado"); render(); },
  cpn: d => { COUPONS[+d.k].on = !COUPONS[+d.k].on; render(); },
};
// formularios
const F = {
  news: f => { toast("¡Listo! Tu código es BIENVENIDA10"); f.reset(); },
  contact: f => { toast("Mensaje enviado. Te respondemos dentro de las 24 h."); f.reset(); },
  co1: f => { const fd = new FormData(f); S.co.d = Object.fromEntries(fd); S.co.step = 2; render(false); },
  co2: f => { const fd = new FormData(f); Object.assign(S.co.d, { addr: fd.get("addr"), city: fd.get("city") }); S.co.step = 3; render(false); },
  coupon: f => { const v = f.querySelector("input").value.trim().toUpperCase(); S.co.coupon = v; toast(v === "BIENVENIDA10" ? "Cupón aplicado: 10% off" : "Ese código no existe o ya venció"); if (v !== "BIENVENIDA10") S.co.coupon = ""; render(); },
  login: () => {
    const t = S.ui.authTab;
    if (t === "reg") { S.ui.regSent = true; S.ui.regName = $("#an")?.value || "Camila Ríos"; S.ui.regEmail = $("#ae").value; render(); return; }
    if ($("#ap2").value.length < 6) { S.ui.loginErr = true; render(); return; }
    S.ui.loginErr = false; S.user = { name: "Camila Ríos", email: $("#ae").value, cid: 1 }; toast("Ingresaste"); go(S.cart.length ? "checkout" : "account");
  },
  calc: () => { const a = +$("#m1").value, b = +$("#m2").value, c = +$("#m3").value; const bra = b < 88 ? "85" : b < 94 ? "90" : b < 100 ? "95" : "100"; const let_ = c < 94 ? "S" : c < 100 ? "M" : c < 106 ? "L" : "XL"; const diff = b - a; const cup = diff < 14 ? "A" : diff < 17 ? "B" : diff < 20 ? "C" : "D"; S.ui.sizeRes = { a, b, c, bra, let: let_, cup }; render(); },
  wait: f => { const st = S.ui.pdp; S.waits.push({ pid: st.pid, color: st.color, size: st.size }); render(); },
  arrep: () => { const code = "ARR-" + (20480 + ORDERS.length); const o = ORDERS.find(x => x.id === S.ui.arrepOrder); if (o) o.arrep = code; S.ov = null; toast("Recibimos tu solicitud. Código de trámite: " + code); render(); },
  alogin: () => { if (S.admin.stage === "login") { S.admin.stage = "code"; } else { S.admin.logged = true; } render(false); },
  saveProd: f => {
    captureDraft(); const e = S.admin.edit, d = e.draft;
    d.kind = CATEGORIES.find(c => c.id === d.cat).kind;
    d.colors.forEach(c => d.sizes.forEach(z => d.stock[c + "|" + z] ??= 0));
    if (e.id) Object.assign(P(e.id), d);
    else { d.id = Math.max(...PRODUCTS.map(p => p.id)) + 1; d.slug = d.n.toLowerCase().normalize("NFD").replace(/[^\w ]/g, "").replace(/ +/g, "-"); d.mat = "A completar."; PRODUCTS.unshift(d); }
    S.ov = null; toast(e.id ? "Cambios guardados" : "¡Publicado! Ya se ve en la tienda"); render();
  },
};
function captureDraft() {
  const m = $("#overlays form.modal"); if (!m) return; const d = S.admin.edit.draft; const fd = new FormData(m);
  d.n = fd.get("n") || d.n; d.cat = fd.get("cat"); d.price = +String(fd.get("price")).replace(/\D/g, "") || d.price;
  d.sale = fd.get("sale") ? +String(fd.get("sale")).replace(/\D/g, "") : null; d.d = fd.get("d"); d.isNew = !!fd.get("isNew"); d.feat = !!fd.get("feat");
  m.querySelectorAll("[data-bind=stk]").forEach(inp => d.stock[inp.dataset.k] = +inp.value || 0);
}
function finishOrder() {
  const t = totals(); const d = S.co.d;
  const id = Math.max(...ORDERS.map(o => o.id)) + 1;
  const o = { id, cust: S.user?.cid || null, name: d.name || S.user?.name || "Clienta nueva", email: d.email || S.user?.email || "clienta@mail.com", date: new Date().toLocaleString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", ""),
    items: S.cart.map(i => [i.pid, i.color, i.size, i.qty]), pay: { mp: "Mercado Pago", card: "Tarjeta de crédito · 3 cuotas", transfer: "Transferencia" }[S.co.pay], ship: SHIP[S.co.ship].t + " · " + SHIP[S.co.ship].d.split(",")[0], st: S.co.pay === "transfer" ? "pend" : "paid", total: t.total, gift: S.co.gift, tot: t, addr: (d.addr || "Av. Siempre Viva 742") + ", " + (d.city || "CABA"), newAcct: !S.user };
  ORDERS.unshift(o);
  S.cart.forEach(i => { const p = P(i.pid); const k = i.color + "|" + String(i.size).split(" / ")[0]; if (p.stock[k] != null) p.stock[k] = Math.max(0, p.stock[k] - i.qty); });
  if (!S.user) S.user = { name: o.name, email: o.email, cid: null };
  S.ev.buy++;
  S.lastOrder = o; S.cart = []; S.co.step = 1; S.co.gift = false; S.co.coupon = "";
  go("ok");
}

document.addEventListener("click", e => {
  const el = e.target.closest("[data-a]"); if (!el) return;
  if (el.tagName === "FORM") return;
  const a = el.dataset.a;
  if (el.type === "checkbox" || el.type === "radio") { A[a]?.(el.dataset); return; }
  if (el.tagName === "A" && el.getAttribute("href") !== "#" && !A[a]) return;
  if (A[a]) { e.preventDefault(); e.stopPropagation(); A[a](el.dataset); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && S.ov) { S.ov = null; render(); }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("article.card,tr.click")) { e.preventDefault(); e.target.click(); }
  if (e.key === "h" && e.altKey) { document.body.classList.contains("bar-off") ? A.showbar() : A.hidebar(); }
});
document.addEventListener("submit", e => { const f = e.target; if (F[f.dataset.a]) { e.preventDefault(); F[f.dataset.a](f); } });
document.addEventListener("input", e => {
  const b = e.target.dataset.bind; if (!b) return; const v = e.target.value;
  if (b === "fmax") { S.ui.f.max = +v; render(); }
  if (b === "cc") { const n = v.replace(/\D/g, ""); $("#ccb").textContent = /^4/.test(n) ? "VISA" : /^5[1-5]/.test(n) ? "MASTERCARD" : /^3[47]/.test(n) ? "AMEX" : /^589562/.test(n) ? "NARANJA X" : ""; }
  if (b === "aq") { S.admin.q = v; const pos = e.target.selectionStart; render(); const i2 = $("[data-bind=aq]"); i2.focus(); i2.setSelectionRange(pos, pos); }
  if (b === "pq") { S.admin.pq = v; const pos = e.target.selectionStart; render(); const i2 = $("[data-bind=pq]"); i2.focus(); i2.setSelectionRange(pos, pos); }
  if (b === "watpl") { BRAND.waProduct = v; $(".wa-preview div").textContent = waProductMsg(P(1), "rosa", "M"); }
  if (b === "msubj") { S.admin.mSubj = v; $("#mPrevS").textContent = v; }
  if (b === "mbody") { S.admin.mBody = v; $("#mPrevB").textContent = v; }
  if (b === "track") { ORDERS.find(x => x.id === S.admin.order).track = v; }
});
document.addEventListener("change", e => {
  const b = e.target.dataset.bind; if (!b) return; const v = e.target.value;
  if (b === "sort") { S.ui.f.sort = v; render(); }
  if (b === "cp") { S.co.cp = v; render(); }
  if (b === "bname") { BRAND.name = v || "Aquarius"; render(); }
  if (b === "bann") { BRAND.announce = v.split("\n").filter(Boolean); render(); }
  if (b === "cuotas") { BRAND.cuotas = +v; render(); }
  if (b === "toff") { BRAND.transferOff = +v; render(); }
  if (b === "fship") { BRAND.freeShip = +v.replace(/\D/g, "") || BRAND.freeShip; render(); }
});
// Cuando Abril entra al panel, el pedido nuevo se marca como visto al salir del resumen
const _apage = A.apage; A.apage = d => { if (S.admin.page === "dash") S.admin.seen = Math.max(...ORDERS.map(o => o.id)); _apage(d); };
const _side = A.side; A.side = d => { if (d.v === "admin" && S.admin.logged) S.admin.page = "dash"; _side(d); };

render(false);
