import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import { randomBytes } from 'crypto';

export const authenticate = (opts = {}) => {
  return async (req, res, next) => {
    // small request id for tracing repeated calls
    const rid = randomBytes(3).toString('hex'); // 6 hex chars
    try {
      // compact one-line log per request (traceable by rid)
      console.log(`[AUTH:${rid}] ${req.method} ${req.originalUrl}`);

      const authHeader = req.headers.authorization || req.header('Authorization');
      if (!authHeader) {
        console.log(`[AUTH:${rid}] no token`);
        return res.status(401).json({ success: false, message: 'No token provided' });
      }

      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
      } catch (err) {
        console.log(`[AUTH:${rid}] token verify failed: ${err.message}`);
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }

      req.user = {
        _id: decoded.id || decoded._id || decoded.sub,
        role: decoded.role,
        email: decoded.email,
        name: decoded.name
      };

      if (opts.fetchFromDb) {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) {
          console.log(`[AUTH:${rid}] user not found`);
          return res.status(401).json({ success: false, message: 'User not found' });
        }
        req.user = user;
      }

      // success log - minimal
      console.log(`[AUTH:${rid}] ok user=${req.user.email || req.user._id}`);
      return next();
    } catch (err) {
      console.error(`[AUTH:${rid}] unexpected error`, err);
      return res.status(500).json({ success: false, message: 'Auth error' });
    }
  };
};
