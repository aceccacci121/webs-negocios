# Herramientas

Muestras que funcionan en el navegador, con datos de ejemplo. Los cambios se guardan solo en el navegador de quien las prueba.

| Herramienta | Qué hace | Ejemplos (`?rubro=`) |
|---|---|---|
| `precios/` | Editar la planilla y ver la web cambiar al instante | `parrilla`, `corralon` |
| `ficha/` | Revisar la ficha de Google y armar el informe para el dueño | `parrilla`, `corralon`, `metalurgica`, `veterinaria`, `gimnasio`, `eventos` |
| `inventario/` | Stock, mínimos y pedido al proveedor | `corralon`, `veterinaria`, `parrilla` |
| `recordatorios/` | A quién avisarle y mensaje listo | `veterinaria`, `gimnasio`, `eventos` |
| `tablero/` | Ventas, ganancia y mejores días, con archivo propio | `parrilla`, `corralon`, `veterinaria` |

Para mandarle a un cliente la de su rubro: `herramientas/inventario/?rubro=veterinaria`.

## Conectar una web a la hoja de Google del cliente

1. Crear una hoja con las mismas columnas que `parrilla/carta.csv` o `corralon/catalogo.csv`, y ponerle nombre a la pestaña ("Carta", "Catálogo").
2. Compartirla como "Cualquier persona con el enlace" y "Lector". Solo el dueño, y quien él sume, puede editarla.
3. Copiar el id de la hoja, que es la parte larga de la dirección entre `/d/` y `/edit`.
4. En el `app.js` del sitio: `const PLANILLA = hojaDeGoogle('id de la hoja', 'Carta');`

La parrilla de muestra ya funciona así. Si la hoja no responde en 5 segundos, el sitio usa el CSV que tiene guardado.

Cualquiera que tenga el link puede ver la hoja: tiene que llevar solo precios, nunca datos de clientes.

## De muestra a uso real

- **Inventario y recordatorios:** guardan en un solo navegador. Para que los usen varias personas hace falta una base compartida y un acceso con contraseña.
- **Tablero:** lee un archivo CSV en el navegador, sin subirlo. Sirve así o conectado a la planilla de la caja.
