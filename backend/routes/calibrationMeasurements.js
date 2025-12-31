const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET measurements for a calibration report
router.get('/report/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    const result = await pool.query(
      `SELECT * FROM calibration_measurements 
       WHERE calibration_report_id = $1 
       ORDER BY coefficient_set, measurement_order`,
      [reportId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch calibration measurements' });
  }
});

// POST create calibration measurement
router.post('/', async (req, res) => {
  try {
    const {
      calibration_report_id,
      coefficient_set,
      measurement_order,
      inst_temp,
      reference_conductivity,
      inst_frequency,
      predicted_conductivity,
      residual,
      pass_fail
    } = req.body;

    if (!calibration_report_id || !coefficient_set || measurement_order === undefined) {
      return res.status(400).json({ 
        error: 'calibration_report_id, coefficient_set, and measurement_order are required' 
      });
    }

    const result = await pool.query(
      `INSERT INTO calibration_measurements 
       (calibration_report_id, coefficient_set, measurement_order, inst_temp,
        reference_conductivity, inst_frequency, predicted_conductivity, residual, pass_fail)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [calibration_report_id, coefficient_set, measurement_order, inst_temp,
       reference_conductivity, inst_frequency, predicted_conductivity, residual, pass_fail]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create calibration measurement' });
  }
});

// POST create multiple measurements
router.post('/bulk', async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    const { measurements } = req.body;

    if (!measurements || !Array.isArray(measurements) || measurements.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'measurements array is required' });
    }

    const insertedMeasurements = [];

    for (const meas of measurements) {
      const result = await client.query(
        `INSERT INTO calibration_measurements 
         (calibration_report_id, coefficient_set, measurement_order, inst_temp,
          reference_conductivity, inst_frequency, predicted_conductivity, residual, pass_fail)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [meas.calibration_report_id, meas.coefficient_set, meas.measurement_order,
         meas.inst_temp, meas.reference_conductivity, meas.inst_frequency,
         meas.predicted_conductivity, meas.residual, meas.pass_fail]
      );
      insertedMeasurements.push(result.rows[0]);
    }

    await client.query('COMMIT');
    res.status(201).json(insertedMeasurements);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Failed to create calibration measurements' });
  } finally {
    client.release();
  }
});

// PUT update calibration measurement
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      measurement_order,
      inst_temp,
      reference_conductivity,
      inst_frequency,
      predicted_conductivity,
      residual,
      pass_fail
    } = req.body;

    const result = await pool.query(
      `UPDATE calibration_measurements 
       SET measurement_order = $1, inst_temp = $2, reference_conductivity = $3,
           inst_frequency = $4, predicted_conductivity = $5, residual = $6, pass_fail = $7
       WHERE id = $8
       RETURNING *`,
      [measurement_order, inst_temp, reference_conductivity, inst_frequency,
       predicted_conductivity, residual, pass_fail, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Calibration measurement not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update calibration measurement' });
  }
});

// DELETE calibration measurement
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM calibration_measurements WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Calibration measurement not found' });
    }

    res.json({ message: 'Calibration measurement deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete calibration measurement' });
  }
});

module.exports = router;
