// Cotizador: dibuja la pieza en planta y calcula peso y metros de corte.
const valor = (id, min, max) => Math.min(max, Math.max(min, +$(id).value || min));
let datos;
function dibujar() {
  const A = valor('#an', 50, 3000), H = valor('#al', 50, 1500), esp = +$('#es').value, cant = valor('#ca', 1, 5000), ag = +$('#ag').value;
  const r = Math.min(9, A / 14, H / 14), rc = Math.min(A, H) * .16; // radios en mm
  const k = Math.min(480 / A, 290 / H), w = A * k, h = H * k, x = 100 + (500 - w) / 2, y = 28 + (310 - h) / 2, m = Math.min(w, h) * .13;
  const hoyos = ag ? [[x + m, y + m], [x + w - m, y + m], [x + m, y + h - m], [x + w - m, y + h - m]].map(([a, b]) => [a, b, Math.max(3, r * k)]) : [];
  if (ag === 5) hoyos.push([x + w / 2, y + h / 2, rc * k]);

  const area = A * H - (ag ? 4 * Math.PI * r ** 2 : 0) - (ag === 5 ? Math.PI * rc ** 2 : 0);
  const kg = area * esp * +$('#ma').value / 1e6;
  const corte = (2 * (A + H) + (ag ? 8 * Math.PI * r : 0) + (ag === 5 ? 2 * Math.PI * rc : 0)) / 1000;

  const flecha = (a, b, g) => `<path d="M0 0l9-3v6z" fill="#586168" transform="translate(${a} ${b}) rotate(${g})"/>`;
  const yc = y + h + 34, xc = x - 34;
  $('#pza').innerHTML = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e4e9ec" stroke="#20262b" stroke-width="2"/>
    ${hoyos.map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="${c}" fill="#fff" stroke="#20262b" stroke-width="1.6"/><path d="M${a - c - 6} ${b}h${2 * c + 12}M${a} ${b - c - 6}v${2 * c + 12}" stroke="#c22a1e" stroke-width=".9"/>`).join('')}
    <g stroke="#586168" stroke-width="1" fill="none"><path d="M${x} ${y + h + 6}v36M${x + w} ${y + h + 6}v36M${x} ${yc}h${w}"/><path d="M${x - 6} ${y}h-36M${x - 6} ${y + h}h-36M${xc} ${y}v${h}"/></g>
    ${flecha(x, yc, 0)}${flecha(x + w, yc, 180)}${flecha(xc, y, 90)}${flecha(xc, y + h, -90)}
    <g fill="#20262b" font-family="IBM Plex Sans,sans-serif" font-size="19" font-weight="500" text-anchor="middle"><text x="${x + w / 2}" y="${yc + 26}">${num(A)} mm</text><text transform="translate(${xc - 13} ${y + h / 2}) rotate(-90)">${num(H)} mm</text></g>`;
  $('#p1').textContent = num(kg, kg < 10 ? 2 : 1) + ' kg';
  $('#p2').textContent = num(kg * cant, 1) + ' kg';
  $('#p3').textContent = num(corte, 2) + ' m';
  datos = { A, H, cant, kg };
}
$('.med').oninput = dibujar;
$('.med').onsubmit = e => {
  e.preventDefault();
  const t = id => $(id).selectedOptions[0].text;
  mensaje(`Hola, quiero cotizar esta pieza:\n\nChapa de ${num(datos.A)} × ${num(datos.H)} mm\nMaterial: ${t('#ma').toLowerCase()}, ${t('#es')}\nAgujeros: ${t('#ag').toLowerCase()}\nCantidad: ${num(datos.cant)}\nPeso estimado: ${num(datos.kg * datos.cant, 1)} kg`);
};

// Repuestos de ejemplo por marca y modelo.
const AUTOS = { Chevrolet: ['Corsa', 'Classic'], Fiat: ['Uno', 'Palio', 'Fiorino'], Ford: ['Ka', 'Fiesta'], Peugeot: ['206', '207'], Renault: ['Clio', 'Kangoo'], Volkswagen: ['Gol', 'Gol Trend'] };
const PIEZAS = ['Capot', 'Guardabarros delantero izquierdo', 'Guardabarros delantero derecho', 'Frente completo', 'Tanque de combustible', 'Zócalo'];
let nro = 1040;
const REP = Object.entries(AUTOS).flatMap(([mk, ms]) => ms.flatMap((mo, j) => PIEZAS.filter((_, i) => (i + j + mk.length) % 3).map(pz => ({ mk, mo, pz, cod: 'AR-' + ++nro }))));
const llano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ops = (l, t) => `<option value="">${t}</option>` + l.map(o => `<option>${o}</option>`).join('');
const modelos = () => { const v = $('#mo').value; $('#mo').innerHTML = ops($('#mk').value ? AUTOS[$('#mk').value] : Object.values(AUTOS).flat(), 'Todos los modelos'); $('#mo').value = v; if ($('#mo').selectedIndex < 0) $('#mo').value = ''; };
const lista = () => {
  const q = llano($('#pz').value.trim()), v = REP.filter(r => (!$('#mk').value || r.mk === $('#mk').value) && (!$('#mo').value || r.mo === $('#mo').value) && llano(r.pz).includes(q));
  $('.cuantos').textContent = v.length ? `${v.length} ${v.length === 1 ? 'repuesto' : 'repuestos'}${v.length > 8 ? '. Mostramos los primeros 8: elegí marca y modelo para afinar.' : ''}` : 'No está en el catálogo. Consultanos: lo fabricamos con muestra.';
  $('.repuestos table').hidden = !v.length;
  $('.repuestos tbody').innerHTML = v.slice(0, 8).map(r => `<tr><td>${r.cod}</td><td><b>${r.pz}</b></td><td>${r.mk} ${r.mo}</td><td><button type="button" data-c="${r.cod}" aria-label="Consultar ${r.pz} ${r.mk} ${r.mo}">Consultar</button></td></tr>`).join('');
};
$('#mk').innerHTML = ops(Object.keys(AUTOS), 'Todas las marcas'); modelos();
$('.repuestos form').oninput = e => { if (e.target.id === 'mk') { $('#mo').value = ''; modelos(); } lista(); };
$('.repuestos form').onsubmit = e => e.preventDefault();
$('.repuestos tbody').onclick = e => { const r = REP.find(r => r.cod === e.target.dataset.c); if (r) mensaje(`Hola, consulto precio y stock:\n\n${r.pz}\n${r.mk} ${r.mo}\nCódigo ${r.cod}`); };
$('.contacto .boton').onclick = () => mensaje('Hola, quiero cotizar un trabajo. Te mando el plano por acá.\n\nMaterial:\nCantidad:\nPara cuándo lo necesito:');
recordarCampos(modelos);
dibujar();
lista();
