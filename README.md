# Tests de integración — API Vet (Backend Tesis)

Suite de tests de integración con **Jest** + **Supertest**, organizada por sprint. Cubren los endpoints REST principales del backend: autenticación, gestión de proyectos, administración, dashboard, chat, IA, likes/comentarios, colaboradores, archivos, versionado, recuperación de contraseña y donaciones.

## ✅ Resultados de la suite de tests

Última ejecución completada con **todos los tests en verde**:

Test Suites: 10 passed, 10 total

Tests:       227 passed, 227 total

Snapshots:   0 total

Time:        26.915 s

- **10 suites** — cada archivo `.test.js` corrió sin errores (1 por cada sprint1/auth, sprint1/landing, sprint1/proyectos, sprint1/usuarios, sprint2/adminProyectos, sprint2/chat, sprint2/dashboard, sprint2/iaYLikes, sprint3, sprint4).
- **227 casos de prueba** individuales aprobados, cero fallos.
- **Sin snapshots** — todos los tests son de integración HTTP, no de componentes UI.
- **~27 segundos** de ejecución total en entorno local.

<img width="331" height="115" alt="image" src="https://github.com/user-attachments/assets/26e72266-3914-416e-bf04-fe3149bd5e83" />



## Stack utilizado

- **Jest 30** (modo ESM, sin Babel)
- **Supertest** — peticiones HTTP contra la app Express sin levantar un puerto real
- **MongoDB** real (vía `MONGODB_URI` del `.env`) — no se usa `mongodb-memory-server`
- Mocks de servicios externos: **Pusher**, **Hugging Face** (`node-fetch`), **Stripe**, **Nodemailer**

## Estructura

```
tests/
├── dbHelper.js          # Conexión / desconexión / limpieza de BD para tests
├── helpers.js           # Fábricas de usuarios de prueba (estudiante, admin, docente) y datos base
└── v2/
    ├── sprint1/
    │   ├── auth.test.js          # Registro, login, confirmación, perfil
    │   ├── landing.test.js       # Endpoints públicos (listado, destacados, categorías)
    │   ├── proyectos.test.js     # CRUD de proyectos
    │   └── usuarios.test.js      # Gestión de usuarios (admin)
    ├── sprint2/
    │   ├── adminProyectos.test.js # Aprobar/rechazar/publicar proyectos (admin)
    │   ├── chat.test.js           # Chat usuario ↔ admin (Pusher mockeado)
    │   ├── dashboard.test.js      # Estadísticas admin y usuario
    │   └── iaYLikes.test.js       # Generación de títulos con IA, likes y comentarios
    ├── sprint3/
    │   └── sprint3.test.js        # Cambio de contraseña, colaboradores, PDF, imágenes, versionado
    └── sprint4/
        └── sprint4.test.js        # Recuperación de contraseña y donaciones (Stripe mockeado)
```

## Requisitos previos

1. Node.js 18+ (se recomienda 20+).
2. Un archivo `.env` en la raíz del proyecto con, al menos:
   - `MONGODB_URI` — base de datos donde correrán los tests (⚠️ se limpian colecciones, usa una BD de pruebas, no producción)
   - `JWT_SECRET`
   - Variables de `nodemailer`, `cloudinary`, `pusher`, etc. usadas por la app (los servicios externos críticos están mockeados, pero algunos módulos de configuración leen las variables al iniciar)

3. Instalar dependencias:

```bash
npm install
```

## Ejecutar los tests

```bash
# Toda la suite
npm test
```

Para correr **solo los tests de un sprint específico**:

```bash
# Sprint 1
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint1

# Sprint 2
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint2

# Sprint 3
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint3

# Sprint 4
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint4
```

Otros comandos útiles:

```bash
# Un solo archivo
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint2/chat.test.js

# Modo watch
npm run test:watch

# Con cobertura
npm run test:coverage
```

---

# Qué evalúa cada sprint

