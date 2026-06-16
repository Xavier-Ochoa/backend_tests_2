/**
 * Sprint 1 — Endpoints públicos (landing)
 *
 * Endpoints cubiertos:
 *   GET  /api/proyectos                    (listar proyectos públicos)
 *   GET  /api/proyectos/destacados         (proyectos destacados)
 *   GET  /api/proyectos/categoria/:tipo    (por categoría)
 *   GET  /api/proyectos/estudiante/:id     (por estudiante)
 *   GET  /api/proyectos/:id               (detalle de proyecto)
 */

import request from 'supertest';
import { conectarBD, desconectarBD, limpiarBD } from '../../dbHelper.js';
import Proyecto from '../../../src/models/Proyecto.js';
import Estudiante from '../../../src/models/Estudiante.js';
import app from '../../../src/server.js';
import { crearEstudiante, crearAdmin, bodyProyectoValido } from '../../helpers.js';

// ─── Setup ────────────────────────────────────────────────────────────────────
let estudiante;
let admin;
let proyectoPublicoId;   // aprobado + publicado
let proyectoPendienteId; // solo pendiente

beforeAll(async () => {
  await conectarBD();
  estudiante = await crearEstudiante();
  admin      = await crearAdmin();

  // Crear proyecto pendiente
  const resPend = await request(app)
    .post('/api/proyectos')
    .set('Authorization', `Bearer ${estudiante.token}`)
    .send(bodyProyectoValido);
  proyectoPendienteId = resPend.body.data._id;

  // Crear proyecto público: crear → aprobar → publicar
  const resCrear = await request(app)
    .post('/api/proyectos')
    .set('Authorization', `Bearer ${estudiante.token}`)
    .send({ ...bodyProyectoValido, titulo: 'Proyecto publicado para landing test' });
  const id = resCrear.body.data._id;

  await request(app)
    .put(`/api/admin/proyectos/${id}/aprobar`)
    .set('Authorization', `Bearer ${admin.token}`);

  await request(app)
    .put(`/api/proyectos/${id}/publicar`)
    .set('Authorization', `Bearer ${estudiante.token}`);

  proyectoPublicoId = id;
});

afterAll(async () => {
  await Proyecto.deleteMany({});
  await Estudiante.deleteMany({});
  await desconectarBD();
});
// ─────────────────────────────────────────────────────────────────────────────

// ══════════════════════════════════════════════════════════════════════════════
// LISTAR PROYECTOS PÚBLICOS
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/proyectos', () => {

  it('retorna 200 sin necesitar token', async () => {
    const res = await request(app).get('/api/proyectos');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('incluye el proyecto publicado en la lista', async () => {
    const res = await request(app).get('/api/proyectos');
    const ids = res.body.data.map(p => p._id.toString());
    expect(ids).toContain(proyectoPublicoId);
  });

  it('NO incluye proyectos pendientes o no publicados', async () => {
    const res = await request(app).get('/api/proyectos');
    const ids = res.body.data.map(p => p._id.toString());
    expect(ids).not.toContain(proyectoPendienteId);
  });

  it('la respuesta no expone el password del autor', async () => {
    const res = await request(app).get('/api/proyectos');
    res.body.data.forEach(p => {
      expect(p.autor?.password).toBeUndefined();
    });
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// PROYECTOS DESTACADOS
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/proyectos/destacados', () => {

  it('retorna 200 sin token', async () => {
    const res = await request(app).get('/api/proyectos/destacados');
    expect(res.status).toBe(200);
  });

  it('retorna un array (puede estar vacío si no hay proyectos con muchas vistas)', async () => {
    const res = await request(app).get('/api/proyectos/destacados');
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// PROYECTOS POR CATEGORÍA
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/proyectos/categoria/:tipo', () => {

  it('retorna 200 para categoría "academico"', async () => {
    const res = await request(app).get('/api/proyectos/categoria/academico');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('retorna 200 para categoría "extracurricular"', async () => {
    const res = await request(app).get('/api/proyectos/categoria/extracurricular');
    expect(res.status).toBe(200);
  });

  it('los proyectos retornados son solo de la categoría solicitada', async () => {
    const res = await request(app).get('/api/proyectos/categoria/academico');
    res.body.data.forEach(p => expect(p.categoria).toBe('academico'));
  });

  it('retorna array vacío para categoría válida sin proyectos', async () => {
    const res = await request(app).get('/api/proyectos/categoria/extracurricular');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// PROYECTOS POR ESTUDIANTE
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/proyectos/estudiante/:id', () => {

  it('retorna 200 con los proyectos públicos del estudiante', async () => {
    const res = await request(app)
      .get(`/api/proyectos/estudiante/${estudiante.userId}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('los proyectos retornados pertenecen al estudiante solicitado', async () => {
    const res = await request(app)
      .get(`/api/proyectos/estudiante/${estudiante.userId}`);
    res.body.data.forEach(p => {
      const autorId = p.autor?._id?.toString() || p.autor?.toString();
      expect(autorId).toBe(estudiante.userId);
    });
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// DETALLE DE PROYECTO
// ══════════════════════════════════════════════════════════════════════════════
describe('GET /api/proyectos/:id', () => {

  it('retorna 200 con el detalle del proyecto publicado sin token', async () => {
    const res = await request(app).get(`/api/proyectos/${proyectoPublicoId}`);
    expect(res.status).toBe(200);
    expect(res.body.data._id.toString()).toBe(proyectoPublicoId);
  });

  it('retorna 200 con el detalle del proyecto usando token del autor', async () => {
    const res = await request(app)
      .get(`/api/proyectos/${proyectoPendienteId}`)
      .set('Authorization', `Bearer ${estudiante.token}`);
    expect(res.status).toBe(200);
  });

  it('retorna 404 con un ID inexistente', async () => {
    const res = await request(app).get('/api/proyectos/64a000000000000000000000');
    expect(res.status).toBe(404);
  });

  it('no expone el password del autor en el detalle', async () => {
    const res = await request(app).get(`/api/proyectos/${proyectoPublicoId}`);
    expect(res.body.data?.autor?.password).toBeUndefined();
  });
});
