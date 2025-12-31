const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET all sensors
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM sensors ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch sensors' });
  }
});

// GET sensor by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM sensors WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sensor not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch sensor' });
  }
});

// POST create new sensor
router.post('/', async (req, res) => {
  try {
    const {
      sensor_type,
      serial_number,
      manufacturer,
      model,
      property_of
    } = req.body;

    // Validation
    if (!sensor_type || !serial_number) {
      return res.status(400).json({ 
        error: 'sensor_type and serial_number are required' 
      });
    }

    const result = await pool.query(
      `INSERT INTO sensors 
       (sensor_type, serial_number, manufacturer, model, property_of)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [sensor_type, serial_number, manufacturer, model, property_of]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') { // Unique violation
      res.status(409).json({ error: 'Serial number already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create sensor' });
    }
  }
});

// PUT update sensor
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      sensor_type,
      serial_number,
      manufacturer,
      model,
      property_of
    } = req.body;

    const result = await pool.query(
      `UPDATE sensors 
       SET sensor_type = $1, serial_number = $2, manufacturer = $3,
           model = $4, property_of = $5
       WHERE id = $6
       RETURNING *`,
      [sensor_type, serial_number, manufacturer, model, property_of, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sensor not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      res.status(409).json({ error: 'Serial number already exists' });
    } else {
      res.status(500).json({ error: 'Failed to update sensor' });
    }
  }
});

// DELETE sensor
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM sensors WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sensor not found' });
    }

    res.json({ message: 'Sensor deleted successfully', sensor: result.rows[0] });
  } catch (err) {
    console.error(err);
    if (err.code === '23503') { // Foreign key violation
      res.status(409).json({ 
        error: 'Cannot delete sensor with existing calibration reports' 
      });
    } else {
      res.status(500).json({ error: 'Failed to delete sensor' });
    }
  }
});

module.exports = router;
