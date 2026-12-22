const PLANES = [
  ['2 días', '2 visitas por semana, sala y clases', 32000],
  ['3 días', '3 visitas por semana, sala y clases', 38000, 'El más elegido'],
  ['5 días', '5 visitas por semana, sala y clases', 45000],
  ['Pase libre', 'Todos los días, sin límite de clases', 52000]
];
$('.planes tbody').innerHTML = PLANES.map(([n, d, p, nota], i) => `<tr><td>${n}${nota ? `<small>${nota}</small>` : ''}</td><td>${d}</td><td class="pr">${pesos(p)}</td><td><button type="button" class="elegir" data-i="${i}" aria-label="Elegir plan ${n}">Elegir</button></td></tr>`).join('');
$('.planes tbody').onclick = e => {
  const p = PLANES[e.target.dataset.i];
  if (p) mensaje(`Hola, quiero anotarme.\n\nPlan: ${p[0].toLowerCase()}\nPrecio: ${pesos(p[2])} por mes\n\n¿Cómo sigo?`);
};

// Grilla semanal: qué lista de clases corresponde a cada día.
const SEM = { Lunes: 0, Martes: 1, Miércoles: 0, Jueves: 1, Viernes: 0, Sábado: 2 };
const CLASES = [
  [['7:30', 'Funcional', 'Con Pame, 50 minutos'], ['9:00', 'Fuerza para mayores', 'Con Darío, 45 minutos'], ['18:00', 'Funcional', 'Con Pame, 50 minutos'], ['19:00', 'Spinning', 'Con Leo, 45 minutos'], ['20:00', 'Levantamiento', 'Con Darío, 60 minutos']],
  [['8:00', 'Spinning', 'Con Leo, 45 minutos'], ['10:00', 'Movilidad', 'Con Pame, 40 minutos'], ['18:30', 'Boxeo', 'Con Nico, 60 minutos'], ['20:00', 'Funcional', 'Con Pame, 50 minutos']],
  [['10:00', 'Funcional en parejas', 'Con Pame, 60 minutos'], ['11:30', 'Boxeo', 'Con Nico, 60 minutos']]
];
const DIAS = Object.keys(SEM);
let dia = DIAS[(new Date().getDay() + 6) % 7] || 'Lunes';

const minutos = h => { const [a, b] = h.split(':'); return a * 60 + +b; };
const horas = [...new Set(CLASES.flat().map(c => c[0]))].sort((a, b) => minutos(a) - minutos(b));
$('.semana thead').innerHTML = `<tr><th><span class="oculto">Hora</span></th>${DIAS.map(d => `<th>${d}</th>`).join('')}</tr>`;
$('.semana tbody').innerHTML = horas.map(h => `<tr><th>${h}</th>${DIAS.map(d => {
  const c = CLASES[SEM[d]].find(c => c[0] === h);
  return c ? `<td><button type="button" data-c="${c[1]}, ${d.toLowerCase()} a las ${h}">${c[1]}<span>${c[2].split(',')[0]}</span></button></td>` : '<td></td>';
}).join('')}</tr>`).join('');

// En el celular se muestra un día por vez.
function verDia() {
  $('.tabs').innerHTML = DIAS.map(d => `<button type="button" aria-pressed="${d === dia}">${d}</button>`).join('');
  $('.dia').innerHTML = CLASES[SEM[dia]].map(([h, n, q]) => `<li><time>${h}</time><div><b>${n}</b><small>${q}</small></div><button type="button" data-c="${n}, ${dia.toLowerCase()} a las ${h}" aria-label="Anotarme en ${n}, ${dia} ${h}">Anotarme</button></li>`).join('');
}
$('.tabs').onclick = e => { if (e.target.matches('button')) { dia = e.target.textContent; verDia(); $('.tabs [aria-pressed=true]').focus(); } };
$('.horarios').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) mensaje(`Hola, anotame en esta clase:\n\n${b.dataset.c}\n\nMi nombre:`); });
$('.prueba form').onsubmit = e => {
  e.preventDefault();
  mensaje(`Hola, quiero la clase de prueba.\n\nNombre: ${$('#nom').value.trim()}\nMe interesa: ${$('#obj').value.toLowerCase()}\nPuedo: ${$('#cua').value.toLowerCase()}`);
};
recordarCampos();
verDia();
