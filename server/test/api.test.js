// Route tests with the DB layer stubbed (no MongoDB needed).
// Covers validation, auth/role guards and the AI endpoints. Real persistence is
// covered by running `npm run seed` + the app against MongoDB.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { signToken } from '../src/middleware/index.js';
import { Place, User, SearchLog } from '../src/models/index.js';

const places = JSON.parse(fs.readFileSync(new URL('../data/places.json', import.meta.url), 'utf8')).map(({ reviews, ...p }) => p);
const fakeUser = (role) => ({ _id: `u-${role}`, name: 'T', email: `${role}@t.dev`, role, savedIds: [], prefs: { interests: ['Food'], budget: 1500 } });
const users = { 'u-user': fakeUser('user'), 'u-admin': fakeUser('admin') };
const tokenFor = (role) => signToken(users[`u-${role}`]);

let app;
before(() => {
  app = createApp();
  User.findById = async (id) => users[id] || null;
  User.exists = async () => null;
  Place.find = () => ({ select: () => ({ lean: async () => places }) });
  SearchLog.create = async () => ({});
});

test('health', async () => {
  const r = await request(app).get('/api/health');
  assert.equal(r.status, 200);
});

test('register validates input before touching the DB', async () => {
  const r = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: '123' });
  assert.equal(r.status, 400);
  assert.ok(r.body.details.length >= 2);
});

test('register cannot set role', async () => {
  // role is stripped by zod; only name/email/password reach the controller
  const r = await request(app).post('/api/auth/register').send({ name: 'Eve', email: 'e@e.com', password: 'short', role: 'admin' });
  assert.equal(r.status, 400);
});

test('protected routes require a token', async () => {
  for (const [m, path] of [['get', '/api/me'], ['get', '/api/me/saved'], ['post', '/api/me/trips'], ['get', '/api/admin/stats']]) {
    const r = await request(app)[m](path);
    assert.equal(r.status, 401, `${m} ${path}`);
  }
  const bad = await request(app).get('/api/me').set('Authorization', 'Bearer garbage');
  assert.equal(bad.status, 401);
});

test('admin routes reject normal users, place CRUD too', async () => {
  const auth = { Authorization: `Bearer ${tokenFor('user')}` };
  assert.equal((await request(app).get('/api/admin/stats').set(auth)).status, 403);
  assert.equal((await request(app).delete('/api/places/1').set(auth)).status, 403);
  assert.equal((await request(app).post('/api/places').set(auth).send({})).status, 403);
});

test('admin place creation validates body', async () => {
  const r = await request(app).post('/api/places').set({ Authorization: `Bearer ${tokenFor('admin')}` }).send({ name: 'x', category: 'Spaceport' });
  assert.equal(r.status, 400);
});

test('ai/search understands budget + category + tag', async () => {
  const r = await request(app).post('/api/ai/search').send({ q: 'quiet café under ₹500' });
  assert.equal(r.status, 200);
  assert.equal(r.body.intent.maxBudget, 500);
  assert.deepEqual(r.body.intent.categories, ['Café']);
  assert.ok(r.body.places.every((p) => p.category === 'Café'));
  assert.ok(r.body.interpreted.length >= 2);
});

test('ai/search rejects empty and oversized queries', async () => {
  assert.equal((await request(app).post('/api/ai/search').send({ q: '' })).status, 400);
  assert.equal((await request(app).post('/api/ai/search').send({ q: 'x'.repeat(301) })).status, 400);
});

test('ai/chat answers with places; emergency picks a 24x7 hospital', async () => {
  const r = await request(app).post('/api/ai/chat').send({ message: 'nearest hospital for an emergency' });
  assert.equal(r.status, 200);
  assert.equal(r.body.places[0].category, 'Hospital');
  assert.match(r.body.text, /112/);
});

test('ai/chat itinerary respects budget', async () => {
  const r = await request(app).post('/api/ai/chat').send({ message: 'plan one day in Hyderabad under ₹1500' });
  assert.equal(r.status, 200);
  assert.ok(r.body.itinerary.total <= 1500);
  assert.ok(r.body.itinerary.days[0].stops.length > 0);
});

test('trips/generate validates and returns slim places', async () => {
  assert.equal((await request(app).post('/api/trips/generate').send({ budget: 5 })).status, 400);
  const r = await request(app).post('/api/trips/generate').send({ budget: 2000, days: 2, people: 2, interests: ['Food'] });
  assert.equal(r.status, 200);
  assert.equal(r.body.plan.days.length, 2);
  const stop = r.body.plan.days[0].stops[0];
  assert.ok(stop.place.id && !stop.place.reviews && !stop.place.openingHours);
});

test('unknown route is a JSON 404', async () => {
  const r = await request(app).get('/api/nope');
  assert.equal(r.status, 404);
  assert.equal(r.body.error, 'Route not found');
});

test('place search rejects incomplete coordinates', async () => {
  for (const query of ['lat=0', 'lng=0']) {
    await request(app).get('/api/places?' + query).expect(400);
  }
});

test('distance sort and radius use exact km even when display values tie', async (t) => {
  const rows = [
    { id: 1, latitude: 0, longitude: 0.0093 },
    { id: 2, latitude: 0, longitude: 0.0089 },
    { id: 3, latitude: 0, longitude: null, distance: 2 },
  ];
  t.mock.method(Place, 'find', () => ({ select: () => ({ lean: async () => rows }) }));
  const url = '/api/places?lat=0&lng=0&sort=distance';
  const all = await request(app).get(url).expect(200);
  assert.deepEqual(all.body.places.map(p => [p.id, p.distance]), [[2, 1], [1, 1], [3, 2]]);
  const near = await request(app).get(url + '&maxDistance=1').expect(200);
  assert.deepEqual(near.body.places.map(p => p.id), [2]);
});
