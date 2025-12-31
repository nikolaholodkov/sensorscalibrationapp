const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET coefficients for a calibration report
router.get('/report/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    const result = await pool.query(
      'SELECT * FROM calibration_coefficients WHERE calibration_report_id = $1 ORDER BY coefficient_set',
      [reportId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch calibration coefficients' });
  }
});

// POST create calibration coefficients
router.post('/', async (req, res) => {
  try {
    const {
      calibration_report_id,
      coefficient_set,
      coefficient_g,
      coefficient_h,
      coefficient_i,
      coefficient_j,
      coefficient_cpcor,
      coefficient_ctcor,
      zero_conductivity_freq,
      zero_conductivity_freq_tolerance,
      formula,
      previous_report_reference,
      manufacturer_calibration_date
    } = req.body;

    if (!calibration_report_id || !coefficient_set) {
      return res.status(400).json({ 
        error: 'calibration_report_id and coefficient_set are required' 
      });
    }

    const result = await pool.query(
      `INSERT INTO calibration_coefficients 
       (calibration_report_id, coefficient_set, coefficient_g, coefficient_h,
        coefficient_i, coefficient_j, coefficient_cpcor, coefficient_ctcor,
        zero_conductivity_freq, zero_conductivity_freq_tolerance, formula,
        previous_report_reference, manufacturer_calibration_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [calibration_report_id, coefficient_set, coefficient_g, coefficient_h,
       coefficient_i, coefficient_j, coefficient_cpcor, coefficient_ctcor,
       zero_conductivity_freq, zero_conductivity_freq_tolerance, formula,
       previous_report_reference, manufacturer_calibration_date]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      res.status(409).json({ error: 'Coefficient set already exists for this report' });
    } else {
      res.status(500).json({ error: 'Failed to create calibration coefficients' });
    }
  }
});

// PUT update calibration coefficients
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      coefficient_g,
      coefficient_h,
      coefficient_i,
      coefficient_j,
      coefficient_cpcor,
      coefficient_ctcor,
      zero_conductivity_freq,
      zero_conductivity_freq_tolerance,
      formula,
      previous_report_reference,
      manufacturer_calibration_date
    } = req.body;

    const result = await pool.query(
      `UPDATE calibration_coefficients 
       SET coefficient_g = $1, coefficient_h = $2, coefficient_i = $3,
           coefficient_j = $4, coefficient_cpcor = $5, coefficient_ctcor = $6,
           zero_conductivity_freq = $7, zero_conductivity_freq_tolerance = $8,
           formula = $9, previous_report_reference = $10, manufacturer_calibration_date = $11
       WHERE id = $12
       RETURNING *`,
      [coefficient_g, coefficient_h, coefficient_i, coefficient_j,
       coefficient_cpcor, coefficient_ctcor, zero_conductivity_freq,
       zero_conductivity_freq_tolerance, formula, previous_report_reference,
       manufacturer_calibration_date, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Calibration coefficients not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update calibration coefficients' });
  }
});

// DELETE calibration coefficients
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM calibration_coefficients WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Calibration coefficients not found' });
    }

    res.json({ message: 'Calibration coefficients deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete calibration coefficients' });
  }
});

module.exports = router;
