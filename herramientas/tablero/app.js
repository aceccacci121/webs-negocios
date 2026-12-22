// Ventas de ejemplo: se simulan siempre igual, 24 semanas hasta ayer, para poder comparar con el período anterior.
// Cada producto: nombre, precio, costo y unidades promedio por día.
const simular = (semilla, cerrado, ritmo, productos) => () => {
  let s = semilla; const azar = () => (s = s * 16807 % 2147483647) / 2147483647, filas = [];
  for (let d = 168; d >= 1; d--) {
    const f = masDias(-d), dia = f.getDay(); if (cerrado.includes(dia)) continue;
    const tendencia = 1 + (168 - d) / 168 * .16, semana = .88 + .24 * Math.abs(Math.sin(d / 7 * 1.7));
    for (const [producto, precio, costo, prom] of productos) { const cantidad = Math.round(prom * ritmo[dia] * tendencia * semana * (.7 + azar() * .6)); if (cantidad) filas.push({ f, producto, cantidad, precio, costo }); }
  }
  return filas;
};
const EJEMPLOS = {
  parrilla: { rubro: 'Parrilla', negocio: 'Cuatro Leños', datos: simular(41, [1, 2], [1.5, 0, 0, .6, .75, 1.2, 1.7], [['Parrillada para dos', 46000, 25800, 9], ['Vacío', 19800, 11900, 14], ['Asado de tira', 21500, 13600, 11], ['Entraña', 24800, 17900, 6], ['Choripán', 6500, 2300, 26], ['Papas fritas', 7200, 1700, 22], ['Provoleta', 9500, 4100, 9], ['Vino de la casa', 9500, 4900, 8]]) },
  corralon: { rubro: 'Corralón', negocio: 'Tres Hornos', datos: simular(97, [0], [0, 1.15, 1.05, 1, 1.05, 1.25, .7], [['Cemento Portland', 6900, 5700, 46], ['Ladrillo hueco de 12', 780, 610, 420], ['Hierro del 8', 11800, 9500, 17], ['Arena por m³', 42000, 29500, 4], ['Chapa por metro', 15900, 12100, 12], ['Pegamento para cerámicos', 8900, 6300, 13], ['Cal hidratada', 4800, 3700, 18], ['Herramientas', 27500, 16800, 3]]) },
  veterinaria: { rubro: 'Veterinaria', negocio: 'Olfato', datos: simular(63, [0], [0, 1.2, 1, .95, 1, 1.15, .8], [['Consulta clínica', 24000, 6000, 8], ['Vacunas', 18000, 8200, 6], ['Alimento perro 15 kg', 52000, 41500, 4], ['Pipetas', 14500, 9100, 6], ['Baño y corte', 26000, 9500, 4], ['Ecografía', 46000, 12000, 1.2], ['Accesorios', 9800, 5200, 5]]) }
};
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
let id = new URLSearchParams(location.search).get('rubro'); if (!EJEMPLOS[id]) id = 'parrilla';
let filas = [], orden = 'venta', propia = false;

const suma = (l, f) => l.reduce((s, x) => s + f(x), 0), venta = x => x.cantidad * x.precio, deja = x => x.cantidad * (x.precio - x.costo);
const corto = n => { const a = Math.abs(n); return '$ ' + (a >= 1e6 ? num(n / 1e6, a >= 1e8 ? 0 : 1) + ' M' : a >= 1e4 ? num(n / 1e3) + ' mil' : num(Math.round(n))); };
const pct = n => num(n * 100, 0) + '\u00a0%';

