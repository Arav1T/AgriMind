const authService = require('../services/authService');
const User = require('../db/User/UserSchema');

exports.userLogin = async (req, resp) => {
  try {
    const result = await authService.legacyLogin(req.body.email, req.body.password);
    return resp.json(result);
  } catch (error) {
    if (error.statusCode === 401) return resp.json('login fail');
    return resp.status(500).json('failed');
  }
};

exports.userSignup = async (req, resp) => {
  try {
    const { name, email, password } = req.body;
    await authService.register({ name, email, password, role: 'farmer' });
    return resp.json('Account Created');
  } catch (error) {
    if (error.statusCode === 409) return resp.json('Already have an account');
    return resp.json('failed');
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -refreshTokens');
    res.status(200).json(users);
  } catch {
    res.sendStatus(500);
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshTokens');
    res.status(200).json(user);
  } catch {
    res.sendStatus(500);
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const update = { name, email };
    if (password) {
      const bcrypt = require('bcryptjs');
      update.password = await bcrypt.hash(password, 12);
    }
    const updatedUser = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).send('Internal Server Error');
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const result = await User.deleteOne({ _id: req.params.id });
    res.status(200).json(result);
  } catch {
    res.sendStatus(500);
  }
};
