/* ==========================================================
   CONFIGURACIÓN DE MARCA (lo único que cambia por clienta/rubro)
   ========================================================== */
const BRAND = {
  name: "Aquarius",
  domain: "aquarius.com.ar",
  email: "hola@aquarius.com.ar",
  instagram: "@aquarius.lenceria",
  waNumber: "5491100000000",          // a confirmar con Abril
  waDisplay: "+54 9 11 0000-0000",
  announce: ["Envío gratis desde $80.000", "3 cuotas sin interés", "10% off pagando por transferencia", "Cambios gratis dentro de los 30 días", "Empaque discreto"],
  freeShip: 80000,
  transferOff: 10,
  cuotas: 3,
  waProduct: "¡Hola Aquarius! Quería consultar por {producto}{detalle}. {link}",
  waGeneral: "¡Hola Aquarius! Tengo una consulta 😊",
  palette: "abismo",
};

const PALETTES = [
  { id: "abismo", name: "Abismo", desc: "Índigo profundo, nácar y anémona", c: ["#120F2B", "#242056", "#FF6FA3", "#6EE7D8", "#F6EEF8"] },
  { id: "nacar",  name: "Nácar", desc: "Clara y perlada, con fucsia", c: ["#F2EEFB", "#E7E0F6", "#D62F6B", "#139E8F", "#1B1540"] },
  { id: "laguna", name: "Laguna", desc: "Verde profundo con durazno y lila", c: ["#0D3A40", "#18545B", "#FFAE85", "#E6C9FF", "#F2FBF7"] },
];

const COLORS = {
  negro:    { n: "Negro",          h: "#231E26" },
  rosa:     { n: "Rosa empolvado", h: "#E3B1B0" },
  marfil:   { n: "Marfil",         h: "#EFE4D2" },
  vino:     { n: "Vino",           h: "#6E2236" },
  noche:    { n: "Azul noche",     h: "#24305A" },
  agua:     { n: "Verde agua",     h: "#9BCFC3" },
  lila:     { n: "Lila",           h: "#B7A1D3" },
  nude:     { n: "Nude",           h: "#D6AE93" },
  champagne:{ n: "Champagne",      h: "#E4CFAE" },
  coral:    { n: "Coral",          h: "#E9897A" },
};

const CATEGORIES = [
  { id: "conjuntos", n: "Conjuntos", kind: "set",  color: "rosa" },
  { id: "corpinos",  n: "Corpiños",  kind: "bra",  color: "nude" },
  { id: "bombachas", n: "Bombachas", kind: "brief",color: "lila" },
  { id: "bodys",     n: "Bodys",     kind: "body", color: "vino" },
  { id: "pijamas",   n: "Pijamas y batas", kind: "pj", color: "champagne" },
];

const BRA = ["85", "90", "95", "100"];
const LET = ["S", "M", "L", "XL"];

