const bcrypt = require('bcryptjs');
const User = require('../db/User/UserSchema');
const Admin = require('../db/Admin/AdminSchema');
const AppError = require('../utils/AppError');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../middlewares/auth');

const SALT_ROUNDS = 12;

const hashPassword = async (password) => bcrypt.hash(password, SALT_ROUNDS);
const comparePassword = async (password, hash) => {
  if (hash.startsWith('$2')) {
    return bcrypt.compare(password, hash);
  }
  return password === hash;
};

const buildTokens = (user, role) => {
  const payload = { id: user._id.toString(), email: user.email, role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
};

const sanitizeUser = (user, role) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role,
  location: user.location,
  preferences: user.preferences,
});

class AuthService {
  async register({ name, email, password, phone, role = 'farmer' }, isAdmin = false) {
    const Model = isAdmin ? Admin : User;
    const existing = await Model.findOne({ email: email.toLowerCase() });
    if (existing) throw new AppError('Email already registered', 409);

    const hashed = await hashPassword(password);
    const userRole = isAdmin ? 'admin' : role;
    const user = await Model.create({
      name,
      email: email.toLowerCase(),
      password: hashed,
      phone,
      role: userRole,
    });

    const tokens = buildTokens(user, userRole);
    await Model.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: { token: tokens.refreshToken, expiresAt: new Date(Date.now() + 7 * 86400000) } },
    });

    return { user: sanitizeUser(user, userRole), ...tokens };
  }

  async login(email, password, isAdmin = false) {
    const Model = isAdmin ? Admin : User;
    const role = isAdmin ? 'admin' : null;
    const user = await Model.findOne({ email: email.toLowerCase() });
    if (!user) throw new AppError('Invalid credentials', 401);

    const valid = await comparePassword(password, user.password);
    if (!valid) throw new AppError('Invalid credentials', 401);

    if (!user.password.startsWith('$2')) {
      user.password = await hashPassword(password);
      await user.save();
    }

    const userRole = role || user.role || 'farmer';
    const tokens = buildTokens(user, userRole);
    await Model.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: { token: tokens.refreshToken, expiresAt: new Date(Date.now() + 7 * 86400000) } },
    });

    return { user: sanitizeUser(user, userRole), ...tokens };
  }

  async legacyLogin(email, password, isAdmin = false) {
    const result = await this.login(email, password, isAdmin);
    return {
      Status: 'Success',
      user: { ...result.user, role: isAdmin ? 'admin' : result.user.role },
      tokens: { accessToken: result.accessToken, refreshToken: result.refreshToken },
    };
  }

  async refresh(refreshToken) {
    const decoded = verifyRefreshToken(refreshToken);
    const Model = decoded.role === 'admin' ? Admin : User;
    const user = await Model.findById(decoded.id);
    if (!user) throw new AppError('User not found', 401);

    const stored = user.refreshTokens?.find((t) => t.token === refreshToken);
    if (!stored || stored.expiresAt < new Date()) {
      throw new AppError('Invalid refresh token', 401);
    }
    const tokens = buildTokens(user, decoded.role);

await Model.findByIdAndUpdate(
  user._id,
  {
    $pull: {
      refreshTokens: {
        token: refreshToken,
      },
    },
  }
);

await Model.findByIdAndUpdate(
  user._id,
  {
    $push: {
      refreshTokens: {
        token: tokens.refreshToken,
        expiresAt: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000
        ),
      },
    },
  }
);

return {
  user: sanitizeUser(user, decoded.role),
  ...tokens,
};

//     const tokens = buildTokens(user, decoded.role);
//     user.refreshTokens = user.refreshTokens.filter(
//   (t) => t.token !== refreshToken
// );

// user.refreshTokens.push({
//   token: tokens.refreshToken,
//   expiresAt: new Date(Date.now() + 7 * 86400000),
// });

// await user.save();
//     // await Model.findByIdAndUpdate(user._id, {
//     //   $pull: { refreshTokens: { token: refreshToken } },
//     //   $push: { refreshTokens: { token: tokens.refreshToken, expiresAt: new Date(Date.now() + 7 * 86400000) } },
//     // });

//     return { user: sanitizeUser(user, decoded.role), ...tokens };
  }

  async logout(userId, refreshToken, role) {
    const Model = role === 'admin' ? Admin : User;
    await Model.findByIdAndUpdate(userId, { $pull: { refreshTokens: { token: refreshToken } } });
  }

  async getProfile(userId, role) {
    const Model = role === 'admin' ? Admin : User;
    const user = await Model.findById(userId).select('-password -refreshTokens');
    if (!user) throw new AppError('User not found', 404);
    return sanitizeUser(user, role || user.role);
  }

  async updateProfile(userId, role, updates) {
    const Model = role === 'admin' ? Admin : User;
    const allowed = ['name', 'phone', 'location', 'preferences'];
    const data = {};
    allowed.forEach((key) => {
      if (updates[key] !== undefined) data[key] = updates[key];
    });
    const user = await Model.findByIdAndUpdate(userId, data, { new: true }).select('-password -refreshTokens');
    return sanitizeUser(user, role || user.role);
  }

  async changePassword(userId, role, currentPassword, newPassword) {
    const Model = role === 'admin' ? Admin : User;
    const user = await Model.findById(userId);
    if (!user) throw new AppError('User not found', 404);

    const valid = await comparePassword(currentPassword, user.password);
    if (!valid) throw new AppError('Current password is incorrect', 400);

    user.password = await hashPassword(newPassword);
    await user.save();
  }
}

module.exports = new AuthService();
