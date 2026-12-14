const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const register = async (req, res, next) => {
  try {
    const { name, rollNumber, email, password } = req.body;

    if (!name || !rollNumber || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, rollNumber, and password are required',
      });
    }

    const existingUser = await User.findOne({ rollNumber });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this roll number already exists',
        errorCode: 'DUPLICATE_USER'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      rollNumber,
      email,
      passwordHash,
      role: 'student' // Force student role on public registration
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        rollNumber: user.rollNumber,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

const registerStaff = async (req, res, next) => {
  try {
    const { name, rollNumber, email, password, registrationSecret } = req.body;

    if (!name || !rollNumber || !password || !registrationSecret) {
      return res.status(400).json({
        success: false,
        message: 'Name, Admin ID, password, and registration secret are required',
      });
    }

    if (registrationSecret !== process.env.ADMIN_REGISTRATION_SECRET) {
      return res.status(403).json({
        success: false,
        message: 'Invalid registration secret',
        errorCode: 'INVALID_SECRET'
      });
    }

    const existingUser = await User.findOne({ rollNumber });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Admin with this ID already exists',
        errorCode: 'DUPLICATE_USER'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    await User.create({
      name,
      rollNumber,
      email,
      passwordHash,
      role: 'admin'
    });

    res.status(201).json({
      success: true,
      message: 'Staff account created successfully'
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { rollNumber, password } = req.body;

    if (!rollNumber || !password) {
      return res.status(400).json({
        success: false,
        message: 'Roll number and password are required',
      });
    }

    const user = await User.findOne({ rollNumber });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        errorCode: 'INVALID_CREDENTIALS'
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        errorCode: 'INVALID_CREDENTIALS'
      });
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        rollNumber: user.rollNumber,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        errorCode: 'NOT_FOUND'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, registerStaff, login, getMe };