// Precios de ejemplo (ARS). Se ajustan con los precios reales de Abril.
const PRODUCTS = [
  { id: 1, slug: "conjunto-marea", n: "Conjunto Marea de encaje", cat: "conjuntos", kind: "set", price: 42900, sale: null, colors: ["negro","rosa","marfil"], sizes: LET, isNew: true, feat: true,
    d: "Corpiño triangular sin aro y bombacha tiro medio en encaje elastizado. Liviano, se siente como una segunda piel.", mat: "Encaje de poliamida y elastano. Forrería de algodón." },
  { id: 2, slug: "corpino-bruma", n: "Corpiño Bruma sin aro", cat: "corpinos", kind: "bra", price: 27500, sale: null, colors: ["nude","negro","agua"], sizes: BRA, isNew: false, feat: true,
    d: "Sostén cómodo para todos los días, con taza soft y breteles regulables.", mat: "Microfibra y tul." },
  { id: 3, slug: "corpino-coral", n: "Corpiño Coral con push-up", cat: "corpinos", kind: "bra", price: 29900, sale: 25900, colors: ["coral","negro"], sizes: BRA, isNew: false, feat: false,
    d: "Push-up suave con aro forrado y detalle de puntilla en el escote.", mat: "Microfibra, puntilla y aro forrado." },
  { id: 4, slug: "bombacha-ola", n: "Bombacha Ola tiro alto", cat: "bombachas", kind: "brief", price: 9800, sale: null, colors: ["negro","nude","lila","marfil"], sizes: LET, isNew: true, feat: false,
    d: "Tiro alto con terminación sin costuras que no marca bajo la ropa.", mat: "Microfibra con elastano." },
  { id: 5, slug: "culotte-espuma", n: "Culotte Espuma", cat: "bombachas", kind: "brief", price: 8900, sale: null, colors: ["rosa","agua","marfil"], sizes: LET, isNew: false, feat: false,
    d: "Culotte de algodón con cintura de puntilla.", mat: "Algodón peinado y puntilla." },
  { id: 6, slug: "pack-lunar", n: "Pack x3 vedetinas Lunar", cat: "bombachas", kind: "brief", price: 21900, sale: 18900, colors: ["lila","nude","negro"], sizes: LET, isNew: false, feat: true,
    d: "Tres vedetinas de algodón en colores combinados. El básico que siempre falta.", mat: "Algodón y elastano." },
  { id: 7, slug: "body-sirena", n: "Body Sirena de tul", cat: "bodys", kind: "body", price: 38900, sale: null, colors: ["negro","vino","noche"], sizes: LET, isNew: true, feat: true,
    d: "Body de tul bordado con escote en V y broche inferior. Para usar solo o debajo de un blazer.", mat: "Tul bordado y elastano." },
  { id: 8, slug: "body-nacar", n: "Body Nácar manga larga", cat: "bodys", kind: "body", price: 36500, sale: null, colors: ["marfil","negro"], sizes: LET, isNew: false, feat: false,
    d: "Body de modal con manga larga y espalda escotada.", mat: "Modal y elastano." },
  { id: 9, slug: "pijama-luna", n: "Pijama Luna de satén", cat: "pijamas", kind: "pj", price: 45900, sale: null, colors: ["champagne","noche","rosa"], sizes: LET, isNew: true, feat: true,
    d: "Camisa y short de satén con ribete en contraste. Fresco para las noches de verano.", mat: "Satén de poliéster." },
  { id: 10, slug: "bata-seda-agua", n: "Bata Seda de agua", cat: "pijamas", kind: "robe", price: 52900, sale: null, colors: ["agua","champagne","negro"], sizes: ["S/M","L/XL"], isNew: false, feat: false,
    d: "Bata larga con lazo y mangas tres cuartos.", mat: "Satén con caída de seda." },
  { id: 11, slug: "conjunto-arrecife", n: "Conjunto Arrecife deportivo", cat: "conjuntos", kind: "set", price: 34900, sale: null, colors: ["agua","negro","coral"], sizes: LET, isNew: false, feat: false,
    d: "Top deportivo de sostén medio y culotte a juego.", mat: "Lycra de secado rápido." },
  { id: 12, slug: "conjunto-perla", n: "Conjunto Perla nupcial", cat: "conjuntos", kind: "set", price: 49900, sale: null, colors: ["marfil","champagne"], sizes: LET, isNew: true, feat: false,
    d: "Encaje francés con detalle de perlas en el centro del corpiño.", mat: "Encaje, tul y aplique de perlas." },
];

// Stock por variante (talle × color), generado de forma determinística para la maqueta
(function seedStock(){
  let s = 7;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  PRODUCTS.forEach(p => {
    p.stock = {};
    p.colors.forEach(c => p.sizes.forEach(z => {
      const r = rnd();
      p.stock[c + "|" + z] = r < 0.12 ? 0 : r < 0.3 ? 1 + Math.floor(rnd() * 2) : 3 + Math.floor(rnd() * 9);
    }));
  });
})();

const CUSTOMERS = [
  { id: 1, n: "Camila Ríos", e: "cami.rios@mail.com", city: "CABA", orders: 4, total: 148300, last: "12/12/2026", news: true },
  { id: 2, n: "Sofía Benítez", e: "sofibenitez@mail.com", city: "La Plata", orders: 2, total: 71800, last: "11/12/2026", news: true },
  { id: 3, n: "Lucía Fernández", e: "lu.fernandez@mail.com", city: "Rosario", orders: 1, total: 45900, last: "10/12/2026", news: false },
  { id: 4, n: "Martina Gómez", e: "martugomez@mail.com", city: "Córdoba", orders: 3, total: 112400, last: "09/12/2026", news: true },
  { id: 5, n: "Valentina Sosa", e: "vale.sosa@mail.com", city: "Mar del Plata", orders: 1, total: 38900, last: "08/12/2026", news: true },
  { id: 6, n: "Julieta Acosta", e: "juli.acosta@mail.com", city: "Quilmes", orders: 2, total: 52700, last: "06/12/2026", news: false },
  { id: 7, n: "Florencia Medina", e: "flor.medina@mail.com", city: "Mendoza", orders: 1, total: 27500, last: "05/12/2026", news: true },
  { id: 8, n: "Agustina Romero", e: "agus.romero@mail.com", city: "Neuquén", orders: 1, total: 49900, last: "03/12/2026", news: true },
  { id: 9, n: "Micaela Herrera", e: "mica.herrera@mail.com", city: "CABA", orders: 2, total: 64700, last: "01/12/2026", news: false },
  { id: 10, n: "Rocío Álvarez", e: "rochi.alvarez@mail.com", city: "Tigre", orders: 1, total: 21900, last: "28/11/2026", news: true },
];