// Columnas con grilla de valores redondos, etiqueta solo en la mayor y la última, y detalle al pasar el mouse o enfocar.
function columnas(el, datos, etiquetar) {
  const max = Math.max(...datos.map(d => d.v), 1), base = 10 ** Math.floor(Math.log10(max)), paso = [.25, .5, 1, 2, 2.5].map(x => x * base).find(x => max / x <= 4) || base * 2.5, tope = Math.ceil(max / paso) * paso;
  const marcas = Array.from({ length: Math.round(tope / paso) + 1 }, (_, i) => i * paso).slice(1);
  el.innerHTML = `<div class="cols">${marcas.map(m => `<i style="bottom:${m / tope * 100}%"><span>${corto(m)}</span></i>`).join('')}<ol>${datos.map((d, i) => `<li>${etiquetar(d, i) ? `<em>${corto(d.v)}</em>` : ''}<b style="height:${d.v / tope * 88}%"></b><button type="button" data-g="${esc(d.det)}" aria-label="${esc(d.det.replace(/\n/g, ', '))}"></button><span>${d.t}</span></li>`).join('')}</ol></div>`;
  $$('.cols i', el).forEach((x, i) => x.style.bottom = marcas[i] / tope * 88 + '%');
}

function pintar() {
  const sem = +$('#periodo').value, fin = propia ? new Date(Math.max(...filas.map(x => +x.f))) : masDias(-1);
  const edad = x => Math.floor(Math.round((fin - x.f) / 864e5) / 7), act = filas.filter(x => edad(x) >= 0 && edad(x) < sem), ant = filas.filter(x => edad(x) >= sem && edad(x) < sem * 2);
  const V = suma(act, venta), G = suma(act, deja), Va = suma(ant, venta);

  const prods = Object.values(act.reduce((o, x) => { const p = o[x.producto] ??= { n: x.producto, u: 0, venta: 0, deja: 0 }; p.u += x.cantidad; p.venta += venta(x); p.deja += deja(x); return o; }, {}));
  const fechas = [...new Set(act.map(x => +x.f))], porDia = DIAS.map((n, i) => { const hubo = fechas.filter(f => new Date(f).getDay() === i).length; return { n, hubo, v: hubo ? suma(act.filter(x => x.f.getDay() === i), venta) / hubo : 0 }; });
  const mejor = [...porDia].sort((a, b) => b.v - a.v)[0], masV = [...prods].sort((a, b) => b.venta - a.venta)[0], masG = [...prods].sort((a, b) => b.deja - a.deja)[0];

  $('.hallazgo').textContent = masV.n === masG.n ? `${masV.n} es lo que más se vende y lo que más ganancia deja: ${pct(masG.deja / G)} del total.` : `Lo que más se vende es ${masV.n.toLowerCase()}, pero lo que más ganancia deja es ${masG.n.toLowerCase()}: ${pct(masG.deja / G)} del total.`;
  const dif = Va ? V / Va - 1 : null;
  $('.resumen').innerHTML = `<div><dt>Ventas</dt><dd>${corto(V)}${dif === null ? '' : `<small>${dif >= 0 ? '+' : '−'}${pct(Math.abs(dif))} que las ${sem} semanas anteriores</small>`}</dd></div><div><dt>Ganancia sobre el costo</dt><dd>${corto(G)}<small>${pct(G / V)} de lo vendido</small></dd></div><div><dt>Mejor día</dt><dd>${mejor.n}<small>${corto(mejor.v)} en promedio</small></dd></div>`;

  const semanas = Array.from({ length: sem }, (_, i) => { const k = sem - 1 - i, l = act.filter(x => edad(x) === k), d = masDias(-7 * k - 6, fin), v = suma(l, venta); return { t: `${d.getDate()}/${d.getMonth() + 1}`, v, det: `Semana del ${diaMes(d)}\nVentas: ${pesos(v)}\nGanancia: ${pesos(suma(l, deja))}` }; });
  const mayor = semanas.reduce((a, b) => b.v > a.v ? b : a);
  columnas($('#semanas'), semanas, (d, i) => d === mayor || (i === sem - 1 && i - semanas.indexOf(mayor) > 3));
  const orDias = [...porDia.slice(1), porDia[0]].filter(d => d.hubo);
  columnas($('#dias'), orDias.map(d => ({ t: d.n.slice(0, 3), v: d.v, n: d.n, det: `${d.n}\nPromedio: ${pesos(d.v)}` })), d => d.n === mejor.n);

  prods.sort((a, b) => b[orden] - a[orden]);
  const top = prods.slice(0, 8), M = Math.max(...top.map(p => p[orden]));
  $('#tprod').textContent = orden === 'venta' ? 'Productos que más venden' : 'Productos que más ganancia dejan';
  $('#productos').innerHTML = `<ol class="barras">${top.map(p => `<li data-g="${esc(`${p.n}\nVentas: ${pesos(p.venta)}\nGanancia: ${pesos(p.deja)}`)}"><span>${esc(p.n)}</span><div><b style="width:calc((100% - 84px) * ${Math.max(0, p[orden]) / M})"></b><span>${corto(p[orden])}</span></div></li>`).join('')}</ol>`;
  $('#tabla').innerHTML = prods.map(p => `<tr><td>${esc(p.n)}</td><td class="n">${num(p.u)}</td><td class="n">${pesos(p.venta)}</td><td class="n">${pesos(p.deja)}</td><td class="n">${pct(p.deja / p.venta)}</td></tr>`).join('');
}
function abrir() { propia = false; filas = EJEMPLOS[id].datos(); $('h1 small').textContent = `${EJEMPLOS[id].negocio}, ventas simuladas`; $('#error').textContent = ''; pintar(); }

