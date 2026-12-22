# Webs para negocios

Seis sitios de muestra para negocios de barrio, hechos con HTML, CSS y JavaScript, sin dependencias ni pasos de compilación. Los negocios son inventados y los precios son de ejemplo.

**Verlos:** https://aceccacci121.github.io/webs-negocios/

| Sitio | Qué hace |
|---|---|
| [Parrilla](https://aceccacci121.github.io/webs-negocios/parrilla/) | Carta, pedido para llevar, envío o mesa, y reservas |
| [Corralón](https://aceccacci121.github.io/webs-negocios/corralon/) | Catálogo con buscador, calculadora de materiales y lista para cotizar |
| [Metalúrgica](https://aceccacci121.github.io/webs-negocios/metalurgica/) | Cotizador de piezas con plano y peso, y buscador de repuestos |
| [Veterinaria](https://aceccacci121.github.io/webs-negocios/veterinaria/) | Turnos por día y hora, aranceles y aviso de urgencias |
| [Gimnasio](https://aceccacci121.github.io/webs-negocios/gimnasio/) | Planes, grilla semanal y clase de prueba |
| [Eventos](https://aceccacci121.github.io/webs-negocios/eventos/) | Presupuesto con plano de mesas y consulta de fechas |

Cada pedido, turno o consulta arma un mensaje de WhatsApp ordenado para el negocio. La carta y el catálogo salen de una planilla, así el dueño cambia los precios sin tocar el código.

## Herramientas

| Herramienta | Qué hace |
|---|---|
| [Precios desde una planilla](https://aceccacci121.github.io/webs-negocios/herramientas/precios/) | Editás la planilla y la web cambia |
| [Ficha de Google](https://aceccacci121.github.io/webs-negocios/herramientas/ficha/) | Revisión de la ficha de Maps, con informe |
| [Inventario](https://aceccacci121.github.io/webs-negocios/herramientas/inventario/) | Stock, mínimos y pedido al proveedor |
| [Recordatorios](https://aceccacci121.github.io/webs-negocios/herramientas/recordatorios/) | A quién avisarle, con el mensaje listo |
| [Tablero de ventas](https://aceccacci121.github.io/webs-negocios/herramientas/tablero/) | Ventas, ganancia y mejores días |

Más detalle en [herramientas/README.md](herramientas/README.md).

## Cómo está armado

- `comun/`: lo compartido entre los sitios. Estilos base, tipografías, carrito, fechas, planillas y mensaje de WhatsApp.
- `herramientas/`: las cinco herramientas, con estilo y funciones comunes en `panel.css` y `panel.js`.
- Una carpeta por sitio, con `index.html`, `estilo.css`, `app.js` y sus fotos.
- `portada/`: capturas que usa la página principal.

Para adaptar un sitio a un negocio real se cambian los colores de `:root` en `estilo.css`, la planilla (`carta.csv`, `catalogo.csv`) o los datos de `app.js`, y las fotos.

## Subir cambios

Antes de cada `git push` conviene correr `./version.sh`. Cambia el número de versión de los CSS y JS, así el navegador de quien ya visitó el sitio no mezcla archivos viejos con nuevos.

## Verlo en tu compu

```bash
python3 -m http.server 8000
```

Después abrí http://localhost:8000.

## Autor y licencia

Agustín Ceccacci, estudiante de Ingeniería Electrónica (UTN Haedo). Código con licencia MIT. Las fotos y tipografías tienen sus propias licencias, detalladas en [CREDITOS.md](CREDITOS.md).
