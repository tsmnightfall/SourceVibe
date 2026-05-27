import jwt from 'jsonwebtoken';

const secret = process.env.JWT_SECRET || 'SuperSecretKey123';

export const createToken = (payload: object) => {
  return jwt.sign(payload, secret, { expiresIn: '8h' });
};
