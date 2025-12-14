import UserModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import validator from "validator";
import jwt from "jsonwebtoken";

const createToken = (user) => jwt.sign({ 
  id: user._id, 
  role: user.role,
  name: user.name,
  email: user.email
}, process.env.JWT_SECRET, { expiresIn: "7d" });

const signUp = async (req, res) => {
  try {
    const { name, email, password, userType, adminSecret } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "Enter a valid email" });
    }

    if (!validator.isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters with uppercase, lowercase, number and symbol",
      });
    }

    const exists = await UserModel.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: "User already exists with this email" });
    }

    // Role handling - frontend sends userType, we map to role
    let userRole = "user";
    if (userType === "admin") {
      if (!adminSecret || adminSecret !== process.env.ADMIN_SIGNUP_SECRET) {
        return res.status(403).json({ success: false, message: "Invalid admin secret" });
      }
      userRole = "admin";
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new UserModel({
      name,
      email,
      password: hashedPassword,
      role: userRole,
    });

    const user = await newUser.save();
    const token = createToken(user);

    return res.status(201).json({ 
      success: true, 
      token, 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      message: "Account created successfully" 
    });
  } catch (error) {
    console.error("signUp error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password, userType } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // Check if user has password (not OAuth user)
    if (!user.password) {
      return res.status(401).json({ 
        success: false, 
        message: "This account uses Google login. Please use Google to sign in." 
      });
    }

    // Optional: Check user type if needed
    if (userType && user.role !== userType) {
      return res.status(401).json({ 
        success: false, 
        message: `No ${userType} account found with this email` 
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = createToken(user);

    return res.status(200).json({ 
      success: true, 
      token, 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      message: "Login successful" 
    });
  } catch (error) {
    console.error("login error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export { signUp, login };