## Sprint 1 — Autenticación, proyectos básicos y administración de usuarios

```bash
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint1
```

**Qué se prueba en general:** el flujo completo de cuentas de usuario (registro, confirmación por correo, login, perfil), el CRUD básico de proyectos por parte de su autor, las páginas públicas que no requieren login, y la administración de usuarios por parte del admin (roles, estados, estadísticas).

### Endpoints probados

| Método | Endpoint | Archivo | Descripción |
|---|---|---|---|
| POST | `/api/auth/registro` | auth.test.js | Crear cuenta nueva |
| GET | `/api/auth/confirm/:token` | auth.test.js | Confirmar cuenta por correo |
| POST | `/api/auth/reenviar-confirmacion` | auth.test.js | Reenviar correo de confirmación |
| POST | `/api/auth/login` | auth.test.js | Iniciar sesión |
| POST | `/api/auth/logout` | auth.test.js | Cerrar sesión |
| GET | `/api/auth/perfil` | auth.test.js | Ver perfil propio |
| PUT | `/api/auth/perfil` | auth.test.js | Editar perfil propio |
| GET | `/api/auth/random-image` | auth.test.js | Obtener imagen aleatoria decorativa |
| GET | `/api/auth/frases` | auth.test.js | Obtener frase motivacional |
| GET | `/api/proyectos` | landing.test.js | Listar proyectos públicos aprobados |
| GET | `/api/proyectos/destacados` | landing.test.js | Listar proyectos destacados |
| GET | `/api/proyectos/categoria/:tipo` | landing.test.js | Filtrar proyectos por categoría |
| GET | `/api/proyectos/estudiante/:id` | landing.test.js | Ver proyectos públicos de un estudiante |
| GET | `/api/proyectos/:id` | landing.test.js | Ver detalle de un proyecto |
| POST | `/api/proyectos` | proyectos.test.js | Crear proyecto |
| PUT | `/api/proyectos/:id` | proyectos.test.js | Editar proyecto |
| DELETE | `/api/proyectos/:id` | proyectos.test.js | Eliminar proyecto |
| GET | `/api/proyectos/usuario/mis-proyectos` | proyectos.test.js | Listar mis proyectos |
| PATCH | `/api/auth/usuarios/:id/rol` | usuarios.test.js | Cambiar rol de un usuario |
| GET | `/api/admin/estudiantes` | usuarios.test.js | Listar todos los usuarios |
| GET | `/api/admin/estudiantes/estadisticas` | usuarios.test.js | Ver estadísticas globales de usuarios |
| GET | `/api/admin/estudiantes/:id` | usuarios.test.js | Ver detalle de un usuario |
| PATCH | `/api/admin/estudiantes/:id/estado` | usuarios.test.js | Activar o desactivar un usuario |

### `auth.test.js` — Registro, login y perfil

**`POST /api/auth/registro`** — crear una cuenta nueva
- Crea un usuario con todos los datos correctos y espera `201`.
- Rechaza el registro si falta el nombre.
- Rechaza el registro si falta la carrera.
- Rechaza correos que no sean del dominio `@epn.edu.ec`.
- Rechaza si el correo ya está registrado (no permite duplicados).
- Verifica que la respuesta nunca incluya la contraseña ni un token (seguridad).
- Verifica que la cuenta nueva quede sin confirmar (`confirmEmail: false`).
- Si no se especifica un rol, asigna `estudiante` por defecto.

**`GET /api/auth/confirm/:token`** — confirmar cuenta por correo
- Con token válido, activa la cuenta (`200`).
- Con token inexistente, responde `404`.
- Con token vencido, responde `400`.

**`POST /api/auth/reenviar-confirmacion`** — reenviar correo de confirmación
- Genera un nuevo token si la cuenta no está confirmada.
- Si la cuenta ya está confirmada, responde `400`.
- Si el correo no existe, responde `404`.
- Si no se envía `email`, responde `400`.

