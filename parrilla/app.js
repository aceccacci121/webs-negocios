// Carta: id, nombre, descripción y precio. Para adaptarla a otro negocio alcanza con cambiar esta lista.
const CARTA = {
  'Entradas': [['prov','Provoleta','Con orégano y aceite de oliva',9500],['emp','Empanada de carne','Cortada a cuchillo, frita o al horno',2200],['chor','Choripán','En pan francés, con chimichurri o criolla',6500],['morc','Morcilla','Criolla o vasca',5200],['moll','Mollejas','Al limón',14800]],
  'Parrilla': [['dos','Parrillada para dos','Vacío, tira, pollo, chorizo, morcilla y riñón',46000],['vac','Vacío','400 g',19800],['tira','Asado de tira','Corte ancho, 500 g',21500],['ent','Entraña','350 g',24800],['bon','Bondiola','Al limón o a la mostaza',17200],['pol','Medio pollo','Deshuesado',14500]],
  'Guarniciones': [['pap','Papas fritas','Clásicas o a la provenzal',7200],['ens','Ensalada mixta','Lechuga, tomate y cebolla',6400],['morr','Morrones asados','Con ajo y perejil',6800]],
  'Postres': [['flan','Flan casero','Con dulce de leche y crema',6200],['vig','Queso y dulce','Membrillo o batata',5800]],
  'Bebidas': [['agua','Agua','500 cc, con o sin gas',2600],['gas','Gaseosa','500 cc',3200],['cer','Cerveza','1 litro',7800],['vino','Vino de la casa','Malbec, 750 cc',9500]]
};
const TODO = 'Toda la carta';
const platos = Object.values(CARTA).flat();
const plato = id => platos.find(p => p[0] === id);
let rubro = TODO;

const cantidad = (id, n) => carro.de(id)
  ? `<button data-menos="${id}" aria-label="Quitar ${n}">−</button><output>${carro.de(id)}</output><button data-mas="${id}" aria-label="Agregar ${n}">+</button>`
  : `<button data-mas="${id}" aria-label="Agregar ${n}">+</button>`;

function pintar() {
  $('.rubros').innerHTML = [TODO, ...Object.keys(CARTA)].map(r => `<button type="button" aria-pressed="${r === rubro}">${r}</button>`).join('');
  $('.lista').innerHTML = Object.entries(CARTA).filter(([r]) => rubro === TODO || r === rubro).map(([r, ps]) => `<section><h3>${r}</h3><ul>${ps.map(([id, n, d, p]) =>
    `<li><div><b>${n}</b><p>${d}</p></div><span class="pr">${pesos(p)}</span><span class="cant">${cantidad(id, n)}</span></li>`).join('')}</ul></section>`).join('');

  const ids = carro.ids(), unidades = ids.reduce((s, id) => s + carro.de(id), 0), total = ids.reduce((s, id) => s + plato(id)[3] * carro.de(id), 0);
  $('.pedido ul').innerHTML = ids.length
    ? ids.map(id => `<li><span>${carro.de(id)} × ${plato(id)[1]}</span><span>${pesos(plato(id)[3] * carro.de(id))}</span></li>`).join('') + `<li class="tot"><span>Total</span><span>${pesos(total)}</span></li>`
    : '<li class="vacio">Todavía no sumaste platos. Elegilos con el botón +.</li>';
  $('.pedido .boton').disabled = !ids.length;
  $('.barra').hidden = !ids.length;
  $('.barra').innerHTML = `<span>Ver pedido (${unidades})</span><span>${pesos(total)}</span>`;
  return total;
}
const carro = crearCarrito(() => {
  const f = document.activeElement?.dataset, id = f?.mas ?? f?.menos;
  pintar();
  if (id) $(`.lista [data-mas="${id}"]`)?.focus({ preventScroll: true });
});

const pregunta = () => { $('#pide').textContent = { 'Para llevar': '¿A qué hora pasás?', 'Envío': '¿A qué dirección?', 'En la mesa': '¿Qué número de mesa?' }[$('[name=modo]:checked').value]; };
$('.rubros').onclick = e => { if (e.target.matches('button')) { rubro = e.target.textContent; pintar(); $('.rubros [aria-pressed=true]').focus(); } };
$('.pedido fieldset').onchange = pregunta;
$('.pedido form').onsubmit = e => {
  e.preventDefault();
  mensaje(`Hola, quiero hacer un pedido:\n\n${carro.ids().map(id => `${carro.de(id)} x ${plato(id)[1]}`).join('\n')}\n\nTotal: ${pesos(pintar())}\n${$('[name=modo]:checked').value}: ${$('#detalle').value.trim()}`);
};
$('#dia').innerHTML = proximosDias(12, [1, 2]).map(d => `<option>${fechaLarga(d)}</option>`).join('');
$('.reserva form').onsubmit = e => {
  e.preventDefault();
  mensaje(`Hola, quiero reservar una mesa.\n\nDía: ${$('#dia').value}\nHora: ${$('#hora').value}\nPersonas: ${$('#gente').value}\nA nombre de: ${$('#quien').value.trim()}`);
};
recordarCampos(pregunta);
pintar();
