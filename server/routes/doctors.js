const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all doctors
router.get('/', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT id, first_name, last_name, specialization, email
      FROM users 
      WHERE role = 'doctor'
      ORDER BY first_name, last_name
    `;

    const result = await pool.query(query);
    res.json({ doctors: result.rows });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get doctor by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT id, first_name, last_name, specialization, email
      FROM users 
      WHERE id = $1 AND role = 'doctor'
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({ doctor: result.rows[0] });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