**`POST /api/auth/login`** — iniciar sesión
- Credenciales correctas → `200` + token.
- Sin credenciales → `400`.
- Correo no registrado → `404`.
- Contraseña incorrecta → `401`.
- Email no confirmado → `403`.
- Cuenta inactiva → `403`.
- La respuesta nunca expone la contraseña.

**`POST /api/auth/logout`** — cerrar sesión
- Con token válido cierra sesión (`200`).
- Sin token → `401`.
- El token usado en logout queda invalidado (lista negra).

**`GET /api/auth/perfil`** — ver mi perfil
- Con token válido devuelve los datos del usuario.
- Sin token → `401`.

**`PUT /api/auth/perfil`** — editar mi perfil
- Actualiza campos editables (`200`).
- Bloquea cambio directo de **nombre** (`400`).
- Bloquea cambio directo de **correo** (`400`).
- Bloquea cambio directo de **rol** (`400`) — evita autopromoción.
- Sin token → `401`.

**`GET /api/auth/random-image`** y **`GET /api/auth/frases`**
- Responden `200` incluso si el servicio externo (Unsplash) no está configurado.

### `landing.test.js` — Páginas públicas (sin login)

**`GET /api/proyectos`**
- Responde `200` sin token (público).
- El proyecto aprobado y publicado aparece en la lista.
- Proyectos pendientes o no publicados **no** aparecen.
- Nunca expone la contraseña del autor.

**`GET /api/proyectos/destacados`**
- Responde `200` sin token.
- Devuelve un array (puede estar vacío).

**`GET /api/proyectos/categoria/:tipo`**
- `200` para categoría `academico`.
- `200` para categoría `extracurricular`.
- Los proyectos devueltos pertenecen realmente a la categoría solicitada.
- Categoría válida sin proyectos → array vacío.

**`GET /api/proyectos/estudiante/:id`**
- `200` con los proyectos públicos del estudiante.
- Todos los proyectos devueltos pertenecen a ese estudiante.

**`GET /api/proyectos/:id`**
- Proyecto publicado: visible sin token (`200`).
- El autor puede ver el detalle con su token aunque no esté publicado.
- ID inexistente → `404`.
- Nunca expone la contraseña del autor.

### `proyectos.test.js` — CRUD de proyectos (autor)

**`POST /api/proyectos`**
- Datos válidos → `201`.
- El autor queda asociado automáticamente al usuario autenticado.
- Falta título → `400`.
- Falta descripción → `400`.
- Falta `fechaInicio` → `400`.
- Categoría inválida → `400`.
- Sin token → `401`.
- El `proyecto_id` generado tiene el formato correcto.

**`PUT /api/proyectos/:id`**
- El autor actualiza su proyecto (`200`).
- Otro estudiante intenta editar → `403`.
- Sin token → `401`.
- ID inexistente → `404`/`400`.

**`DELETE /api/proyectos/:id`**
- El autor elimina su proyecto (si no fue enviado al admin) → `200`.
- Otro estudiante intenta eliminar → `403`.
- Sin token → `401`.

**`GET /api/proyectos/usuario/mis-proyectos`**
- `200` con la lista de proyectos propios.
- Solo devuelve proyectos del usuario autenticado.
- Sin token → `401`.

### `usuarios.test.js` — Gestión de usuarios (admin)

**`PATCH /api/auth/usuarios/:id/rol`**
- El admin cambia el rol de un usuario (`200`).
- El admin no puede cambiarse el rol a sí mismo (`403`).
- Un estudiante no puede cambiar el rol de otro (`403`).
- Rol inválido → `400`.
- Sin campo `rol` → `400`.
- Sin token → `401`.

**`GET /api/admin/estudiantes`**
- `200` con la lista completa de usuarios.
- Filtra correctamente por rol.
- Rol de filtro inválido → `400`.
- Estudiante llamando este endpoint → `403`.
- Sin token → `401`.

