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

1. Crear una hoja con las mismas columnas que `parrilla/carta.csv` o `corralon/catalogo.csv`.
2. En la hoja: Archivo, Compartir, Publicar en la web. Elegir la hoja y el formato CSV.
3. Copiar la dirección en `PLANILLA`, al principio del `app.js` del sitio.

La hoja publicada la puede ver cualquiera con la dirección: tiene que llevar solo precios, nunca datos de clientes. Google tarda unos minutos en reflejar los cambios. Si la hoja no responde, el sitio usa el CSV que tiene guardado.

## De muestra a uso real

- **Inventario y recordatorios:** guardan en un solo navegador. Para que los usen varias personas hace falta una base compartida y un acceso con contraseña.
- **Tablero:** lee un archivo CSV en el navegador, sin subirlo. Sirve así o conectado a la planilla de la caja.
