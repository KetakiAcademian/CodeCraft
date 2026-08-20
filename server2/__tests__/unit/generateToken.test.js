import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';
import { generateToken } from '../../controllers/authController.js';

describe('generateToken Unit Tests', () => {
  it('should generate a valid JWT token string', () => {
    const userId = '60d5ec49f1b2c81234567890';
    const token = generateToken(userId);

    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.').length).toBe(3);
  });

  it('should decode to contain user id', () => {
    const userId = '60d5ec49f1b2c81234567890';
    const token = generateToken(userId);
    const decoded = jwt.decode(token);

    expect(decoded.id).toBe(userId);
  });
});