**`GET /api/admin/estudiantes/estadisticas`**
- `200` con la estructura esperada de estadísticas.
- Estudiante llamando → `403`.

**`GET /api/admin/estudiantes/:id`**
- `200` con los datos del usuario solicitado.
- ID inexistente → `404`.
- Estudiante llamando → `403`.

**`PATCH /api/admin/estudiantes/:id/estado`**
- El admin desactiva un usuario (`200`).
- El admin no puede cambiar su propio estado (`400`).
- Estado inválido → `400`.
- Si ya tiene ese estado → `400`.
- Sin campo `estado` → `400`.
- Estudiante llamando → `403`.

---

## Sprint 2 — Moderación de proyectos, chat, dashboard, IA y likes/comentarios

```bash
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint2
```

**Qué se prueba en general:** el flujo de moderación de proyectos por el admin (aprobar/rechazar/publicar/desactivar), el chat de soporte entre usuario y admin, las estadísticas (dashboards), la generación de títulos con IA, y la interacción social de los proyectos (likes y comentarios).

### Endpoints probados

| Método | Endpoint | Archivo | Descripción |
|---|---|---|---|
| PUT | `/api/admin/proyectos/:id/aprobar` | adminProyectos.test.js | Aprobar un proyecto |
| PUT | `/api/admin/proyectos/:id/rechazar` | adminProyectos.test.js | Rechazar un proyecto |
| PUT | `/api/admin/proyectos/:id/desactivar` | adminProyectos.test.js | Desactivar un proyecto |
| PUT | `/api/admin/proyectos/:id/reactivar` | adminProyectos.test.js | Reactivar un proyecto desactivado |
| PUT | `/api/proyectos/:id/publicar` | adminProyectos.test.js | Publicar proyecto aprobado |
| GET | `/api/admin/proyectos` | adminProyectos.test.js | Listar todos los proyectos (admin) |
| GET | `/api/admin/proyectos/buscar` | adminProyectos.test.js | Buscar proyectos por texto |
| GET | `/api/admin/proyectos/:id` | adminProyectos.test.js | Ver detalle de proyecto (admin) |
| PUT | `/api/admin/proyectos/:id` | adminProyectos.test.js | Editar proyecto como admin |
| POST | `/api/chat/mensaje` | chat.test.js | Enviar mensaje al soporte |
| GET | `/api/chat/mensajes` | chat.test.js | Ver historial de mi chat |
| POST | `/api/chat/admin/responder` | chat.test.js | Admin responde a un usuario |
| GET | `/api/chat/admin/conversaciones` | chat.test.js | Listar conversaciones activas (admin) |
| GET | `/api/chat/admin/mensajes/:userId` | chat.test.js | Ver historial de un usuario (admin) |
| GET | `/api/dashboard/admin` | dashboard.test.js | Ver estadísticas globales de la plataforma |
| GET | `/api/dashboard/usuario` | dashboard.test.js | Ver estadísticas personales del usuario |
| POST | `/api/ia/generar-titulo` | iaYLikes.test.js | Generar títulos sugeridos con IA |
| POST | `/api/proyectos/:id/like` | iaYLikes.test.js | Dar like a un proyecto |
| DELETE | `/api/proyectos/:id/like` | iaYLikes.test.js | Quitar like a un proyecto |
| POST | `/api/proyectos/:id/comentarios` | iaYLikes.test.js | Comentar un proyecto |
| DELETE | `/api/proyectos/:id/comentarios/:comentarioId` | iaYLikes.test.js | Eliminar un comentario |

### `adminProyectos.test.js` — Control administrativo de proyectos

**`PUT /api/admin/proyectos/:id/aprobar`**
- El admin aprueba un proyecto → estado `aprobado` (`200`).
- Si ya estaba aprobado → `400`.
- Estudiante llamando → `403`.
- Sin token → `401`.