$('.ejemplo select').innerHTML = Object.entries(EJEMPLOS).map(([k, e]) => `<option value="${k}">${e.rubro}</option>`).join('');
$('.ejemplo select').value = id;
$('.ejemplo select').onchange = e => { id = e.target.value; history.replaceState(null, '', '?rubro=' + id); abrir(); };
$('#periodo').onchange = pintar;
$('.graf .pestanas').onclick = e => { const o = e.target.dataset.o; if (o) { orden = o; $$('.graf .pestanas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === o)); pintar(); } };

// Detalle flotante
const globito = $('.globito');
const mostrar = (x, a, b) => { globito.textContent = x.dataset.g; globito.hidden = false; const m = globito.offsetWidth / 2 + 8; globito.style.left = Math.min(innerWidth - m, Math.max(m, a)) + 'px'; globito.style.top = Math.max(globito.offsetHeight + 16, b) + 'px'; };
document.addEventListener('pointermove', e => { const x = e.target.closest?.('[data-g]'); x ? mostrar(x, e.clientX, e.clientY) : globito.hidden = true; });
document.addEventListener('focusin', e => { const x = e.target.closest('[data-g]'); if (x) { const r = x.getBoundingClientRect(); mostrar(x, r.left + r.width / 2, r.top + r.height / 2); } });
document.addEventListener('focusout', () => globito.hidden = true);

const aFecha = t => { let m = /^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/.exec(t); if (m) return new Date(m[3].length === 2 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1], 12); m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t); return m ? new Date(+m[1], m[2] - 1, +m[3], 12) : null; };
$('#archivo').onchange = async e => {
  const a = e.target.files[0]; if (!a) return; e.target.value = '';
  const leidas = leerCSV(await a.text()), buenas = leidas.map(x => ({ f: aFecha(x.fecha || ''), producto: x.producto, cantidad: aNumero(x.cantidad), precio: aNumero(x.precio), costo: aNumero(x.costo) })).filter(x => x.f && x.producto && x.cantidad && x.precio);
  if (!buenas.length) { $('#error').textContent = 'No encontramos ventas en ese archivo. Revisá que tenga las columnas fecha, producto, cantidad, precio y costo.'; return; }
  filas = buenas; propia = true;
  $('h1 small').textContent = `${a.name}, ${num(buenas.length)} ventas`;
  $('#error').textContent = buenas.length < leidas.length ? `Filas incompletas que no se contaron: ${leidas.length - buenas.length}.` : '';
  pintar(); scrollTo({ top: 0 });
};
$('#modelo').onclick = () => bajarCSV('ventas-modelo.csv', ['Fecha', 'Producto', 'Cantidad', 'Precio', 'Costo'], EJEMPLOS[id].datos().slice(-40).map(x => [x.f.toLocaleDateString('es-AR'), x.producto, x.cantidad, x.precio, x.costo]));
abrir();
