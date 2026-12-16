# Maquirent y Llantra

Sitio público y panel privado en Next.js 16, TypeScript y Supabase. Incluye inicio, nosotros, productos de maquinaria y camiones, servicios, contacto y una página propia para la venta de llantas Llantra. El panel permite editar los títulos, textos y fotografías de cada página con vista previa en vivo, el tamaño de letra del sitio, los datos de contacto, logo, redes, ubicaciones, catálogo, fichas técnicas y precios de llantas, además de atender consultas recibidas.

## Preparación

```bash
npm install
cp .env.example .env.local
```

Completa `.env.local` con las claves del proyecto Supabase correspondiente. `NEXT_PUBLIC_APP_ENV=DEV` selecciona únicamente las variables `*_DEV_*`; `PROD` selecciona únicamente las `*_PROD_*`. El código impide ejecutar PROD en `next dev` y usar DEV en un despliegue Vercel de producción. El proyecto de desarrollo preconfigurado localmente es `clgwcqnkapiynfpjgbsd`. Los IDs `gholwtklihaphoevosyb` y `jeyjblxfqqlypxiaznad` del ejemplo compartido no se asumieron como reemplazos. Copia las URI y claves desde el proyecto que realmente vayas a usar. No subas `.env.local` ni pegues sus valores en chats.

La estructura exacta está en [.env.example](.env.example). Para aplicar la base de datos, la URI se obtiene en **Supabase → Connect → URI → Session pooler** y se guarda en `DATABASE_DEV_URL` o `DATABASE_PROD_URL` según el ambiente. Si la contraseña tiene símbolos especiales, copia la URI tal como la entrega Supabase.

```bash
npm run db:migrate
npm run db:seed
```

Estos dos comandos operan solo en DEV. `db:seed` conserva cualquier contenido existente y crea el documento inicial únicamente si falta. La migración crea las tablas, funciones, políticas y bucket `maquirent-media`. Los scripts verifican que la URI de PostgreSQL corresponda al proyecto Supabase activo. Para PROD se exige el argumento explícito `--prod` y `NEXT_PUBLIC_APP_ENV=PROD`, por ejemplo `npm run db:migrate -- --prod`; aplica primero y verifica en DEV.

Crea el primer usuario administrador de DEV y autorízalo en el panel:

```bash
npm run admin:bootstrap -- --email correo@empresa.com
```

Si la cuenta no existe, el comando genera una contraseña inicial y la guarda únicamente en `.env.local` como `MAQUIRENT_DEV_ADMIN_INITIAL_PASSWORD`. Si ya existe, conserva su contraseña. El acceso de DEV preparado para este proyecto usa `diederich.josue.emidio@gmail.com`. También puedes autorizar otra cuenta de Supabase Auth ya existente:

```bash
npm run admin:grant -- --email correo@empresa.com
```

`admin:grant` no crea contraseñas ni envía mensajes. Solo autoriza una cuenta que ya existe en Supabase Auth. Para PROD agrega `--prod` con el ambiente activo PROD.

### Acceso con Google

La página `/login` ofrece Google además del acceso por correo y contraseña. El callback `/api/auth/callback` intercambia el código OAuth por una sesión y comprueba el rol de administrador antes de entrar al panel. Para activarlo, crea un cliente OAuth **Aplicación web** en Google Auth Platform para cada proyecto o un cliente que incluya ambos callbacks. Registra `https://<REF_DEV>.supabase.co/auth/v1/callback` y `https://<REF_PROD>.supabase.co/auth/v1/callback` como URI de redirección autorizadas en Google. Configura su ID y secreto en **Supabase → Authentication → Sign In / Providers → Google** en cada proyecto. En **URL Configuration** de Supabase agrega `http://localhost:3000/api/auth/callback`, `http://127.0.0.1:3000/api/auth/callback` y, si usas ese puerto, `http://127.0.0.1:3001/api/auth/callback` en DEV; en PROD agrega la URL de producción con `/api/auth/callback`. Mientras Google esté deshabilitado en el proyecto activo, la aplicación devuelve un mensaje claro en `/login`. Las credenciales OAuth se guardan en Supabase, no en `.env.local`.

## Desarrollo y comprobación

```bash
npm run dev
npm run typecheck
npm run build
```

Abre `http://127.0.0.1:3000`. El panel está en `/login`; `/dashboard` requiere una cuenta autorizada. La página de llantas está en `/llantas`. Las imágenes se suben a Supabase Storage (JPG, PNG o WebP, hasta 5 MB). El formulario de contacto guarda solicitudes en Supabase y el panel las muestra en `/dashboard/consultas`. Los cambios editoriales se guardan con control de revisión para evitar sobreescrituras entre administradores.

## Contenido, letra y animaciones

- **Páginas** (`/dashboard/paginas`): los campos se declaran en `src/lib/page-content.ts`. Para volver editable un texto nuevo, agrega un campo al registro y léelo con `text("clave")` en el componente; el formulario y la validación salen del mismo lugar. En la base solo se guardan los textos que difieren del original, dentro de `payload.content`. No requiere migración.
- **Tamaño de letra** (`/dashboard/tipografia`): un tamaño general y cinco categorías (títulos, subtítulos, textos, etiquetas, botones y menú). Cada `font-size` del sitio se multiplica por su variable `--type-*`, calculada en `src/lib/typography.ts`. El panel conserva su propio tamaño. Al escribir CSS nuevo usa `calc(16px * var(--type-text))` en lugar de un tamaño fijo.
- **Vista previa**: es la página real en un iframe que recibe el borrador por `postMessage` del mismo origen. Nada se publica hasta guardar.
- **Llanta giratoria** (`src/components/rolling-tire.tsx`): hace rodar la banda de `aw002-render.png` con WebGL. Las constantes corresponden a la perspectiva de esa fotografía; otra imagen conserva la entrada y la flotación, sin giro. Sin WebGL se muestra la fotografía fija.
- Todas las animaciones respetan la preferencia de movimiento reducido del sistema.

## Alcance de la publicación

El proyecto conserva la identidad Maquirent y usa el logo y los recursos Llantra proporcionados. La ficha inicial AULICE AW002 incluye la medida 11R22.5 y las especificaciones de la imagen compartida; los precios Q1,426, Q1,399 y Q1,345 son referencias por cantidad con IVA incluido y deben verificarse con Llantra antes de promocionarlos. La vista de estudio de la llanta es ilustrativa y es la única imagen seleccionable en la portada de Llantra. La pieza comercial original sigue disponible debajo de la ficha técnica para consultar los datos de la oferta.

La migración y el contenido inicial se aplicaron en DEV y PROD. La cuenta administradora de PROD usa `diederich.josue.emidio@gmail.com`; su contraseña inicial se guardó únicamente en `.env.local`. Las URI PostgreSQL no se pueden recuperar sin la contraseña existente del proyecto. El acceso con Google queda pendiente de configurar el proveedor OAuth en Supabase. Una compilación local no equivale a un despliegue. [Ver referencias](docs/REFERENCIAS.md) y [verificación del prototipo anterior](docs/VERIFICACION.md).
