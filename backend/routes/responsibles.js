const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET all responsibles
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM responsibles WHERE active = true ORDER BY name'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch responsibles' });
  }
});

// GET responsible by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM responsibles WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Responsible not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch responsible' });
  }
});

// POST create new responsible
router.post('/', async (req, res) => {
  try {
    const { name, email, role, department, active } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const result = await pool.query(
      `INSERT INTO responsibles 
       (name, email, role, department, active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, email, role, department, active !== undefined ? active : true]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      res.status(409).json({ error: 'Email already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create responsible' });
    }
  }
});

// PUT update responsible
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, department, active } = req.body;

    const result = await pool.query(
      `UPDATE responsibles 
       SET name = $1, email = $2, role = $3, department = $4, active = $5
       WHERE id = $6
       RETURNING *`,
      [name, email, role, department, active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Responsible not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update responsible' });
  }
});

// DELETE responsible
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM responsibles WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Responsible not found' });
    }

    res.json({ message: 'Responsible deleted successfully' });
  } catch (err) {
    console.error(err);
    if (err.code === '23503') {
      res.status(409).json({ 
        error: 'Cannot delete responsible assigned to calibration reports' 
      });
    } else {
      res.status(500).json({ error: 'Failed to delete responsible' });
    }
  }
});

module.exports = router;