const ST = {
  pend:   { n: "Pago pendiente", c: "st-pend" },
  paid:   { n: "Pagado",          c: "st-paid" },
  prep:   { n: "En preparación",  c: "st-prep" },
  ship:   { n: "Enviado",         c: "st-ship" },
  done:   { n: "Entregado",       c: "st-done" },
  cancel: { n: "Cancelado",       c: "st-cancel" },
};
const FLOW = ["pend", "paid", "prep", "ship", "done"];

const ORDERS = [
  { id: 1047, cust: 1, date: "14/12/2026 10:42", items: [[1,"rosa","M",1],[4,"nude","M",1]], pay: "Mercado Pago", ship: "Domicilio · Correo Argentino", st: "paid" },
  { id: 1046, cust: 2, date: "13/12/2026 21:15", items: [[9,"champagne","S",1]], pay: "Transferencia", ship: "Sucursal · Andreani", st: "pend" },
  { id: 1045, cust: 4, date: "13/12/2026 18:03", items: [[7,"negro","M",1]], pay: "Tarjeta de crédito · 3 cuotas", ship: "Domicilio · Correo Argentino", st: "prep" },
  { id: 1044, cust: 3, date: "12/12/2026 11:20", items: [[9,"noche","L",1]], pay: "Mercado Pago", ship: "Domicilio · Andreani", st: "ship", track: "CA123456789AR" },
  { id: 1043, cust: 9, date: "11/12/2026 16:47", items: [[2,"negro","90",1],[5,"rosa","M",2]], pay: "Mercado Pago", ship: "Retiro en showroom", st: "ship", track: "—" },
  { id: 1042, cust: 5, date: "10/12/2026 09:12", items: [[7,"vino","S",1]], pay: "Tarjeta de débito", ship: "Domicilio · Correo Argentino", st: "done" },
  { id: 1041, cust: 6, date: "08/12/2026 20:30", items: [[6,"lila","M",1],[4,"negro","M",1]], pay: "Transferencia", ship: "Sucursal · Correo Argentino", st: "done" },
  { id: 1040, cust: 8, date: "06/12/2026 13:05", items: [[12,"marfil","S",1]], pay: "Mercado Pago", ship: "Domicilio · Andreani", st: "done" },
  { id: 1039, cust: 7, date: "05/12/2026 17:44", items: [[2,"nude","85",1]], pay: "Mercado Pago", ship: "Domicilio · Correo Argentino", st: "done" },
  { id: 1038, cust: 10, date: "03/12/2026 10:10", items: [[6,"nude","S",1]], pay: "Transferencia", ship: "Sucursal · Correo Argentino", st: "cancel" },
  { id: 1037, cust: 1, date: "02/12/2026 19:22", items: [[11,"agua","M",1]], pay: "Mercado Pago", ship: "Domicilio · Correo Argentino", st: "done" },
];

const COUPONS = [
  { code: "BIENVENIDA10", d: "10% en la primera compra (suscripción al newsletter)", uses: 23, on: true },
  { code: "VERANO15", d: "15% en pijamas y batas hasta el 31/01", uses: 6, on: true },
  { code: "ENVIOGRATIS", d: "Envío sin cargo, sin mínimo", uses: 0, on: false },
];

const WEEKS = [
  ["21/9", 92300], ["28/9", 118400], ["5/10", 76900], ["12/10", 164800], ["19/10", 131200], ["26/10", 98700],
  ["2/11", 142500], ["9/11", 189300], ["16/11", 121900], ["23/11", 176400], ["30/11", 208600], ["7/12", 236900],
];

// Demanda capturada con "Avisame cuando vuelva" (valor agregado para decidir qué producir)
const WAITLIST = [
  { pid: 7, color: "negro", size: "M", n: 9 },
  { pid: 1, color: "rosa", size: "S", n: 6 },
  { pid: 9, color: "noche", size: "M", n: 4 },
  { pid: 2, color: "agua", size: "90", n: 3 },
];
const REVIEWS = [
  { n: "Camila R.", city: "CABA", stars: 5, fit: 0.5, t: "La calidad del encaje es hermosa y el talle M me quedó perfecto. Llegó en dos días con una notita escrita a mano." },
  { n: "Martina G.", city: "Córdoba", stars: 5, fit: 0.55, t: "Usé la calculadora de talle y acerté de una. Re cómodo para todo el día." },
  { n: "Sofía B.", city: "La Plata", stars: 4, fit: 0.38, t: "Me encantó, aunque la próxima pido un talle más en la bombacha. Me lo cambiaron sin vueltas." },
];
