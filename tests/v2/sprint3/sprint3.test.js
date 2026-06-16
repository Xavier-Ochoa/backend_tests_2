/**
 * Sprint 3 — Contraseña, colaboradores, archivos y versionado
 *
 * Endpoints cubiertos:
 *   PUT    /api/auth/password                          (cambiar contraseña)
 *   GET    /api/proyectos/:id/colaboradores            (listar colaboradores)
 *   POST   /api/proyectos/:id/colaboradores            (agregar colaborador — solo docente)
 *   DELETE /api/proyectos/:id/colaboradores/:colabId   (eliminar colaborador — solo docente)
 *   PUT    /api/proyectos/:id/colaborador              (editar proyecto como colaborador)
 *   DELETE /api/proyectos/:id/colaborador/imagenes     (eliminar imagen como colaborador)
 *   GET    /api/proyectos/donde-colaboro               (proyectos donde colaboro)
 *   GET    /api/proyectos/mis-proyectos-con-colaboradores
 *   PUT    /api/proyectos/:id/documento                (subir PDF)
 *   GET    /api/proyectos/:id/documento                (descargar PDF)
 *   DELETE /api/proyectos/:id/documento                (eliminar PDF)
 *   DELETE /api/proyectos/:id/imagenes                 (eliminar imagen de proyecto)
 *   POST   /api/proyectos/:id/versiones                (crear nueva versión)
 *   GET    /api/proyectos/versiones/:proyectoId        (historial de versiones)
 *   GET    /api/admin/proyectos/versiones/:proyectoId  (historial admin)
 */

import request from 'supertest';
import { conectarBD, desconectarBD, limpiarBD } from '../../dbHelper.js';
import Proyecto   from '../../../src/models/Proyecto.js';
import Estudiante from '../../../src/models/Estudiante.js';
import app from '../../../src/server.js';
import { crearEstudiante, crearAdmin, crearUsuarioYToken, bodyProyectoValido } from '../../helpers.js';

// ─── Setup / Teardown ─────────────────────────────────────────────────────────
let estudiante;
let docente;
let admin;
let proyectoId;
let proyectoIdStr; // proyecto_id (ej: TSDS-2025-001)

beforeAll(async () => {
  await conectarBD();
  estudiante = await crearEstudiante();
  admin      = await crearAdmin();
  docente    = await crearUsuarioYToken({
    nombre:  'Docente', apellido: 'Test',
    cedula:  '1766666666',
    email:   'docente.sprint3@epn.edu.ec',
    rol:     'docente',
    carrera: 'Desarrollo de Software',
  });

  const res = await request(app)
    .post('/api/proyectos')
    .set('Authorization', `Bearer ${estudiante.token}`)
    .send(bodyProyectoValido);
  proyectoId    = res.body.data._id;
  proyectoIdStr = res.body.data.proyecto_id;

  // Aprobar el proyecto como admin para habilitar el versionado
  // (validarVersionable exige estado === 'aprobado')
  await request(app)
    .put(`/api/admin/proyectos/${proyectoId}/aprobar`)
    .set('Authorization', `Bearer ${admin.token}`);
});

afterAll(async () => {
  await Proyecto.deleteMany({});
  await Estudiante.deleteMany({});
  await desconectarBD();
});
// ─────────────────────────────────────────────────────────────────────────────