**`PUT /api/admin/proyectos/:id/rechazar`**
- El admin rechaza un proyecto → estado `rechazado` (`200`).
- Si ya estaba rechazado → `400`.
- Estudiante llamando → `403`.

**`PUT /api/admin/proyectos/:id/desactivar`**
- El admin desactiva un proyecto (`200`).
- Estudiante llamando → `403`.
- Sin token → `401`.

**`PUT /api/admin/proyectos/:id/reactivar`**
- El admin reactiva un proyecto previamente desactivado (`200`).
- Estudiante llamando → `403`.

**`PUT /api/proyectos/:id/publicar`**
- El autor publica su proyecto ya aprobado (`200`).
- Proyecto pendiente (no aprobado) → `400`.
- Proyecto ya publicado → `400`.
- Otro estudiante intenta publicarlo → `403`.
- Sin token → `401`.

**`GET /api/admin/proyectos`**
- El admin ve todos los proyectos sin importar su estado (`200`).
- Estudiante llamando → `403`.
- Sin token → `401`.

**`GET /api/admin/proyectos/buscar`**
- Devuelve resultados que coinciden con el texto buscado (`200`).
- Sin coincidencias → array vacío.
- Estudiante llamando → `403`.

**`GET /api/admin/proyectos/:id`**
- `200` con el detalle completo del proyecto.
- ID inexistente → `404`.
- Estudiante llamando → `403`.

**`PUT /api/admin/proyectos/:id`**
- El admin edita cualquier proyecto (`200`).
- Estudiante llamando → `403`.
- Sin token → `401`.

### `chat.test.js` — Chat usuario ↔ admin

> Pusher (tiempo real) está mockeado: se valida la lógica HTTP y el guardado en BD, no la entrega push.

**`POST /api/chat/mensaje`**
- Guarda el mensaje del usuario en BD → `201`.
- Texto vacío → `400`.
- Sin texto → `400`.
- Sin token → `401`.

**`GET /api/chat/mensajes`**
- `200` con la conversación del usuario autenticado.
- Solo muestra mensajes del propio usuario.
- Sin token → `401`.
- Soporta paginación vía query params.

**`POST /api/chat/admin/responder`**
- El admin responde y queda guardado con `esAdmin: true` → `201`.
- Sin texto → `400`.
- Sin `userId` → `400`.
- `userId` inexistente → `404`.
- Estudiante llamando → `403`.
- Sin token → `401`.

**`GET /api/chat/admin/conversaciones`**
- `200` con la lista de conversaciones activas.
- Cada conversación incluye `userId`, último mensaje y cantidad sin leer.
- Estudiante llamando → `403`.
- Sin token → `401`.

**`GET /api/chat/admin/mensajes/:userId`**
- `200` con el historial completo de ese usuario.
- `userId` inexistente → `404`.
- Estudiante llamando → `403`.
- Sin token → `401`.

### `dashboard.test.js` — Estadísticas

**`GET /api/dashboard/admin`**
- `200` con la estructura completa de estadísticas.
- Incluye desglose por categoría, carrera y estado.
- Incluye resumen con total de proyectos y total publicados.
- Incluye `topProyectos` como array.
- Estudiante llamando → `403`.
- Sin token → `401`.

**`GET /api/dashboard/usuario`**
- `200` con las estadísticas del usuario autenticado.
- Incluye la lista de proyectos propios.
- Incluye desglose por categoría y estado, solo de sus proyectos.
- Incluye resumen con total de proyectos y total de vistas.
- Solo muestra info de los proyectos del usuario autenticado.
- Sin token → `401`.

### `iaYLikes.test.js` — IA, likes y comentarios

> La llamada a Hugging Face está mockeada (no depende de la API real).

**`POST /api/ia/generar-titulo`**
- Descripción válida → `200` con un array de 3 títulos sugeridos.
- Descripción con menos de 15 caracteres → `400`.
- Sin descripción → `400`.
- Sin token → `401`.

