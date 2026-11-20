const { body, validationResult } = require('express-validator');
const { Vaccine } = require('../models');

const validate = [
  body('name').trim().notEmpty().withMessage('Vaccine name required'),
  body('diseasePrevented').trim().notEmpty().withMessage('Disease prevented required'),
  body('numberOfDoses').isInt({ min: 1 }).withMessage('Number of doses must be at least 1'),
];

exports.getAll = async (req, res) => {
  try {
    const vaccines = await Vaccine.findAll({ order: [['name', 'ASC']] });
    res.json(vaccines);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const vaccine = await Vaccine.findByPk(req.params.id);
    if (!vaccine) return res.status(404).json({ message: 'Vaccine not found' });
    res.json(vaccine);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.create = [
  ...validate,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const vaccine = await Vaccine.create(req.body);
      res.status(201).json(vaccine);
    } catch (err) {
      if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({ message: 'Vaccine with this name already exists' });
      }
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },
];

exports.update = [
  ...validate,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const vaccine = await Vaccine.findByPk(req.params.id);
      if (!vaccine) return res.status(404).json({ message: 'Vaccine not found' });
      await vaccine.update(req.body);
      res.json(vaccine);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },
];

exports.delete = async (req, res) => {
  try {
    const vaccine = await Vaccine.findByPk(req.params.id);
    if (!vaccine) return res.status(404).json({ message: 'Vaccine not found' });
    await vaccine.destroy();
    res.json({ message: 'Vaccine deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