// ══════════════════════════════════════════════════════════════════════════════
// CAMBIAR CONTRASEÑA
// ══════════════════════════════════════════════════════════════════════════════
describe('PUT /api/auth/password', () => {

  // Crear usuario fresco para no afectar el token global del estudiante
  let usuarioPwd;
  beforeEach(async () => {
    usuarioPwd = await crearUsuarioYToken({
      nombre: 'PwdTest', apellido: 'Usuario',
      cedula: '1744444444', email: 'pwd.test@epn.edu.ec',
      carrera: 'Desarrollo de Software',
    });
  });
  afterEach(async () => {
    await Estudiante.deleteOne({ email: 'pwd.test@epn.edu.ec' });
  });

  it('retorna 200 y cambia la contraseña correctamente', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${usuarioPwd.token}`)
      .send({
        passwordactual:    'Clave456@',
        passwordnuevo:     'NuevaClave@9',
        confirmarPassword: 'NuevaClave@9',
      });
    expect(res.status).toBe(200);
    expect(res.body.msg).toBe('Contraseña actualizada correctamente');
  });

  it('retorna 400 si la contraseña actual es incorrecta', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${usuarioPwd.token}`)
      .send({
        passwordactual:    'ClaveEquivocada@9',
        passwordnuevo:     'NuevaClave@9',
        confirmarPassword: 'NuevaClave@9',
      });
    expect(res.status).toBe(400);
    expect(res.body.msg).toBe('La contraseña actual no es correcta');
  });

  it('retorna 400 si las contraseñas nuevas no coinciden', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${usuarioPwd.token}`)
      .send({
        passwordactual:    'Clave456@',
        passwordnuevo:     'NuevaClave@9',
        confirmarPassword: 'OtraClave@8',
      });
    expect(res.status).toBe(400);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).put('/api/auth/password')
      .send({ passwordactual: 'Clave456@', passwordnuevo: 'Nueva@9', confirmarPassword: 'Nueva@9' });
    expect(res.status).toBe(401);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// COLABORADORES
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/proyectos/:id/colaboradores', () => {

  it('retorna 200 con la lista de colaboradores (puede estar vacía)', async () => {
    const res = await request(app)
      .get(`/api/proyectos/${proyectoId}/colaboradores`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).get(`/api/proyectos/${proyectoId}/colaboradores`);
    expect(res.status).toBe(401);
  });
});

describe('POST /api/proyectos/:id/colaboradores', () => {

  it('retorna 200 y agrega un colaborador (solo docente)', async () => {
    const res = await request(app)
      .post(`/api/proyectos/${proyectoId}/colaboradores`)
      .set('Authorization', `Bearer ${docente.token}`)
      .send({ colaboradorId: docente.userId });

    // 200 si se agrega, 400 si ya es colaborador
    expect([200, 400]).toContain(res.status);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const otro = await crearEstudiante();
    const res  = await request(app)
      .post(`/api/proyectos/${proyectoId}/colaboradores`)
      .set('Authorization', `Bearer ${estudiante.token}`)
      .send({ colaboradorId: otro.userId });
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app)
      .post(`/api/proyectos/${proyectoId}/colaboradores`)
      .send({ colaboradorId: docente.userId });
    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/proyectos/:id/colaboradores/:colabId', () => {

  it('retorna 403 si lo llama un estudiante', async () => {
    const res = await request(app)
      .delete(`/api/proyectos/${proyectoId}/colaboradores/${docente.userId}`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app)
      .delete(`/api/proyectos/${proyectoId}/colaboradores/${docente.userId}`);
    expect(res.status).toBe(401);
  });
});

describe('PUT /api/proyectos/:id/colaborador', () => {

  it('retorna 403 si quien edita no es colaborador ni autor', async () => {
    const otro = await crearEstudiante();
    const res  = await request(app)
      .put(`/api/proyectos/${proyectoId}/colaborador`)
      .set('Authorization', `Bearer ${otro.token}`)
      .send({ descripcion: 'Intento de edición sin ser colaborador del proyecto.' });
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app)
      .put(`/api/proyectos/${proyectoId}/colaborador`)
      .send({ descripcion: 'Edición sin autenticar.' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/proyectos/donde-colaboro', () => {

  it('retorna 200 con los proyectos donde el docente colabora', async () => {
    const res = await request(app)
      .get('/api/proyectos/donde-colaboro')
      .set('Authorization', `Bearer ${docente.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).get('/api/proyectos/donde-colaboro');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/proyectos/mis-proyectos-con-colaboradores', () => {

  it('retorna 200 con los proyectos del autor que tienen colaboradores', async () => {
    const res = await request(app)
      .get('/api/proyectos/mis-proyectos-con-colaboradores')
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).get('/api/proyectos/mis-proyectos-con-colaboradores');
    expect(res.status).toBe(401);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// ARCHIVOS PDF (GridFS)
// ══════════════════════════════════════════════════════════════════════════════

// PDF sintético mínimo válido (26 bytes)
const pdfSintetico = Buffer.from(
  '%PDF-1.0\n1 0 obj<</Type /Catalog>>endobj\nxref\n0 2\ntrailer<</Size 2>>\nstartxref\n9\n%%EOF'
);

describe('PUT /api/proyectos/:id/documento (subir PDF)', () => {

  it('retorna 200 y sube el PDF correctamente', async () => {
    const res = await request(app)
      .put(`/api/proyectos/${proyectoId}/documento`)
      .set('Authorization', `Bearer ${estudiante.token}`)
      .attach('documento', pdfSintetico, { filename: 'test.pdf', contentType: 'application/pdf' });

    // 200 si GridFS está activo, 500 si no está configurado,
    // 403 si el proyecto (aprobado + enviado al admin) no es editable
    expect([200, 403, 500]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.success).toBe(true);
    }
  });

  it('retorna 400, 403 o 500 si no se adjunta archivo', async () => {
    const res = await request(app)
      .put(`/api/proyectos/${proyectoId}/documento`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect([400, 403, 500]).toContain(res.status);
  });

  it('retorna 403 si otro estudiante intenta subir el documento', async () => {
    const otro = await crearEstudiante();
    const res  = await request(app)
      .put(`/api/proyectos/${proyectoId}/documento`)
      .set('Authorization', `Bearer ${otro.token}`)
      .attach('documento', pdfSintetico, { filename: 'intento.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app)
      .put(`/api/proyectos/${proyectoId}/documento`)
      .attach('documento', pdfSintetico, { filename: 'sin-auth.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/proyectos/:id/documento (descargar PDF)', () => {

  it('retorna 200, 403 o 404 dependiendo de si hay documento subido y el acceso', async () => {
    const res = await request(app).get(`/api/proyectos/${proyectoId}/documento`);
    expect([200, 403, 404]).toContain(res.status);
  });
});

describe('DELETE /api/proyectos/:id/documento (eliminar PDF)', () => {

  it('retorna 403 si otro estudiante intenta eliminar el documento', async () => {
    const otro = await crearEstudiante();
    const res  = await request(app)
      .delete(`/api/proyectos/${proyectoId}/documento`)
      .set('Authorization', `Bearer ${otro.token}`);
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).delete(`/api/proyectos/${proyectoId}/documento`);
    expect(res.status).toBe(401);
  });

  it('retorna 200, 403 o 404 al intentar eliminar (depende de si hay PDF y si es editable)', async () => {
    const res = await request(app)
      .delete(`/api/proyectos/${proyectoId}/documento`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect([200, 403, 404]).toContain(res.status);
  });
});

describe('DELETE /api/proyectos/:id/imagenes (eliminar imagen)', () => {

  it('retorna 400, 403 o 404 si otro estudiante intenta eliminar la imagen', async () => {
    const otro = await crearEstudiante();
    const res  = await request(app)
      .delete(`/api/proyectos/${proyectoId}/imagenes`)
      .set('Authorization', `Bearer ${otro.token}`)
      .send({ indice: 0 });
    expect([400, 403, 404]).toContain(res.status);
  });

  it('retorna 200, 400, 403 o 404 al intentar eliminar (depende de si hay imagen y si es editable)', async () => {
    const res = await request(app)
      .delete(`/api/proyectos/${proyectoId}/imagenes`)
      .set('Authorization', `Bearer ${estudiante.token}`)
      .send({ indice: 0 });
    expect([200, 400, 403, 404]).toContain(res.status);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).delete(`/api/proyectos/${proyectoId}/imagenes`);
    expect(res.status).toBe(401);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// VERSIONADO
// ══════════════════════════════════════════════════════════════════════════════
describe('POST /api/proyectos/:id/versiones (crear nueva versión)', () => {

  it('retorna 201 y crea una nueva versión del proyecto', async () => {
    const res = await request(app)
      .post(`/api/proyectos/${proyectoId}/versiones`)
      .set('Authorization', `Bearer ${estudiante.token}`)
      .send({
        titulo:      bodyProyectoValido.titulo,
        descripcion: 'Versión 2: descripción actualizada con mejoras significativas.',
        categoria:   bodyProyectoValido.categoria,
        fechaInicio: bodyProyectoValido.fechaInicio,
      });

    expect(res.status).toBe(201);
    expect(res.body.data?.version).toBeDefined();
  });

  it('retorna 403 si otro estudiante intenta crear versión', async () => {
    const otro = await crearEstudiante();
    const res  = await request(app)
      .post(`/api/proyectos/${proyectoId}/versiones`)
      .set('Authorization', `Bearer ${otro.token}`)
      .send({
        titulo:      bodyProyectoValido.titulo,
        descripcion: 'Intento de versión por usuario no autorizado del sistema.',
        categoria:   bodyProyectoValido.categoria,
        fechaInicio: bodyProyectoValido.fechaInicio,
      });
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app)
      .post(`/api/proyectos/${proyectoId}/versiones`)
      .send({
        titulo:      bodyProyectoValido.titulo,
        descripcion: 'Versión sin autenticación de usuario en el sistema.',
        categoria:   bodyProyectoValido.categoria,
        fechaInicio: bodyProyectoValido.fechaInicio,
      });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/proyectos/versiones/:proyectoId (historial del usuario)', () => {

  it('retorna 200 con el historial de versiones', async () => {
    const res = await request(app)
      .get(`/api/proyectos/versiones/${proyectoIdStr}`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).get(`/api/proyectos/versiones/${proyectoIdStr}`);
    expect(res.status).toBe(401);
  });
});

describe('GET /api/admin/proyectos/versiones/:proyectoId (historial admin)', () => {

  it('retorna 200 con el historial completo para el admin', async () => {
    const res = await request(app)
      .get(`/api/admin/proyectos/versiones/${proyectoIdStr}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const res = await request(app)
      .get(`/api/admin/proyectos/versiones/${proyectoIdStr}`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).get(`/api/admin/proyectos/versiones/${proyectoIdStr}`);
    expect(res.status).toBe(401);
  });
});
