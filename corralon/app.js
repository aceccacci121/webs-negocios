// El catálogo sale de una planilla: catalogo.csv o una hoja de Google publicada como CSV.
// Para usar la del cliente se cambia esta dirección. Si no responde, se muestra catalogo.csv.
const PLANILLA = 'catalogo.csv';
let P = [];
const armarCatalogo = filas => {
  P = filas.filter(f => f.producto && aNumero(f.precio) > 0).map(f => ({ id: f.codigo || aId(f.producto), cod: f.codigo || '', r: f.rubro || 'Otros', n: f.producto, u: f.presentacion || '', p: aNumero(f.precio), paso: aNumero(f.se_vende_de_a) || 1, hay: esSi(f.disponible) }));
};
const prod = id => P.find(p => p.id === id && p.hay);
let rubro = 'Todos';

const mas = p => `<button data-mas="${p.id}" data-paso="${p.paso}" aria-label="Agregar ${esc(p.n)}">+</button>`;
const menos = p => `<button data-menos="${p.id}" data-paso="${p.paso}" aria-label="Quitar ${esc(p.n)}">−</button>`;
const contador = p => `<span class="cant">${menos(p)}<output>${num(carro.de(p.id), 1)}</output>${mas(p)}</span>`;

function pintar() {
  const q = llano($('#busca').value.trim());
  const coincide = P.filter(p => llano(`${p.n} ${p.r} ${p.u} ${p.cod}`).includes(q));
  const ver = coincide.filter(p => rubro === 'Todos' || p.r === rubro);
  $('.rub').innerHTML = ['Todos', ...new Set(P.map(p => p.r))].map(r => `<button type="button" data-r="${esc(r)}" aria-pressed="${r === rubro}">${esc(r)} <span>${r === 'Todos' ? coincide.length : coincide.filter(p => p.r === r).length}</span></button>`).join('');
  $('.cuantos').textContent = ver.length ? `${ver.length} ${ver.length === 1 ? 'producto' : 'productos'}${q ? ` para "${$('#busca').value.trim()}"` : ''}` : 'No encontramos ese material. Escribinos y te decimos si lo conseguimos.';
  $('.prods').hidden = !ver.length;
  $('.prods tbody').innerHTML = ver.map(p => `<tr><td class="cod">${esc(p.cod)}</td><td class="nom"><b>${esc(p.n)}</b><small>${esc(p.u)}</small></td><td class="pr">${pesos(p.p)}</td><td>${!p.hay ? 'Sin stock' : carro.de(p.id) ? contador(p) : `<button class="sumar" data-mas="${p.id}" data-paso="${p.paso}" aria-label="Agregar ${esc(p.n)}">Agregar</button>`}</td></tr>`).join('');

  const ids = carro.ids().filter(prod), total = ids.reduce((s, i) => s + prod(i).p * carro.de(i), 0);
  $('.milista b').textContent = ids.length;
  $('.lista tbody').innerHTML = ids.map(i => `<tr><td>${esc(prod(i).n)}<small>${esc(prod(i).u)}</small></td><td>${contador(prod(i))}</td><td>${pesos(prod(i).p * carro.de(i))}</td></tr>`).join('') || '<tr><td class="vacia">Todavía no agregaste materiales. Elegilos del catálogo o usá la calculadora.</td></tr>';
  $('.total').innerHTML = ids.length ? `<span>Total estimado</span><span>${pesos(total)}</span>` : '';
  $('.dos .boton').disabled = !ids.length;
}
const carro = crearCarrito(() => {
  const a = document.activeElement, id = a?.dataset.mas ?? a?.dataset.menos, zona = a?.closest('.lista') ? '.lista' : '.prods';
  pintar();
  if (id) $(`${zona} [data-mas="${id}"]`)?.focus({ preventScroll: true });
});
$('#busca').oninput = () => { rubro = 'Todos'; pintar(); };
$('.buscar').onsubmit = e => { e.preventDefault(); $('#catalogo').scrollIntoView(); };
$('.rub').onclick = e => { const b = e.target.closest('button'); if (b) { rubro = b.dataset.r; pintar(); $('.rub [aria-pressed=true]').focus({ preventScroll: true }); } };

const REND = { h12: { 1001: 15, 1029: 4 / 25, 1050: .015 }, h18: { 1008: 15, 1029: 6 / 25, 1050: .022 }, cp: { 1022: 15 / 25, 1050: .05, 1064: .08 } };
let cuenta = {};
function calcular() {
  const obra = $('#obra').value, medida = id => Math.min(100, Math.max(0, +$(id).value || 0));
  const m2 = medida('#largo') * medida('#alto');
  $('#l2').textContent = obra === 'cp' ? 'Ancho en metros' : 'Alto en metros';
  cuenta = Object.fromEntries(Object.entries(REND[obra]).filter(([i]) => prod(i)).map(([i, r]) => {
    const n = m2 * r * 1.05, paso = prod(i).paso;
    return [i, paso < 1 ? Math.ceil(n / paso) * paso : Math.ceil(n)];
  }));
  $('.res caption').textContent = `Para ${num(m2, 1)} m² necesitás`;
  $('.res tbody').innerHTML = Object.entries(cuenta).map(([i, n]) => `<tr><td>${esc(prod(i).n)}<small>${esc(prod(i).u)}</small></td><td>${num(n, 1)}</td></tr>`).join('');
}
$('.calc form').oninput = calcular;
$('.calc form').onsubmit = e => e.preventDefault();
$('.res .boton').onclick = e => {
  for (const [i, n] of Object.entries(cuenta)) if (n) carro.poner(i, +(carro.de(i) + n).toFixed(1));
  const b = e.currentTarget; b.textContent = 'Sumado a tu lista'; setTimeout(() => b.textContent = 'Sumar a mi lista', 1800);
};
$('.dos form').onsubmit = e => {
  e.preventDefault();
  const d = $('#obraen').value.trim();
  mensaje(`Hola, necesito presupuesto de estos materiales:\n\n${carro.ids().filter(prod).map(i => `${num(carro.de(i), 1)} x ${prod(i).n} (${prod(i).u.toLowerCase()})`).join('\n')}\n\nNombre: ${$('#quien').value.trim()}\n${d ? 'Entrega: ' + d : 'Retiro por el corralón'}`);
};
recordarCampos();
usarPlanilla(PLANILLA, 'catalogo.csv', 'corralon', filas => { armarCatalogo(filas); if (rubro !== 'Todos' && !P.some(p => p.r === rubro)) rubro = 'Todos'; calcular(); pintar(); });
