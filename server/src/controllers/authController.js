import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import {
  createSessionToken,
  getCookieOptions,
  sessionCookieName,
} from '../middleware/auth.js';

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function register(req, res) {
  const { name, email, password } = req.validated.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  res.cookie(sessionCookieName, createSessionToken(user.id), getCookieOptions());
  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }

  res.cookie(sessionCookieName, createSessionToken(user.id), getCookieOptions());
  return res.json({ user: publicUser(user) });
}

export function logout(_req, res) {
  res.clearCookie(sessionCookieName, { ...getCookieOptions(), maxAge: undefined });
  res.status(204).end();
}

export function currentUser(req, res) {
  res.json({ user: publicUser(req.user) });
}
