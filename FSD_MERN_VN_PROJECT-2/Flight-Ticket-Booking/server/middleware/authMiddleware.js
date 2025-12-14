import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import { randomBytes } from 'crypto';

// Generate request ID for tracing
const generateRequestId = () => randomBytes(3).toString('hex');

// Main authentication middleware
export const protect = async (req, res, next) => {
  const rid = generateRequestId();
  
  try {
    console.log(`[AUTH:${rid}] ${req.method} ${req.originalUrl}`);

    const authHeader = req.headers.authorization || req.header('Authorization');
    if (!authHeader) {
      console.log(`[AUTH:${rid}] no token`);
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
    let decoded;
    
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      console.log(`[AUTH:${rid}] token verify failed: ${err.message}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
    }

    // Find user in database
    const user = await User.findById(decoded.id || decoded._id || decoded.sub)
      .select('-password');
    
    if (!user) {
      console.log(`[AUTH:${rid}] user not found`);
      return res.status(401).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Check if user is active/approved
    if (!user.isActive) {
      console.log(`[AUTH:${rid}] user inactive`);
      return res.status(403).json({ 
        success: false, 
        message: 'Account is deactivated' 
      });
    }

    // For new signups, check approval status
    if (user.approval === 'pending' && user.role !== 'admin') {
      console.log(`[AUTH:${rid}] user pending approval`);
      return res.status(403).json({ 
        success: false, 
        message: 'Account pending admin approval' 
      });
    }

    if (user.approval === 'rejected') {
      console.log(`[AUTH:${rid}] user rejected`);
      return res.status(403).json({ 
        success: false, 
        message: 'Account rejected by admin' 
      });
    }

    // Attach user to request
    req.user = user;
    console.log(`[AUTH:${rid}] ok user=${user.email}`);
    
    return next();
    
  } catch (err) {
    console.error(`[AUTH:${rid}] unexpected error`, err);
    return res.status(500).json({ 
      success: false, 
      message: 'Authentication error' 
    });
  }
};

// Admin-only middleware (must be used after protect)
export const admin = (req, res, next) => {
  const rid = generateRequestId();
  
  try {
    if (!req.user) {
      console.log(`[AUTH:${rid}] admin check - no user`);
      return res.status(401).json({ 
        success: false, 
        message: 'Not authenticated' 
      });
    }

    if (req.user.role !== 'admin') {
      console.log(`[AUTH:${rid}] admin check failed for ${req.user.email}`);
      return res.status(403).json({ 
        success: false, 
        message: 'Admin access required' 
      });
    }

    console.log(`[AUTH:${rid}] admin ok user=${req.user.email}`);
    return next();
    
  } catch (err) {
    console.error(`[AUTH:${rid}] admin check error`, err);
    return res.status(500).json({ 
      success: false, 
      message: 'Admin check error' 
    });
  }
};

// Optional: For backward compatibility with your existing authenticate
export const authenticate = (opts = {}) => {
  return async (req, res, next) => {
    const rid = generateRequestId();
    
    try {
      console.log(`[AUTH:${rid}] ${req.method} ${req.originalUrl}`);

      const authHeader = req.headers.authorization || req.header('Authorization');
      if (!authHeader) {
        console.log(`[AUTH:${rid}] no token`);
        return res.status(401).json({ 
          success: false, 
          message: 'No token provided' 
        });
      }

      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
      let decoded;
      
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
      } catch (err) {
        console.log(`[AUTH:${rid}] token verify failed: ${err.message}`);
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid token' 
        });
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
          return res.status(401).json({ 
            success: false, 
            message: 'User not found' 
          });
        }
        
        // Check approval status
        if (user.approval === 'pending' && user.role !== 'admin') {
          console.log(`[AUTH:${rid}] user pending approval`);
          req.user = user; // Still attach user, but note it's pending
        } else if (user.approval === 'rejected') {
          console.log(`[AUTH:${rid}] user rejected`);
          return res.status(403).json({ 
            success: false, 
            message: 'Account rejected by admin' 
          });
        } else {
          req.user = user;
        }
      }

      console.log(`[AUTH:${rid}] ok user=${req.user.email || req.user._id}`);
      return next();
      
    } catch (err) {
      console.error(`[AUTH:${rid}] unexpected error`, err);
      return res.status(500).json({ 
        success: false, 
        message: 'Auth error' 
      });
    }
  };
};