**`POST /api/proyectos/:id/like`**
- Agrega el like (`200`).
- Si ya había dado like, repetir sigue dando `200` y **no** duplica el like (idempotente).
- Sin token → `401`.
- Proyecto inexistente → `404`.

**`DELETE /api/proyectos/:id/like`**
- Quita el like (`200`).
- Si no había dado like, igual responde `200` (idempotente).
- Sin token → `401`.

**`POST /api/proyectos/:id/comentarios`**
- Agrega el comentario (`201`).
- Texto vacío → `400`.
- Sin texto → `400`.
- Sin token → `401`.

**`DELETE /api/proyectos/:id/comentarios/:comentarioId`**
- El autor del comentario puede eliminarlo (`200`).
- Otro usuario intenta eliminar un comentario ajeno → `403`.
- Sin token → `401`.

---

## Sprint 3 — Contraseña, colaboradores, archivos y versionado de proyectos

```bash
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint3
```

**Qué se prueba en general:** cambio de contraseña autenticado, gestión de colaboradores (rol docente) sobre un proyecto, subida/descarga/eliminación de documentos PDF e imágenes del proyecto, y el sistema de versionado de proyectos (crear nuevas versiones y consultar el historial).

### Endpoints probados

| Método | Endpoint | Archivo | Descripción |
|---|---|---|---|
| PUT | `/api/auth/password` | sprint3.test.js | Cambiar contraseña estando autenticado |
| GET | `/api/proyectos/:id/colaboradores` | sprint3.test.js | Listar colaboradores de un proyecto |
| POST | `/api/proyectos/:id/colaboradores` | sprint3.test.js | Agregar colaborador a un proyecto |
| DELETE | `/api/proyectos/:id/colaboradores/:colabId` | sprint3.test.js | Eliminar colaborador de un proyecto |
| PUT | `/api/proyectos/:id/colaborador` | sprint3.test.js | Editar proyecto como colaborador |
| GET | `/api/proyectos/donde-colaboro` | sprint3.test.js | Ver proyectos donde colaboro |
| GET | `/api/proyectos/mis-proyectos-con-colaboradores` | sprint3.test.js | Ver mis proyectos que tienen colaboradores |
| PUT | `/api/proyectos/:id/documento` | sprint3.test.js | Subir PDF al proyecto |
| GET | `/api/proyectos/:id/documento` | sprint3.test.js | Descargar PDF del proyecto |
| DELETE | `/api/proyectos/:id/documento` | sprint3.test.js | Eliminar PDF del proyecto |
| DELETE | `/api/proyectos/:id/imagenes` | sprint3.test.js | Eliminar imagen del proyecto |
| POST | `/api/proyectos/:id/versiones` | sprint3.test.js | Crear nueva versión del proyecto |
| GET | `/api/proyectos/versiones/:proyectoId` | sprint3.test.js | Ver historial de versiones (usuario) |
| GET | `/api/admin/proyectos/versiones/:proyectoId` | sprint3.test.js | Ver historial de versiones (admin) |

### `sprint3.test.js`

**`PUT /api/auth/password`** — cambiar contraseña
- Contraseña actual correcta + nueva válida → `200`.
- Contraseña actual incorrecta → `400`.
- Nueva contraseña y confirmación no coinciden → `400`.
- Sin token → `401`.

**`GET /api/proyectos/:id/colaboradores`** — listar colaboradores
- `200` con la lista (puede estar vacía).
- Sin token → `401`.

**`POST /api/proyectos/:id/colaboradores`** — agregar colaborador
- Solo un **docente** puede agregar colaboradores (`200`).
- Estudiante intentándolo → `403`.
- Sin token → `401`.

**`DELETE /api/proyectos/:id/colaboradores/:colabId`** — eliminar colaborador
- Estudiante (no docente) intentándolo → `403`.
- Sin token → `401`.

