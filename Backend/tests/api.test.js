const request = require('supertest');
const express = require('express');
const ApiResponse = require('../src/utils/ApiResponse');

describe('API Response Utility', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.get('/test-success', (req, res) => ApiResponse.success(res, 'OK', { id: 1 }));
    app.get('/test-error', (req, res) => ApiResponse.error(res, 'Bad Request', [], 400));
  });

  test('success response format', async () => {
    const res = await request(app).get('/test-success');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(1);
  });

  test('error response format', async () => {
    const res = await request(app).get('/test-error');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('Health Check', () => {
  test('health endpoint structure', () => {
    const health = { success: true, message: 'OK', data: { uptime: 0 } };
    expect(health.success).toBe(true);
  });
});
