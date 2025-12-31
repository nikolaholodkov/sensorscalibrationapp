const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET all lab equipment
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM lab_equipment ORDER BY equipment_name'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch lab equipment' });
  }
});

// GET lab equipment by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM lab_equipment WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Lab equipment not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch lab equipment' });
  }
});

// POST create new lab equipment
router.post('/', async (req, res) => {
  try {
    const {
      equipment_name,
      equipment_type,
      model,
      serial_number,
      calibration_due_date,
      status
    } = req.body;

    if (!equipment_name) {
      return res.status(400).json({ error: 'equipment_name is required' });
    }

    const result = await pool.query(
      `INSERT INTO lab_equipment 
       (equipment_name, equipment_type, model, serial_number, calibration_due_date, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [equipment_name, equipment_type, model, serial_number, calibration_due_date, status || 'active']
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      res.status(409).json({ error: 'Serial number already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create lab equipment' });
    }
  }
});

// PUT update lab equipment
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      equipment_name,
      equipment_type,
      model,
      serial_number,
      calibration_due_date,
      status
    } = req.body;

    const result = await pool.query(
      `UPDATE lab_equipment 
       SET equipment_name = $1, equipment_type = $2, model = $3,
           serial_number = $4, calibration_due_date = $5, status = $6
       WHERE id = $7
       RETURNING *`,
      [equipment_name, equipment_type, model, serial_number, calibration_due_date, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Lab equipment not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update lab equipment' });
  }
});

// DELETE lab equipment
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM lab_equipment WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Lab equipment not found' });
    }

    res.json({ message: 'Lab equipment deleted successfully' });
  } catch (err) {
    console.error(err);
    if (err.code === '23503') {
      res.status(409).json({ 
        error: 'Cannot delete equipment used in calibration reports' 
      });
    } else {
      res.status(500).json({ error: 'Failed to delete lab equipment' });
    }
  }
});

module.exports = router;
