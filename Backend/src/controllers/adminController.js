const authService = require('../services/authService');

exports.adminLogin = async (req, resp) => {
  try {
    const result = await authService.legacyLogin(req.body.email, req.body.password, true);
    return resp.json(result);
  } catch (error) {
    if (error.statusCode === 401) return resp.json('Wrong password');
    return resp.status(500).json('failed');
  }
};

exports.adminSignup = async (req, resp) => {
  try {
    const { name, email, password } = req.body;
    await authService.register({ name, email, password }, true);
    return resp.json('Account Created');
  } catch (error) {
    if (error.statusCode === 409) return resp.json('Already have an account');
    return resp.status(500).json('failed');
  }
};
