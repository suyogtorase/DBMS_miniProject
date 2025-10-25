const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Get all appointments (for doctors) or user's appointments (for patients)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'doctor') {
      // Doctors can see all their appointments
      query = `
        SELECT a.*, 
               p.first_name as patient_first_name, 
               p.last_name as patient_last_name,
               p.email as patient_email,
               p.phone as patient_phone
        FROM appointments a
        JOIN users p ON a.patient_id = p.id
        WHERE a.doctor_id = $1
        ORDER BY a.appointment_date DESC, a.appointment_time DESC
      `;
      params = [req.user.id];
    } else {
      // Patients can see their own appointments
      query = `
        SELECT a.*, 
               d.first_name as doctor_first_name, 
               d.last_name as doctor_last_name,
               d.specialization
        FROM appointments a
        JOIN users d ON a.doctor_id = d.id
        WHERE a.patient_id = $1
        ORDER BY a.appointment_date DESC, a.appointment_time DESC
      `;
      params = [req.user.id];
    }

    const result = await pool.query(query, params);
    res.json({ appointments: result.rows });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new appointment
router.post('/', [
  authenticateToken,
  authorizeRole(['patient']),
  body('doctorId').isInt(),
  body('appointmentDate').isISO8601().toDate(),
  body('appointmentTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { doctorId, appointmentDate, appointmentTime, reason } = req.body;

    // Check if doctor exists
    const doctorResult = await pool.query(
      'SELECT id FROM users WHERE id = $1 AND role = $2',
      [doctorId, 'doctor']
    );

    if (doctorResult.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check for conflicting appointments
    const conflictResult = await pool.query(
      `SELECT id FROM appointments 
       WHERE doctor_id = $1 AND appointment_date = $2 AND appointment_time = $3 
       AND status = 'scheduled'`,
      [doctorId, appointmentDate, appointmentTime]
    );

    if (conflictResult.rows.length > 0) {
      return res.status(400).json({ message: 'Time slot already booked' });
    }

    // Create appointment
    const result = await pool.query(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, doctorId, appointmentDate, appointmentTime, reason]
    );

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: result.rows[0]
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update appointment status
router.put('/:id', [
  authenticateToken,
  body('status').isIn(['scheduled', 'completed', 'cancelled']),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { status, notes } = req.body;

    // Check if appointment exists and user has permission
    let query;
    let params;

    if (req.user.role === 'doctor') {
      query = 'SELECT * FROM appointments WHERE id = $1 AND doctor_id = $2';
      params = [id, req.user.id];
    } else {
      query = 'SELECT * FROM appointments WHERE id = $1 AND patient_id = $2';
      params = [id, req.user.id];
    }

    const appointmentResult = await pool.query(query, params);

    if (appointmentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Update appointment
    const updateResult = await pool.query(
      `UPDATE appointments 
       SET status = $1, notes = $2, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $3 RETURNING *`,
      [status, notes, id]
    );

    res.json({
      message: 'Appointment updated successfully',
      appointment: updateResult.rows[0]
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel appointment
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if appointment exists and user has permission
    let query;
    let params;

    if (req.user.role === 'doctor') {
      query = 'SELECT * FROM appointments WHERE id = $1 AND doctor_id = $2';
      params = [id, req.user.id];
    } else {
      query = 'SELECT * FROM appointments WHERE id = $1 AND patient_id = $2';
      params = [id, req.user.id];
    }

    const appointmentResult = await pool.query(query, params);

    if (appointmentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Cancel appointment (soft delete by changing status)
    const updateResult = await pool.query(
      `UPDATE appointments 
       SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 RETURNING *`,
      [id]
    );

    res.json({
      message: 'Appointment cancelled successfully',
      appointment: updateResult.rows[0]
    });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
