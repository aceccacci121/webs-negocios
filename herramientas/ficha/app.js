// Puntos que se revisan, del más al menos importante. El peso define la nota y el orden del informe.
const PUNTOS = [
  ['dueno', 'La ficha está reclamada por el dueño', 'Si aparece "Reclamar este negocio", nadie la controla.', 'Reclamar la ficha y verificarla con Google.', 3],
  ['unica', 'Hay una sola ficha del negocio', 'Las repetidas separan las reseñas y confunden a la gente.', 'Pedirle a Google que una las fichas repetidas.', 3],
  ['nombre', 'El nombre es el del cartel', 'Tiene que ser igual en la ficha, el local y las redes.', 'Corregir el nombre.', 2],
  ['horario', 'Los horarios están al día', 'Incluye feriados y vacaciones.', 'Actualizar horarios y feriados.', 2],
  ['web', 'El link lleva a una web que funciona', 'Un Facebook viejo o una tienda suspendida cuentan como no.', 'Poner el link de la web.', 2],
  ['tel', 'El teléfono atiende', 'Mejor si es el mismo número que usan en WhatsApp.', 'Actualizar el teléfono.', 2],
  ['dire', 'La dirección está completa', 'Con altura, y con el punto del mapa en la puerta.', 'Completar la dirección y ubicar bien el punto.', 2],
  ['fotos', 'Hay fotos actuales del dueño', 'Frente, interior y productos, del último año.', 'Sacar y subir diez fotos nuevas.', 1],
  ['resenas', 'Se contestan las reseñas', 'Sobre todo las malas, con respeto y en pocas líneas.', 'Contestar las últimas diez reseñas.', 1],
  ['servicios', 'Dice qué ofrece', 'Retiro, envíos, medios de pago, accesibilidad.', 'Cargar servicios y medios de pago.', 1]
];
const con = no => () => ({ si: Object.fromEntries(PUNTOS.map(p => [p[0], !no.includes(p[0])])) });
const EJEMPLOS = {
  parrilla: { rubro: 'Parrilla', negocio: 'Cuatro Leños', datos: con(['unica', 'web', 'fotos', 'servicios']) },
  corralon: { rubro: 'Corralón', negocio: 'Tres Hornos', datos: con(['web', 'horario', 'resenas']) },
  metalurgica: { rubro: 'Metalúrgica', negocio: 'Arbe', datos: con(['dueno', 'fotos', 'servicios', 'resenas']) },
  veterinaria: { rubro: 'Veterinaria', negocio: 'Olfato', datos: con(['dueno', 'web', 'horario']) },
  gimnasio: { rubro: 'Gimnasio', negocio: 'Contrapeso', datos: con(['web', 'fotos', 'resenas']) },
  eventos: { rubro: 'Salón de eventos', negocio: 'Quinta Los Talas', datos: con(['horario', 'web', 'servicios']) }
};
const total = PUNTOS.reduce((s, p) => s + p[4], 0);
const cuenta = () => { const faltan = PUNTOS.filter(p => !panel.d.si[p[0]]); return { faltan, nota: Math.round(100 * (1 - faltan.reduce((s, p) => s + p[4], 0) / total)) }; };

const panel = iniciarPanel('ficha', EJEMPLOS, () => {
  $('.puntos').innerHTML = PUNTOS.map(([k, t, d]) => `<li><div><b id="p-${k}">${t}</b><p>${d}</p></div><div class="sino" role="radiogroup" aria-labelledby="p-${k}">${[['Sí', true], ['No', false]].map(([r, v]) => `<label><input type="radio" name="${k}" value="${v}" ${panel.d.si[k] === v ? 'checked' : ''}>${r}</label>`).join('')}</div></li>`).join('');
  const { faltan, nota } = cuenta();
  $('.nota').textContent = `${nota} de 100`;
  $('.medidor b').style.width = nota + '%';
  $('.informe ol').innerHTML = faltan.map(p => `<li>${p[3]}</li>`).join('');
  $('.informe h3').textContent = faltan.length ? 'Corregir primero' : 'La ficha está completa';
});
$('.puntos').onchange = e => { const { name, value } = e.target; panel.d.si[name] = value === 'true'; panel.guardar(); $(`[name=${name}]:checked`).focus(); };
$('#copiar').onclick = () => {
  const { faltan, nota } = cuenta();
  mensaje(`Hola, revisé la ficha de Google de ${EJEMPLOS[panel.id].negocio}. Está en ${nota} de 100.\n\n${faltan.length ? `Para mejorarla:\n${faltan.map((p, i) => `${i + 1}. ${p[3]}`).join('\n')}\n\nLo puedo dejar listo yo. ¿Te interesa?` : 'Está completa, no hace falta tocar nada.'}`, { titulo: 'Informe para el dueño', nota: 'Es el resumen que le llega al dueño del negocio.' });
};
