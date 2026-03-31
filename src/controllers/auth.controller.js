import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';

const signAccessToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '15m' });

const signRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin) {
      // Timing-safe: still compare to prevent user enumeration
      await bcrypt.compare(password, '$2b$12$invalidhashfortimingprotection');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (admin.isLocked()) {
      return res.status(423).json({ error: 'Account locked. Try again later.' });
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
      await admin.incrementLoginAttempts();
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Reset attempts on success
    admin.loginAttempts = 0;
    admin.lockUntil = undefined;
    admin.lastLogin = new Date();

    const accessToken = signAccessToken(admin._id);
    const refreshToken = signRefreshToken(admin._id);

    // Store refresh token (hashed) on admin document
    const hashedRefresh = await bcrypt.hash(refreshToken, 10);
    admin.refreshTokens.push(hashedRefresh);
    // Keep max 5 sessions
    if (admin.refreshTokens.length > 5) {
      admin.refreshTokens = admin.refreshTokens.slice(-5);
    }
    await admin.save();

    // Refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/auth/refresh',
    });

    res.json({ accessToken });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const refresh = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ error: 'No refresh token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const admin = await Admin.findById(decoded.id);
    if (!admin) return res.status(401).json({ error: 'Invalid token' });

    // Verify token against stored hashes
    let tokenValid = false;
    for (const stored of admin.refreshTokens) {
      if (await bcrypt.compare(token, stored)) { tokenValid = true; break; }
    }
    if (!tokenValid) return res.status(401).json({ error: 'Token reuse detected' });

    const newAccessToken = signAccessToken(admin._id);
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
};

export const logout = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      const admin = await Admin.findById(decoded.id);
      if (admin) {
        // Remove this refresh token from stored list
        const remaining = [];
        for (const stored of admin.refreshTokens) {
          if (!(await bcrypt.compare(token, stored))) remaining.push(stored);
        }
        admin.refreshTokens = remaining;
        await admin.save();
      }
    } catch (_) {}
  }
  res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
  res.json({ message: 'Logged out' });
};
