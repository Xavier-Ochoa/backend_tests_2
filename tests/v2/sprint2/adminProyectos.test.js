/**
 * Sprint 2 — Control administrativo de proyectos
 *
 * Endpoints cubiertos:
 *   PUT  /api/admin/proyectos/:id/aprobar
 *   PUT  /api/admin/proyectos/:id/rechazar
 *   PUT  /api/admin/proyectos/:id/desactivar
 *   PUT  /api/admin/proyectos/:id/reactivar
 *   PUT  /api/proyectos/:id/publicar
 *   GET  /api/admin/proyectos
 *   GET  /api/admin/proyectos/buscar
 *   GET  /api/admin/proyectos/:id
 *   PUT  /api/admin/proyectos/:id
 */

import request from 'supertest';
import { conectarBD, desconectarBD, limpiarBD } from '../../dbHelper.js';
import Proyecto   from '../../../src/models/Proyecto.js';
import Estudiante from '../../../src/models/Estudiante.js';
import app from '../../../src/server.js';
import { crearEstudiante, crearAdmin, bodyProyectoValido } from '../../helpers.js';

// ─── Setup / Teardown ─────────────────────────────────────────────────────────
let estudiante;
let admin;

beforeAll(async () => {
  await conectarBD();
  estudiante = await crearEstudiante();
  admin      = await crearAdmin();
});

afterAll(async () => {
  await Proyecto.deleteMany({});
  await Estudiante.deleteMany({});
  await desconectarBD();
});

afterEach(async () => {
  await Proyecto.deleteMany({});
});

// ─── helper ───────────────────────────────────────────────────────────────────
const crearProyecto = async (override = {}) => {
  const res = await request(app)
    .post('/api/proyectos')
    .set('Authorization', `Bearer ${estudiante.token}`)
    .send({ ...bodyProyectoValido, ...override });
  return res.body.data?._id;
};
// ─────────────────────────────────────────────────────────────────────────────

// ══════════════════════════════════════════════════════════════════════════════
// APROBAR PROYECTO
// ══════════════════════════════════════════════════════════════════════════════
describe('PUT /api/admin/proyectos/:id/aprobar', () => {

  it('retorna 200 y cambia el estado a aprobado', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/aprobar`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    const p = await Proyecto.findById(id);
    expect(p.estado).toBe('aprobado');
  });

  it('retorna 400 si el proyecto ya está aprobado', async () => {
    const id = await crearProyecto();
    await request(app).put(`/api/admin/proyectos/${id}/aprobar`).set('Authorization', `Bearer ${admin.token}`);
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/aprobar`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(400);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/aprobar`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const id  = await crearProyecto();
    const res = await request(app).put(`/api/admin/proyectos/${id}/aprobar`);
    expect(res.status).toBe(401);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// RECHAZAR PROYECTO
// ══════════════════════════════════════════════════════════════════════════════
describe('PUT /api/admin/proyectos/:id/rechazar', () => {

  it('retorna 200 y cambia el estado a rechazado', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/rechazar`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ motivo: 'El proyecto no cumple con los requisitos mínimos.' });

    expect(res.status).toBe(200);
    const p = await Proyecto.findById(id);
    expect(p.estado).toBe('rechazado');
  });

  it('retorna 400 si el proyecto ya está rechazado', async () => {
    const id = await crearProyecto();
    await request(app).put(`/api/admin/proyectos/${id}/rechazar`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ motivo: 'Primer rechazo.' });
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/rechazar`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ motivo: 'Segundo intento de rechazo.' });
    expect(res.status).toBe(400);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/rechazar`)
      .set('Authorization', `Bearer ${estudiante.token}`)
      .send({ motivo: 'Intento no autorizado.' });
    expect(res.status).toBe(403);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// DESACTIVAR PROYECTO
