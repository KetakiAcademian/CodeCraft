import { describe, it, expect, vi } from 'vitest';
import { requireAdmin } from '../../middleware/adminMiddleware.js';

describe('Admin Middleware Unit Tests', () => {
  it('should call next() if req.user has admin role', () => {
    const req = { user: { role: 'admin' } };
    const res = {};
    const next = vi.fn();

    requireAdmin(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('should return 403 Forbidden if req.user is regular user', () => {
    const req = { user: { role: 'user' } };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    requireAdmin(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: expect.stringContaining('Access denied'),
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 403 Forbidden if req.user is undefined', () => {
    const req = {};
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    requireAdmin(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
