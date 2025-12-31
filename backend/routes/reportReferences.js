const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET references for a calibration report
router.get('/report/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    const result = await pool.query(
      'SELECT * FROM report_references WHERE calibration_report_id = $1 ORDER BY created_at',
      [reportId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch report references' });
  }
});

// POST create report reference
router.post('/', async (req, res) => {
  try {
    const {
      calibration_report_id,
      reference_type,
      reference_text,
      citation
    } = req.body;

    if (!calibration_report_id || !reference_text) {
      return res.status(400).json({ 
        error: 'calibration_report_id and reference_text are required' 
      });
    }

    const result = await pool.query(
      `INSERT INTO report_references 
       (calibration_report_id, reference_type, reference_text, citation)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [calibration_report_id, reference_type, reference_text, citation]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create report reference' });
  }
});

// PUT update report reference
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { reference_type, reference_text, citation } = req.body;

    const result = await pool.query(
      `UPDATE report_references 
       SET reference_type = $1, reference_text = $2, citation = $3
       WHERE id = $4
       RETURNING *`,
      [reference_type, reference_text, citation, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report reference not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update report reference' });
  }
});

// DELETE report reference
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM report_references WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report reference not found' });
    }

    res.json({ message: 'Report reference deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete report reference' });
  }
});

module.exports = router;
