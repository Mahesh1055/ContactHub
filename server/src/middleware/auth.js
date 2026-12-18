import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const sessionCookieName = 'contacthub_session';

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function createSessionToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required.');
  }

  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies[sessionCookieName];
    if (!token) {
      return next(Object.assign(new Error('Authentication required.'), { status: 401 }));
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is required.');
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
      return next(Object.assign(new Error('Invalid session.'), { status: 401 }));
    }

    const user = await User.findById(payload.sub).select('_id name email');
    if (!user) {
      return next(Object.assign(new Error('Invalid session.'), { status: 401 }));
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(Object.assign(new Error('Session expired. Please sign in again.'), { status: 401 }));
    }
    return next(error);
  }
}
