// La carta sale de esta hoja de Google (cualquiera con el link puede verla, solo el dueño la edita).
// Para otro cliente se cambia el id de la hoja. Si no responde, se muestra carta.csv.
const PLANILLA = hojaDeGoogle('1s8ce5dFAswEyDey2dPG9IFTv22R6T4YJEEeQ5EjzqcY', 'Carta');
let CARTA = {}, platos = [];

function armarCarta(filas) {
  platos = filas.filter(f => f.plato && aNumero(f.precio) > 0).map(f => ({ id: aId(f.plato), seccion: f.seccion || 'Otros', nombre: f.plato, detalle: f.descripcion || '', precio: aNumero(f.precio), hay: esSi(f.disponible) }));
  CARTA = platos.reduce((o, p) => ((o[p.seccion] ??= []).push(p), o), {});
}

const TODO = 'Toda la carta';
const plato = id => platos.find(p => p.id === id && p.hay);
let rubro = TODO;

const cantidad = (id, n) => carro.de(id)
  ? `<button data-menos="${id}" aria-label="Quitar ${n}">−</button><output>${carro.de(id)}</output><button data-mas="${id}" aria-label="Agregar ${n}">+</button>`
  : `<button data-mas="${id}" aria-label="Agregar ${n}">+</button>`;

function pintar() {
  $('.rubros').innerHTML = [TODO, ...Object.keys(CARTA)].map(r => `<button type="button" aria-pressed="${r === rubro}">${esc(r)}</button>`).join('');
  $('.lista').innerHTML = Object.entries(CARTA).filter(([r]) => rubro === TODO || r === rubro).map(([r, ps]) => `<section><h3>${esc(r)}</h3><ul>${ps.map(p =>
    `<li><div><b>${esc(p.nombre)}</b><p>${esc(p.detalle)}</p></div><span class="pr">${pesos(p.precio)}</span><span class="cant">${p.hay ? cantidad(p.id, esc(p.nombre)) : 'Hoy no hay'}</span></li>`).join('')}</ul></section>`).join('');

  const ids = carro.ids().filter(plato), unidades = ids.reduce((s, id) => s + carro.de(id), 0), total = ids.reduce((s, id) => s + plato(id).precio * carro.de(id), 0);
  $('.pedido ul').innerHTML = ids.length
    ? ids.map(id => `<li><span>${carro.de(id)} × ${esc(plato(id).nombre)}</span><span>${pesos(plato(id).precio * carro.de(id))}</span></li>`).join('') + `<li class="tot"><span>Total</span><span>${pesos(total)}</span></li>`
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
  mensaje(`Hola, quiero hacer un pedido:\n\n${carro.ids().filter(plato).map(id => `${carro.de(id)} x ${plato(id).nombre}`).join('\n')}\n\nTotal: ${pesos(pintar())}\n${$('[name=modo]:checked').value}: ${$('#detalle').value.trim()}`);
};
$('#dia').innerHTML = proximosDias(12, [1, 2]).map(d => `<option>${fechaLarga(d)}</option>`).join('');
$('.reserva form').onsubmit = e => {
  e.preventDefault();
  mensaje(`Hola, quiero reservar una mesa.\n\nDía: ${$('#dia').value}\nHora: ${$('#hora').value}\nPersonas: ${$('#gente').value}\nA nombre de: ${$('#quien').value.trim()}`);
};
recordarCampos(pregunta);
usarPlanilla(PLANILLA, 'carta.csv', 'parrilla', filas => { armarCarta(filas); if (rubro !== TODO && !CARTA[rubro]) rubro = TODO; pintar(); });
