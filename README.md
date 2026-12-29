# taska · Demo

**taska** (*Trabajo, conectado.*) es el demo de una plataforma que conecta a personas que saben un oficio, sin currículum, con empresas y hogares que necesitan contratar. Lo que la diferencia son los perfiles con **referencia confirmada**.

La página tiene dos modos:

- **Demo** (así viene): no tiene servidor y todo se guarda en el navegador (localStorage). Cada teléfono ve solo lo suyo. Las 14 personas y las 2 solicitudes que trae son inventadas.
- **Con base de datos (Supabase)**: los registros y las solicitudes de todas las personas llegan al mismo lugar, y el equipo los ve en el panel entrando con correo y contraseña. Para activarlo, sigue **[SUPABASE.md](SUPABASE.md)**.

## Cómo abrirlo

1. Abre la carpeta y haz doble clic en `index.html`. Se abrirá en tu navegador.
2. Si algo no carga, o las letras se ven distintas (los navegadores no cargan las letras desde archivos locales), abre una terminal en la carpeta y ejecuta uno de estos comandos:
   - `npx serve .` (si tienes Node)
   - `python -m http.server 8000` (si tienes Python) y entra a `http://localhost:8000`
3. Para volver a empezar, usa el botón **Reiniciar demo** que está al pie de la página (solo en modo demo).

### Recorrido para probarlo

1. **Busco trabajo**: completa el registro de 13 pasos (incluye departamento, distrito, rango de edad, oficios, medio de transporte y número de DUI o pasaporte; al probar, escribe uno inventado). Al final verás la tarjeta del perfil.
2. **Panel del equipo**: entra a la dirección `#panel` (por ejemplo `index.html#panel`). En modo demo se escribe el código del equipo (`codigoPanel` en `js/config.js`); con Supabase, el correo y la contraseña de una cuenta del equipo. Toca *Marcar como confirmada* en la persona nueva. Con **Editar** corriges cualquier dato de un perfil y con **Eliminar** lo borras junto con sus solicitudes (pregunta antes, porque no se puede deshacer).
3. **Busco personal**: filtra por oficio, departamento, distrito, horario o transporte, encuentra a la persona y abre su perfil.
4. **Pedir contacto**: completa el formulario y verás la confirmación.
5. Regresa al panel, abre la pestaña *Solicitudes* y cambia el estado.

## Tono de los textos

Todos los textos usan **tú** («Crea tu perfil», «¿Cómo te llamas?»), con palabras del diccionario y frases cortas. No se usa voseo («tenés», «querés»).

## Cómo cambiar el nombre

Abre `js/config.js` y cambia esta línea:

```js
nombre: "taska",
lema: "Trabajo, conectado.",
```

El nombre cambia en toda la página. Solo falta cambiar a mano la etiqueta `<title>` de `index.html`, que se ve un instante mientras carga la página.

## Cómo cambiar oficios, lugares, edades y transporte

Todo está en `js/config.js`:

- `habilidades`: los 123 oficios y «Otro oficio». Los que tienen `comun: true` se ven de entrada; los demás aparecen con el buscador o con «Ver todos los oficios». En `tambien` van otros nombres para encontrarlo (por ejemplo, «plomero» encuentra Fontanería). No van por categorías: en el registro y la búsqueda se muestran **en orden alfabético** (lo hace la página sola; no importa el orden en que los escribas). «Otro oficio» siempre queda al final. En el registro se ven como recuadros grandes con su `icono` arriba.
- `transporte`: medios de transporte. Los que tienen `propio: true` cuentan para el filtro «Con transporte propio».
- `edades`, `experiencia`, `disponibilidad`: las demás listas. `disponibilidad` incluye «Trabajos temporales» y «Trabajos específicos», que también sirven de filtro en la búsqueda.
- `maximoOficios`: cuántos oficios puede elegir una persona. La base de datos acepta hasta 30.
- Los 14 departamentos, 44 municipios y 262 distritos están en `js/territorio.js`. En el registro se elige el departamento y luego el distrito, agrupado por municipio; el municipio se guarda solo.

Si agregas un oficio nuevo, ponle un `icono` que exista en `js/iconos.js` (o dibuja uno nuevo ahí). Si el nombre no existe, se usa el ícono de «Otro oficio».

## Cómo cambiar las condiciones

La página `#condiciones` explica que taska solo hace la conexión y no se hace responsable de problemas entre la persona y quien la contrata. El texto está en `js/pantallas/condiciones.js`. Si lo cambias, cambia también `condicionesFecha` en `js/config.js`: con cada registro y solicitud se guarda la fecha de las condiciones que se aceptaron.

Es un texto sencillo, no una asesoría legal. Antes del lanzamiento conviene que lo revise un abogado.

## Cómo cambiar los colores

Abre `css/base.css`. Al inicio están todos los colores. La paleta es oscura: azul marino de fondo, turquesa para las acciones principales y azul eléctrico como segundo color.