// ══════════════════════════════════════════════════════════════════════════════
describe('PUT /api/admin/proyectos/:id/desactivar', () => {

  it('retorna 200 y desactiva el proyecto', async () => {
    const id = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/desactivar`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/desactivar`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const id  = await crearProyecto();
    const res = await request(app).put(`/api/admin/proyectos/${id}/desactivar`);
    expect(res.status).toBe(401);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// REACTIVAR PROYECTO
// ══════════════════════════════════════════════════════════════════════════════
describe('PUT /api/admin/proyectos/:id/reactivar', () => {

  it('retorna 200 y reactiva un proyecto desactivado', async () => {
    const id = await crearProyecto();
    await request(app).put(`/api/admin/proyectos/${id}/desactivar`)
      .set('Authorization', `Bearer ${admin.token}`);

    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/reactivar`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}/reactivar`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(403);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// PUBLICAR PROYECTO (autor — solo si aprobado)
// ══════════════════════════════════════════════════════════════════════════════
describe('PUT /api/proyectos/:id/publicar', () => {

  it('retorna 200 y publica el proyecto aprobado', async () => {
    const id = await crearProyecto();
    await request(app).put(`/api/admin/proyectos/${id}/aprobar`)
      .set('Authorization', `Bearer ${admin.token}`);

    const res = await request(app)
      .put(`/api/proyectos/${id}/publicar`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(200);

    const p = await Proyecto.findById(id);
    expect(p.publico).toBe(true);
  });

  it('retorna 400 al intentar publicar un proyecto pendiente', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/proyectos/${id}/publicar`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(400);
  });

  it('retorna 400 al intentar publicar un proyecto ya publicado', async () => {
    const id = await crearProyecto();
    await request(app).put(`/api/admin/proyectos/${id}/aprobar`)
      .set('Authorization', `Bearer ${admin.token}`);
    await request(app).put(`/api/proyectos/${id}/publicar`)
      .set('Authorization', `Bearer ${estudiante.token}`);

    const res = await request(app)
      .put(`/api/proyectos/${id}/publicar`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(400);
  });

  it('retorna 403 si otro estudiante intenta publicar', async () => {
    const id   = await crearProyecto();
    await request(app).put(`/api/admin/proyectos/${id}/aprobar`)
      .set('Authorization', `Bearer ${admin.token}`);
    const otro = await crearEstudiante();
    const res  = await request(app)
      .put(`/api/proyectos/${id}/publicar`)
      .set('Authorization', `Bearer ${otro.token}`);
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const id  = await crearProyecto();
    const res = await request(app).put(`/api/proyectos/${id}/publicar`);
    expect(res.status).toBe(401);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN LISTAR TODOS LOS PROYECTOS
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/admin/proyectos', () => {

  it('retorna 200 con todos los proyectos (cualquier estado)', async () => {
    await crearProyecto();
    await crearProyecto({ titulo: 'Segundo proyecto para listado admin' });

    const res = await request(app)
      .get('/api/admin/proyectos')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(2);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const res = await request(app)
      .get('/api/admin/proyectos')
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const res = await request(app).get('/api/admin/proyectos');
    expect(res.status).toBe(401);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN BUSCAR PROYECTOS
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/admin/proyectos/buscar', () => {

  it('retorna 200 con resultados que coinciden con el query', async () => {
    await crearProyecto({ titulo: 'Sistema de inventario especializado' });

    const res = await request(app)
      .get('/api/admin/proyectos/buscar?q=inventario')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('retorna 200 con array vacío si no hay coincidencias', async () => {
    const res = await request(app)
      .get('/api/admin/proyectos/buscar?q=xyzterminologiainexistente')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(0);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const res = await request(app)
      .get('/api/admin/proyectos/buscar?q=test')
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(403);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN VER PROYECTO
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/admin/proyectos/:id', () => {

  it('retorna 200 con el detalle completo del proyecto', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .get(`/api/admin/proyectos/${id}`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data._id.toString()).toBe(id);
  });

  it('retorna 404 con un ID inexistente', async () => {
    const res = await request(app)
      .get('/api/admin/proyectos/64a000000000000000000000')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(404);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .get(`/api/admin/proyectos/${id}`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(403);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN EDITAR PROYECTO
// ══════════════════════════════════════════════════════════════════════════════
describe('PUT /api/admin/proyectos/:id', () => {

  it('retorna 200 y actualiza el proyecto', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ titulo: 'Título editado por el administrador del sistema' });

    expect(res.status).toBe(200);
  });

  it('retorna 403 si lo llama un estudiante', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}`)
      .set('Authorization', `Bearer ${estudiante.token}`)
      .send({ titulo: 'Intento de edición no autorizado por estudiante' });
    expect(res.status).toBe(403);
  });

  it('retorna 401 sin token', async () => {
    const id  = await crearProyecto();
    const res = await request(app)
      .put(`/api/admin/proyectos/${id}`)
      .send({ titulo: 'Sin token de autenticación para editar' });
    expect(res.status).toBe(401);
  });
});
