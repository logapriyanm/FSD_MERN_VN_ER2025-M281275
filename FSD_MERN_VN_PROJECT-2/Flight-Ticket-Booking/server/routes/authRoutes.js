// routes/authRoutes.js
import express from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";

const router = express.Router();

const createToken = (user) => jwt.sign({ 
  id: user._id, 
  role: user.role,
  name: user.name,
  email: user.email
}, process.env.JWT_SECRET, { expiresIn: "7d" });

// Google OAuth
router.get("/google", passport.authenticate("google", { 
  scope: ["profile", "email"] 
}));

router.get(
  "/google/callback",
  (req, res, next) => {
    passport.authenticate("google", { session: false }, (err, user, info) => {
      if (err) {
        console.error("Google OAuth error:", err);
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
      }
      if (!user) {
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=authentication_failed`);
      }
      
      // Successful authentication
      req.user = user;
      next();
    })(req, res, next);
  },
  (req, res) => {
    try {
      const token = createToken(req.user);
      const redirectUrl = `${process.env.FRONTEND_URL}/oauth-redirect?token=${token}&success=true`;
      return res.redirect(redirectUrl);
    } catch (error) {
      console.error("Token creation error:", error);
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=token_error`);
    }
  }
);

// Add auth check endpoint
router.get("/check", async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    res.json({ 
      success: true, 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Auth check error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired' });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;