**`PUT /api/proyectos/:id/colaborador`** — editar como colaborador
- Si quien edita no es colaborador ni autor → `403`.
- Sin token → `401`.

**`GET /api/proyectos/donde-colaboro`** — proyectos donde colaboro
- `200` con los proyectos donde el docente figura como colaborador.
- Sin token → `401`.

**`GET /api/proyectos/mis-proyectos-con-colaboradores`**
- `200` con los proyectos del autor que tienen al menos un colaborador.
- Sin token → `401`.

**`PUT /api/proyectos/:id/documento`** — subir PDF
- El autor sube un PDF: `200` si el almacenamiento (GridFS) está disponible, `500` si no está configurado, o `403` si el proyecto no está en estado editable.
- Sin archivo adjunto → `400` (o `403`/`500` según el estado del proyecto).
- Otro estudiante intentando subir el documento → `403`.
- Sin token → `401`.

**`GET /api/proyectos/:id/documento`** — descargar PDF
- `200` si hay documento y hay acceso, `404` si no hay documento, `403` si el proyecto no es público y no se tiene permiso.

**`DELETE /api/proyectos/:id/documento`** — eliminar PDF
- Otro estudiante intentando eliminar → `403`.
- Sin token → `401`.
- El autor: `200` si lo eliminó, `404` si no había documento, `403` si el proyecto no es editable.

**`DELETE /api/proyectos/:id/imagenes`** — eliminar imagen
- Otro estudiante intentando eliminar → `400`/`403`/`404` según corresponda.
- El autor: `200` si la eliminó, o `400`/`403`/`404` si no había imagen o el proyecto no es editable.
- Sin token → `401`.

**`POST /api/proyectos/:id/versiones`** — crear nueva versión
- El autor, con el proyecto **aprobado**, crea una nueva versión → `201` (incluye el número de versión).
- Otro estudiante intentando crear versión → `403`.
- Sin token → `401`.

**`GET /api/proyectos/versiones/:proyectoId`** — historial (usuario)
- `200` con un array con todas las versiones del proyecto.
- Sin token → `401`.

**`GET /api/admin/proyectos/versiones/:proyectoId`** — historial (admin)
- El admin ve `200` con el historial completo de versiones.
- Estudiante llamando → `403`.
- Sin token → `401`.

---

## Sprint 4 — Recuperación de contraseña y donaciones

```bash
npx cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/v2/sprint4
```

**Qué se prueba en general:** el flujo completo de "olvidé mi contraseña" (solicitar correo de recuperación, validar el enlace/token y establecer la nueva contraseña), y el proceso de donaciones con pasarela de pago (Stripe).

### Endpoints probados

| Método | Endpoint | Archivo | Descripción |
|---|---|---|---|
| POST | `/api/auth/recuperarpassword` | sprint4.test.js | Solicitar correo de recuperación de contraseña |
| GET | `/api/auth/recuperarpassword/:token` | sprint4.test.js | Validar enlace de recuperación |
| POST | `/api/auth/nuevopassword/:token` | sprint4.test.js | Establecer nueva contraseña con el token |
| POST | `/api/donaciones` | sprint4.test.js | Procesar donación con Stripe |

### `sprint4.test.js`

> El envío de correos y Stripe están mockeados: no se envían correos reales ni se hacen cobros reales.

**`POST /api/auth/recuperarpassword`** — solicitar recuperación
- Correo existe, cuenta activa y confirmada → `200`.
- Correo no registrado → `404`.
- Sin campo `email` → `400`.
- Cuenta inactiva → `403`.
- Correo no confirmado → `403`.

**`GET /api/auth/recuperarpassword/:token`** — validar enlace
- Token válido y vigente → `200`.
- Token inválido → `404`.
- Token vencido → `400`.

**`POST /api/auth/nuevopassword/:token`** — establecer nueva contraseña
- Token válido + datos correctos → `200` (cambia la contraseña).
- Con la nueva contraseña, el usuario puede iniciar sesión normalmente.
- Confirmación de contraseña no coincide → `400`.
- Token inválido → `404`.
- Token ya usado una vez → un segundo intento responde `404` (el enlace ya no es válido).

