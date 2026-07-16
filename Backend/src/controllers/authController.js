const authService = require('../services/authService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  return ApiResponse.success(res, 'Registration successful', result, {}, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  return ApiResponse.success(res, 'Login successful', result);
});

exports.adminLogin = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password, true);
  return ApiResponse.success(res, 'Admin login successful', result);
});

exports.adminRegister = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body, true);
  return ApiResponse.success(res, 'Admin account created', result, {}, 201);
});

exports.refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.body.refreshToken);
  return ApiResponse.success(res, 'Token refreshed', result);
});

exports.logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user.id, req.body.refreshToken, req.user.role);
  return ApiResponse.success(res, 'Logged out successfully');
});

exports.me = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.id, req.user.role);
  return ApiResponse.success(res, 'Profile retrieved', user);
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user.id, req.user.role, req.body);
  return ApiResponse.success(res, 'Profile updated', user);
});

exports.changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.user.role, req.body.currentPassword, req.body.newPassword);
  return ApiResponse.success(res, 'Password changed successfully');
});
