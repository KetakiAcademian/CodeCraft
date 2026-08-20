import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../server.js';
import { Question } from '../models/Question.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  await Question.create([
    {
      title: 'Array Two Pointers Problem',
      slug: 'array-two-pointers',
      topic: 'Arrays',
      difficulty: 'easy',
      language: 'javascript',
      description: 'Find target using two pointers',
      starterCode: 'function solve() {}',
      solution: 'function solve() {}',
      status: 'published',
    },
    {
      title: 'String Anagram Checker',
      slug: 'string-anagram',
      topic: 'Strings',
      difficulty: 'medium',
      language: 'javascript',
      description: 'Check string anagrams',
      starterCode: 'function solve() {}',
      solution: 'function solve() {}',
      status: 'published',
    },
    {
      title: 'Binary Tree Traversal',
      slug: 'tree-traversal',
      topic: 'Trees',
      difficulty: 'hard',
      language: 'javascript',
      description: 'Traverse binary tree',
      starterCode: 'function solve() {}',
      solution: 'function solve() {}',
      status: 'published',
    },
  ]);
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Question Filtering API Endpoints', () => {
  it('should filter questions by topic', async () => {
    const res = await request(app).get('/api/questions?topic=Arrays');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.questions.length).toBe(1);
    expect(res.body.questions[0].topic).toBe('Arrays');
  });

  it('should filter questions by difficulty', async () => {
    const res = await request(app).get('/api/questions?difficulty=medium');
    expect(res.status).toBe(200);
    expect(res.body.questions.length).toBe(1);
    expect(res.body.questions[0].difficulty).toBe('medium');
  });

  it('should perform title search', async () => {
    const res = await request(app).get('/api/questions?search=Anagram');
    expect(res.status).toBe(200);
    expect(res.body.questions.length).toBe(1);
    expect(res.body.questions[0].title).toContain('Anagram');
  });

  it('should paginate questions correctly', async () => {
    const res = await request(app).get('/api/questions?limit=2&page=1');
    expect(res.status).toBe(200);
    expect(res.body.questions.length).toBe(2);
    expect(res.body.totalPages).toBe(2);
  });
});
