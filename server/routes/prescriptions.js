const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Get prescriptions
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'doctor') {
      // Doctors can see all prescriptions they created
      query = `
        SELECT pr.*, 
               p.first_name as patient_first_name, 
               p.last_name as patient_last_name,
               p.email as patient_email,
               a.appointment_date,
               a.appointment_time
        FROM prescriptions pr
        JOIN users p ON pr.patient_id = p.id
        LEFT JOIN appointments a ON pr.appointment_id = a.id
        WHERE pr.doctor_id = $1
        ORDER BY pr.created_at DESC
      `;
      params = [req.user.id];
    } else {
      // Patients can see their own prescriptions
      query = `
        SELECT pr.*, 
               d.first_name as doctor_first_name, 
               d.last_name as doctor_last_name,
               d.specialization,
               a.appointment_date,
               a.appointment_time
        FROM prescriptions pr
        JOIN users d ON pr.doctor_id = d.id
        LEFT JOIN appointments a ON pr.appointment_id = a.id
        WHERE pr.patient_id = $1
        ORDER BY pr.created_at DESC
      `;
      params = [req.user.id];
    }

    const result = await pool.query(query, params);
    res.json({ prescriptions: result.rows });
  } catch (error) {
    console.error('Get prescriptions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get prescriptions for a specific patient (doctor only)
router.get('/patient/:patientId', [
  authenticateToken,
  authorizeRole(['doctor'])
], async (req, res) => {
  try {
    const { patientId } = req.params;

    const query = `
      SELECT pr.*, 
             a.appointment_date,
             a.appointment_time
      FROM prescriptions pr
      LEFT JOIN appointments a ON pr.appointment_id = a.id
      WHERE pr.patient_id = $1 AND pr.doctor_id = $2
      ORDER BY pr.created_at DESC
    `;

    const result = await pool.query(query, [patientId, req.user.id]);
    res.json({ prescriptions: result.rows });
  } catch (error) {
    console.error('Get patient prescriptions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new prescription
router.post('/', [
  authenticateToken,
  authorizeRole(['doctor']),
  body('patientId').isInt(),
  body('appointmentId').optional().isInt(),
  body('diagnosis').notEmpty().trim(),
  body('symptoms').optional().trim(),
  body('medicines').isArray({ min: 1 }),
  body('instructions').optional().trim(),
  body('followUpDate').optional().isISO8601().toDate()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      patientId,
      appointmentId,
      diagnosis,
      symptoms,
      medicines,
      instructions,
      followUpDate
    } = req.body;

    // Validate medicines array structure
    for (let medicine of medicines) {
      if (!medicine.name || !medicine.dosage) {
        return res.status(400).json({ 
          message: 'Each medicine must have name and dosage' 
        });
      }
    }

    // Check if patient exists
    const patientResult = await pool.query(
      'SELECT id FROM users WHERE id = $1 AND role = $2',
      [patientId, 'patient']
    );

    if (patientResult.rows.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // If appointmentId is provided, verify it exists and belongs to the patient
    if (appointmentId) {
      const appointmentResult = await pool.query(
        'SELECT * FROM appointments WHERE id = $1 AND patient_id = $2 AND doctor_id = $3',
        [appointmentId, patientId, req.user.id]
      );

      if (appointmentResult.rows.length === 0) {
        return res.status(404).json({ message: 'Appointment not found' });
      }
    }

    // Create prescription
    const result = await pool.query(
      `INSERT INTO prescriptions 
       (patient_id, doctor_id, appointment_id, diagnosis, symptoms, medicines, instructions, follow_up_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [patientId, req.user.id, appointmentId, diagnosis, symptoms, JSON.stringify(medicines), instructions, followUpDate]
    );

    res.status(201).json({
      message: 'Prescription created successfully',
      prescription: result.rows[0]
    });
  } catch (error) {
    console.error('Create prescription error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update prescription
router.put('/:id', [
  authenticateToken,
  authorizeRole(['doctor']),
  body('diagnosis').optional().trim(),
  body('symptoms').optional().trim(),
  body('medicines').optional().isArray(),
  body('instructions').optional().trim(),
  body('followUpDate').optional().isISO8601().toDate()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updateData = req.body;

    // Check if prescription exists and belongs to the doctor
    const prescriptionResult = await pool.query(
      'SELECT * FROM prescriptions WHERE id = $1 AND doctor_id = $2',
      [id, req.user.id]
    );

    if (prescriptionResult.rows.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Build dynamic update query
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        if (key === 'medicines') {
          updateFields.push(`${key} = $${paramCount}`);
          updateValues.push(JSON.stringify(updateData[key]));
        } else {
          updateFields.push(`${key} = $${paramCount}`);
          updateValues.push(updateData[key]);
        }
        paramCount++;
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    updateValues.push(id);

    const query = `
      UPDATE prescriptions 
      SET ${updateFields.join(', ')} 
      WHERE id = $${paramCount} 
      RETURNING *
    `;

    const result = await pool.query(query, updateValues);

    res.json({
      message: 'Prescription updated successfully',
      prescription: result.rows[0]
    });
  } catch (error) {
    console.error('Update prescription error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
