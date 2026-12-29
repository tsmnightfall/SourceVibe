declare const require: any;
declare const Buffer: any;
const crypto = require('crypto');
const util = require('util');
const scrypt = util.promisify(crypto.scrypt);

const hashPassword = async (password: string) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
};

const verifyPassword = async (password: string, storedHash: string) => {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derivedKey = await scrypt(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  if (keyBuffer.length !== derivedKey.length) return false;
  return crypto.timingSafeEqual(derivedKey, keyBuffer);
};

import { UserRepository } from '../repositories/user.repository';
import { createToken } from '../utils/jwt.util';
import { Role } from '../models';

export class AuthService {
  private repository = new UserRepository();

  async register(payload: any) {
    const existing = await this.repository.findByEmail(payload.email);
    if (existing) throw { status: 409, message: 'Email already exists' };
    const password = await hashPassword(payload.password);
    const role = await Role.findOne({ where: { name: payload.role || 'client' } });
    const user = await this.repository.create({ ...payload, password, roleId: role?.id || 2 });
    return { id: user.id, name: user.name, email: user.email };
  }

  async login(email: string, password: string) {
    const user = await this.repository.findByEmail(email);
    if (!user) throw { status: 401, message: 'Invalid credentials' };
    const valid = await verifyPassword(password, user.password);
    if (!valid) throw { status: 401, message: 'Invalid credentials' };
    const role = await Role.findByPk(user.roleId);
    const roleName = role?.name || 'client';
    return { token: createToken({ id: user.id, role: roleName, roleId: user.roleId }), user: { id: user.id, name: user.name, email: user.email, role: roleName, roleId: user.roleId } };
  }

  async changePassword(userId: number, oldPassword: string, newPassword: string) {
    const user = await this.repository.findById(userId);
    if (!user) throw { status: 404, message: 'User not found' };
    const valid = await verifyPassword(oldPassword, user.password);
    if (!valid) throw { status: 401, message: 'Invalid current password' };
    const hashed = await hashPassword(newPassword);
    await this.repository.update(userId, { password: hashed });
    return true;
  }

  async forgotPassword(email: string) {
    const user = await this.repository.findByEmail(email);
    if (!user) throw { status: 404, message: 'User not found' };
    const token = createToken({ id: user.id, type: 'reset' });
    return token;
  }

  async verifyResetToken(token: string) {
    try {
      const payload: any = (await import('jsonwebtoken')).verify(token, process.env.JWT_SECRET || 'SuperSecretKey123');
      if (!payload || payload.type !== 'reset') throw { status: 400, message: 'Invalid token' };
      return { valid: true, userId: payload.id };
    } catch (err) {
      throw { status: 400, message: 'Invalid or expired token' };
    }
  }

  async resetPassword(token: string, newPassword: string, email?: string) {
    try {
      const payload: any = (await import('jsonwebtoken')).verify(token, process.env.JWT_SECRET || 'SuperSecretKey123');
      if (!payload || payload.type !== 'reset') throw { status: 400, message: 'Invalid token' };
      const userId = payload.id;
      if (email) {
        const user = await this.repository.findById(userId);
        if (!user || user.email !== email) throw { status: 400, message: 'Email mismatch' };
      }
      const hashed = await hashPassword(newPassword);
      await this.repository.update(userId, { password: hashed });
      return true;
    } catch (err) {
      throw { status: 400, message: 'Invalid or expired token' };
    }
  }
}