**`POST /api/donaciones`** — donar a la plataforma
- Pago válido, Stripe responde `succeeded` → `200` (registra la donación).
- Sin `paymentMethodId` → `400`.
- Sin `monto` → `400`.
- Monto menor a $2 → `400`.
- Monto mayor a $1000 → `400`.
- Donación anónima (sin `nombre`) → se registra como "Anónimo".
- Stripe simula un fallo de pago (no `succeeded`) → `400` (la donación no se registra como exitosa).

---

## Mocks de servicios externos

Algunos archivos mockean dependencias para no depender de credenciales reales ni de servicios de terceros durante los tests:

| Servicio | Archivo de test | Cómo se mockea |
|---|---|---|
| Pusher (chat en tiempo real) | `sprint2/chat.test.js` | `jest.unstable_mockModule` sobre `src/services/pusherService.js` |
| Hugging Face (IA) | `sprint2/iaYLikes.test.js` | `jest.unstable_mockModule` sobre `node-fetch` |
| Stripe (donaciones) | `sprint4/sprint4.test.js` | `jest.unstable_mockModule` sobre `stripe` |
| Nodemailer (correos) | `sprint4/sprint4.test.js` | `jest.unstable_mockModule` sobre `src/helpers/sendMail.js` |

> **Nota técnica:** como el proyecto usa ESM puro (`"type": "module"`, `transform: {}` en Jest), `jest.mock()` clásico **no se hoistea** por encima de los `import` estáticos. Por eso estos archivos usan `jest.unstable_mockModule(...)` seguido de `import()` dinámico para `supertest`, los modelos, `app` y los helpers — así el mock queda registrado antes de que `src/server.js` (y sus controladores) se carguen.

En `sprint1/auth.test.js` y `sprint3/sprint3.test.js` **no** se mockea `nodemailer`: los correos se envían realmente a través de la cuenta configurada en `.env` (verás los logs `📧 Intentando enviar email...` / `✅ Email enviado exitosamente!` en la consola).

## Notas sobre reglas de negocio cubiertas

- **Edición / versionado de proyectos**: las reglas viven en `src/helpers/reglasProyecto.js`. Un proyecto enviado al admin (`enviarAlAdmin: true`) solo puede editarse si fue **rechazado**, y solo puede versionarse si está **aprobado**. Los tests de `sprint3` aprueban el proyecto vía admin antes de probar el versionado.
- **Likes**: `agregarLike` / `quitarLike` son **idempotentes** — repetir la acción no genera error ni duplicados, siempre responde `200`.
- **Eliminación de proyectos**: el autor solo puede eliminar (borrado físico de todas las versiones) si el proyecto **no** fue enviado al admin (`enviarAlAdmin: false`).
- **Recuperación de contraseña**: el flujo se prueba manipulando directamente el campo `token`/`tokenExpira` del usuario en BD, sin depender del correo real enviado. El campo de confirmación esperado por el validador es `confirmpassword` (no `confirmarPassword`).

## Troubleshooting

- **`ReferenceError: jest is not defined`**: falta `import { jest } from '@jest/globals';` al inicio del archivo (necesario en ESM sin Babel).
- **Timeouts conectando a MongoDB**: revisa que `MONGODB_URI` sea accesible desde tu red (si usas MongoDB Atlas, verifica el whitelist de IPs).
- **Tests de email muy lentos**: son llamadas reales a SMTP (Gmail). Si falla la conexión SMTP verás un error de Nodemailer en consola, pero no debería bloquear los tests que no dependen del resultado del correo.
- **`Multiple configurations found` al correr Jest**: asegúrate de tener la configuración de Jest **solo** en `package.json` (clave `"jest"`), y no además un `jest.config.js`.
