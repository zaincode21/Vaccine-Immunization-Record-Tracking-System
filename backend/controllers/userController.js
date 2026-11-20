const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');

exports.getAll = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.create = [
  body('firstName').trim().notEmpty().withMessage('First name required'),
  body('lastName').trim().notEmpty().withMessage('Last name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['admin', 'healthcare_worker']).withMessage('Invalid role'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const exists = await User.findOne({ where: { email: req.body.email.toLowerCase() } });
      if (exists) return res.status(400).json({ message: 'Email already registered' });

      const hashedPassword = await bcrypt.hash(req.body.password, 12);
      const user = await User.create({
        ...req.body,
        email: req.body.email.toLowerCase(),
        password: hashedPassword,
      });

      const { password, ...userWithoutPassword } = user.toJSON();
      res.status(201).json(userWithoutPassword);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },
];

exports.update = [
  body('firstName').trim().notEmpty().withMessage('First name required'),
  body('lastName').trim().notEmpty().withMessage('Last name required'),
  body('role').isIn(['admin', 'healthcare_worker']).withMessage('Invalid role'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const user = await User.findByPk(req.params.id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const updateData = { firstName: req.body.firstName, lastName: req.body.lastName, role: req.body.role, isActive: req.body.isActive };
      if (req.body.password) {
        updateData.password = await bcrypt.hash(req.body.password, 12);
      }

      await user.update(updateData);
      const { password, ...userWithoutPassword } = user.toJSON();
      res.json(userWithoutPassword);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },
];

exports.delete = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