```css
--color-fondo: #08111f;          /* azul marino profundo */
--color-principal: #22d3c5;      /* turquesa: botones principales */
--color-sobre-principal: #032421;/* texto encima del turquesa */
--color-azul: #3d7bff;           /* azul eléctrico: segundo color */
```

Si cambias el turquesa, revisa que el texto oscuro encima se siga leyendo bien. Puedes usar un verificador de contraste en línea; el mínimo es 4.5 a 1.

**Efecto de vidrio.** El desenfoque de fondo (`backdrop-filter`) solo se usa en el encabezado cuando bajas la página. Las tarjetas usan fondos semitransparentes sin desenfoque, porque el desenfoque en listas largas hace lentos los celulares económicos.

## Letras y animaciones

- **Letras**: una sola familia, Instrument Sans, para títulos y texto. Los títulos van en peso 600 con el espaciado un poco cerrado; el texto, en 400. Está en `css/fuentes/instrument-sans.woff2`, así que no se descarga de internet, y `css/fuente.css` la declara. Mientras llega se ve la letra del sistema, para que la página aparezca rápido en celulares con pocos datos. Su licencia libre está en `css/OFL.txt`: no la borres.
- **Animaciones**: el logo se arma por bloques y la portada entra por partes (solo la primera vez en la sesión); una luz turquesa respira detrás del título; la tarjeta de ejemplo se inclina hacia el mouse con un movimiento de resorte; y en el registro los pasos llegan de lado y están la barra de progreso, las marcas de selección, la sacudida en los errores y el check que se dibuja. Los movimientos de botones y opciones duran menos de un tercio de segundo. Si el teléfono tiene activado «reducir movimiento», no hay desplazamientos: solo fundidos cortos.
- **Portada simple**: a propósito solo muestra el nombre, una frase, las dos opciones y una tarjeta de ejemplo.
- **Scroll suave**: activado para los saltos dentro de la página; el scroll normal es el del navegador, para que funcione bien en cualquier celular.

## Cómo está ordenado

```
index.html            La página. Carga los estilos y los scripts en orden.
css/
  fuente.css          Declara la letra Instrument Sans.
  fuentes/            El archivo de la letra (.woff2).
  OFL.txt             Licencia libre de la letra. No la borres.
  base.css            Colores, letras, movimiento y reglas generales.
  componentes.css     Botones, campos, opciones, tarjetas, insignias, avatares.
  pantallas.css       Estilos propios de cada pantalla.
js/
  config.js           Nombre, claves de Supabase, oficios y demás listas.
  territorio.js       Departamentos, municipios y distritos.
  datos.js            Las 14 personas de ejemplo (modo demo).
  almacen.js          Guarda y lee datos: en Supabase o en localStorage.
  iconos.js           Dibujos SVG de un solo color.
  componentes.js      Avatar, insignia, tarjeta y funciones de ayuda.
  documento.js        El campo de DUI o pasaporte y su revisión.
  oficios.js          El buscador de oficios.
  pantallas/          Una pantalla por archivo: inicio, registro, buscar,
                      perfil, solicitud, panel, editar y condiciones.
  app.js              Decide qué pantalla mostrar según la dirección (#).
supabase/
  esquema.sql         Tablas y reglas de acceso para Supabase.
  ejemplos.sql        Las 14 personas de ejemplo, para Supabase (opcional).
```

Cada pantalla tiene su propia dirección (`#buscar`, `#buscar/cocina`, `#perfil/7`, `#registro/3`...). Por eso el botón «atrás» del celular funciona.

## Importante: quién ve los datos

- **En modo demo**, el panel pide un código (`codigoPanel` en `js/config.js`), pero ese código está escrito en la página y cualquiera puede leerlo. Es solo una puerta contra curiosos. **No uses el modo demo con datos de personas reales.**
- **Con Supabase**, el panel pide correo y contraseña, y la base de datos solo entrega teléfonos, documentos y referencias a las cuentas de la tabla `equipo`. Los visitantes ven los perfiles sin esos datos. Las reglas están en `supabase/esquema.sql` y se explican en [SUPABASE.md](SUPABASE.md).

## Qué faltaría para la versión real

- **Verificación del documento**: la página solo revisa que el DUI o pasaporte esté bien escrito, no que sea verdadero ni que sea de esa persona.
- **Registro de quién confirmó cada referencia** y cuándo (las cuentas del equipo ya existen con Supabase).
- **Protección de datos personales**: política de privacidad clara, forma de borrar el perfil y de pedir una copia de los datos, y revisión de la ley aplicable en El Salvador.
- **Verificación del teléfono** de la persona, por ejemplo con un código por SMS o WhatsApp.
- **Guion y registro de la llamada de referencia**: qué se pregunta, quién llamó y cuándo.
- **Avisos a la persona** cuando una empresa se interesa (SMS o WhatsApp).
- **Fotos en Supabase Storage**, en vez de guardarlas pequeñas dentro de la base de datos.
- **Pruebas con trabajadores reales** en una feria de empleo, en celulares Android sencillos y con pocos datos.
- **Revisión de accesibilidad** con lector de pantalla (TalkBack en Android).
