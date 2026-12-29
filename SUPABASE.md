# Conectar taska a Supabase

Sin Supabase, la página funciona como **demo**: cada navegador guarda solo lo suyo, y lo que llena otra persona no te llega.

Con Supabase, todos los registros y las solicitudes de contacto llegan a **una sola base de datos**. Tu equipo los ve en el panel (`#panel`) entrando con correo y contraseña.

Toma unos 10 minutos. Solo se hace una vez.

## 1. Crear el proyecto

1. Entra a [supabase.com](https://supabase.com) y crea una cuenta gratis. Puedes entrar con tu cuenta de GitHub.
2. Toca **New project**.
   - **Name**: `taska`.
   - **Database password**: inventa una contraseña larga y guárdala en un lugar seguro. La página no la usa.
   - **Region**: la más cercana a El Salvador, por ejemplo *East US*.
3. Espera uno o dos minutos a que el proyecto termine de crearse.

## 2. Crear las tablas y las reglas

1. En el menú de la izquierda, abre **SQL Editor**.
2. Copia **todo** el archivo [`supabase/esquema.sql`](supabase/esquema.sql), pégalo y toca **Run**. Debe decir *Success*.
3. *(Opcional)* Para tener las 14 personas de ejemplo, haz lo mismo con [`supabase/ejemplos.sql`](supabase/ejemplos.sql). Córrelo una sola vez. Para borrarlas después:

   ```sql
   delete from public.trabajadores where ejemplo;
   ```

### Qué protegen las reglas

| Quién | Qué puede hacer |
| --- | --- |
| Cualquier visitante | Registrarse, pedir contacto y ver perfiles **sin teléfonos, documentos ni datos de la referencia**. |
| Cuentas del equipo | Ver todo, confirmar referencias, editar o eliminar perfiles y cambiar el estado de las solicitudes. |
| Cualquier otra cuenta | Lo mismo que un visitante. |

Un visitante no puede marcar su propia referencia como confirmada ni leer las solicitudes de otros.

### Si ya tenías la base de datos

Cuando `supabase/esquema.sql` cambie, vuelve a copiarlo todo, pégalo en el **SQL Editor** y toca **Run**. No borra datos: solo agrega lo que falta. Hazlo **antes** de publicar la página nueva; si no, los registros y las solicitudes no se podrán guardar.

## 3. Cerrar el registro de cuentas

Las cuentas solo son para tu equipo, así que conviene que nadie más pueda crearse una.

1. Abre **Authentication → Sign In / Providers**.
2. Apaga **Allow new users to sign up** y guarda.

## 4. Crear las cuentas del equipo

Para cada persona del equipo:

1. Abre **Authentication → Users → Add user → Create new user**.
2. Escribe su correo y una contraseña, marca **Auto Confirm User** y toca **Create user**.
3. En **SQL Editor**, corre esto con su correo:

   ```sql
   insert into public.equipo (user_id)
   select id from auth.users where email = 'correo@ejemplo.com';
   ```

Una cuenta que no está en la tabla `equipo` puede iniciar sesión, pero no ve ningún dato privado.

## 5. Conectar la página

1. Toca el botón **Connect** que está arriba en tu proyecto, o abre **Project Settings → API Keys**.
2. Copia dos datos:
   - **Project URL**: algo como `https://abcdefgh.supabase.co`.
   - **Publishable key** (empieza con `sb_publishable_`). Si solo ves claves *legacy*, usa la **anon public**.
3. Abre `js/config.js` y llena:

   ```js
   supabase: {
     url: "https://abcdefgh.supabase.co",
     clave: "sb_publishable_...",
   },
   ```

4. Guarda y sube el cambio a GitHub. En uno o dos minutos la página publicada ya usa la base de datos. Lo vas a notar porque el pie de página dice **«Versión de prueba»** en vez de «Demo: datos de ejemplo».

> **Nunca** pongas en la página la clave **secret** ni la **service_role**. Esas claves se saltan todas las reglas. La clave *publishable* (o *anon*) sí está hecha para ir en la página: lo que protege los datos son las reglas del paso 2.

## 6. Probar

1. Abre la página en tu celular y regístrate como trabajador.
2. Desde otro teléfono o computadora, busca ese perfil y pide contacto.
3. Entra a `tu-pagina/#panel` con una cuenta del equipo. Deben aparecer el registro y la solicitud. Usa **Actualizar** para ver lo que llegue después.

## Bueno saber

- **El plan gratis se pausa** si el proyecto pasa una semana sin uso. Se reactiva desde el panel de Supabase con un clic, sin perder datos.
- **Fotos:** se guardan pequeñas (240 × 240) dentro de la base de datos. Para muchas personas convendría pasarlas a *Supabase Storage*.
- **Borrar a alguien** que lo pida: en el panel, toca **Eliminar** en su perfil. Sus solicitudes se borran con él.
- **Abuso:** cualquiera puede enviar registros o solicitudes, como en cualquier formulario público. Si llega un registro falso, se elimina desde el panel. Para la versión real convendría verificar el teléfono con un código por SMS o WhatsApp.
- **Los datos viejos del demo** (los guardados en cada navegador) no pasan a Supabase.
