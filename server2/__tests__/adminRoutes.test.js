import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../server.js';
import { User } from '../models/User.js';
import { generateToken } from '../controllers/authController.js';

let mongoServer;
let adminToken;
let userToken;
let adminUser;
let regularUser;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  adminUser = await User.create({
    name: 'Admin Test',
    email: 'admin@test.com',
    passwordHash: 'hash',
    role: 'admin',
  });

  regularUser = await User.create({
    name: 'User Test',
    email: 'user@test.com',
    passwordHash: 'hash',
    role: 'user',
  });

  adminToken = generateToken(adminUser._id);
  userToken = generateToken(regularUser._id);
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Admin Authorization & Endpoints', () => {
  it('should return 401 Unauthorized when no token is provided for admin route', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(401);
  });

  it('should return 403 Forbidden when regular user calls admin route', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Access denied');
  });

  it('should return 200 OK and dashboard stats when admin calls admin route', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.stats).toBeDefined();
    expect(res.body.stats.totalUsers).toBeGreaterThanOrEqual(2);
  });

  it('should allow admin to list all users', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.users.length).toBeGreaterThanOrEqual(2);
  });

  it('should allow admin to create, update and delete a question', async () => {
    const createRes = await request(app)
      .post('/api/admin/questions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Admin Created Test Problem',
        topic: 'Arrays',
        difficulty: 'easy',
        description: 'Problem created via admin endpoint',
        starterCode: 'function test() {}',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    const qId = createRes.body.question._id;

    const updateRes = await request(app)
      .put(`/api/admin/questions/${qId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ difficulty: 'medium' });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.question.difficulty).toBe('medium');

    const deleteRes = await request(app)
      .delete(`/api/admin/questions/${qId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);
  });
});
