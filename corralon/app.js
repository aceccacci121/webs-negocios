// Catálogo: id, producto, presentación, precio, rubro y de a cuánto se suma.
const P = [
  ['h12','Ladrillo hueco 12×18×33','Por unidad',780,'Ladrillos',10],['h18','Ladrillo hueco 18×18×33','Por unidad',1050,'Ladrillos',10],['com','Ladrillo común','Por unidad',260,'Ladrillos',50],
  ['cem','Cemento Portland','Bolsa de 25 kg',6900,'Cemento y cal',1],['alb','Cemento de albañilería','Bolsa de 25 kg',5200,'Cemento y cal',1],['cal','Cal hidratada','Bolsa de 20 kg',4800,'Cemento y cal',1],['peg','Pegamento para cerámicos','Bolsa de 25 kg',8900,'Cemento y cal',1],
  ['are','Arena','Por m³',42000,'Áridos',.5],['pie','Piedra partida','Por m³',69000,'Áridos',.5],['cas','Cascote','Por m³',31000,'Áridos',.5],
  ['h8','Hierro del 8','Barra de 12 m',11800,'Hierros',1],['h10','Hierro del 10','Barra de 12 m',17900,'Hierros',1],['mal','Malla sima 15×15','Panel de 2×3 m',38500,'Hierros',1],
  ['chs','Chapa sinusoidal C25','Por metro',15900,'Techos',1],['tir','Tirante de pino 2×4','Por metro',5400,'Techos',1],['mem','Machimbre de pino','Por m²',14800,'Techos',1],
  ['crt','Carretilla','Rueda neumática',89000,'Herramientas',1],['pal','Pala ancha','Mango de madera',27500,'Herramientas',1]
].map(([id, n, u, p, r, paso], i) => ({ id, n, u, p, r, paso, cod: 1001 + i * 7 }));
const prod = id => P.find(p => p.id === id);
const llano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let rubro = 'Todos';

const mas = p => `<button data-mas="${p.id}" data-paso="${p.paso}" aria-label="Agregar ${p.n}">+</button>`;
const menos = p => `<button data-menos="${p.id}" data-paso="${p.paso}" aria-label="Quitar ${p.n}">−</button>`;
const contador = p => `<span class="cant">${menos(p)}<output>${num(carro.de(p.id), 1)}</output>${mas(p)}</span>`;

function pintar() {
  const q = llano($('#busca').value.trim());
  const coincide = P.filter(p => llano(`${p.n} ${p.r} ${p.u} ${p.cod}`).includes(q));
  const ver = coincide.filter(p => rubro === 'Todos' || p.r === rubro);
  $('.rub').innerHTML = ['Todos', ...new Set(P.map(p => p.r))].map(r => `<button type="button" data-r="${r}" aria-pressed="${r === rubro}">${r} <span>${r === 'Todos' ? coincide.length : coincide.filter(p => p.r === r).length}</span></button>`).join('');
  $('.cuantos').textContent = ver.length ? `${ver.length} ${ver.length === 1 ? 'producto' : 'productos'}${q ? ` para "${$('#busca').value.trim()}"` : ''}` : 'No encontramos ese material. Escribinos y te decimos si lo conseguimos.';
  $('.prods').hidden = !ver.length;
  $('.prods tbody').innerHTML = ver.map(p => `<tr><td class="cod">${p.cod}</td><td class="nom"><b>${p.n}</b><small>${p.u}</small></td><td class="pr">${pesos(p.p)}</td><td>${carro.de(p.id) ? contador(p) : `<button class="sumar" data-mas="${p.id}" data-paso="${p.paso}" aria-label="Agregar ${p.n}">Agregar</button>`}</td></tr>`).join('');

  const ids = carro.ids(), total = ids.reduce((s, i) => s + prod(i).p * carro.de(i), 0);
  $('.milista b').textContent = ids.length;
  $('.lista tbody').innerHTML = ids.map(i => `<tr><td>${prod(i).n}<small>${prod(i).u}</small></td><td>${contador(prod(i))}</td><td>${pesos(prod(i).p * carro.de(i))}</td></tr>`).join('') || '<tr><td class="vacia">Todavía no agregaste materiales. Elegilos del catálogo o usá la calculadora.</td></tr>';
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

const REND = { h12: { h12: 15, alb: 4 / 25, are: .015 }, h18: { h18: 15, alb: 6 / 25, are: .022 }, cp: { cem: 15 / 25, are: .05, cas: .08 } };
let cuenta = {};
function calcular() {
  const obra = $('#obra').value, medida = id => Math.min(100, Math.max(0, +$(id).value || 0));
  const m2 = medida('#largo') * medida('#alto');
  $('#l2').textContent = obra === 'cp' ? 'Ancho en metros' : 'Alto en metros';
  cuenta = Object.fromEntries(Object.entries(REND[obra]).map(([i, r]) => {
    const n = m2 * r * 1.05, paso = prod(i).paso;
    return [i, paso < 1 ? Math.ceil(n / paso) * paso : Math.ceil(n)];
  }));
  $('.res caption').textContent = `Para ${num(m2, 1)} m² necesitás`;
  $('.res tbody').innerHTML = Object.entries(cuenta).map(([i, n]) => `<tr><td>${prod(i).n}<small>${prod(i).u}</small></td><td>${num(n, 1)}</td></tr>`).join('');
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
  mensaje(`Hola, necesito presupuesto de estos materiales:\n\n${carro.ids().map(i => `${num(carro.de(i), 1)} x ${prod(i).n} (${prod(i).u.toLowerCase()})`).join('\n')}\n\nNombre: ${$('#quien').value.trim()}\n${d ? 'Entrega: ' + d : 'Retiro por el corralón'}`);
};
recordarCampos(calcular);
calcular();
pintar();
