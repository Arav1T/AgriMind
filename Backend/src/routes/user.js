const express = require('express');
const User = require('../db/User/UserSchema');
const authService = require('../services/authService');

const router = express.Router();

router.post('/register', async (req, resp) => {
  try {
    const { username, name, email, password } = req.body;
    await authService.register({
      name: name || username,
      email,
      password,
      role: 'farmer',
    });
    return resp.json('Success');
  } catch (error) {
    if (error.statusCode === 409) return resp.json('Already registered');
    return resp.status(500).json('failed');
  }
});

router.post('/login', async (req, resp) => {
  try {
    const result = await authService.legacyLogin(req.body.email, req.body.password);
    return resp.json('Success');
  } catch {
    return resp.json('Wrong password');
  }
});

module.exports = router;
