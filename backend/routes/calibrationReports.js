const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all calibration reports with sensor info
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT cr.*, s.sensor_type, s.serial_number, s.manufacturer, s.model
             FROM calibration_reports cr
             LEFT JOIN sensors s ON cr.sensor_id = s.id
             ORDER BY cr.calibration_date DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching calibration reports:', error);
        res.status(500).json({ error: 'Failed to fetch calibration reports', details: error.message });
    }
});

// Get single calibration report with all related data
router.get('/:id', async (req, res) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        
        // Get main report
        const reportResult = await client.query(
            `SELECT cr.*, s.sensor_type, s.serial_number, s.manufacturer, s.model
             FROM calibration_reports cr
             LEFT JOIN sensors s ON cr.sensor_id = s.id
             WHERE cr.id = $1`,
            [id]
        );
        
        if (reportResult.rows.length === 0) {
            return res.status(404).json({ error: 'Calibration report not found' });
        }
        
        const report = reportResult.rows[0];
        
        // Get coefficients
        const coefficientsResult = await client.query(
            'SELECT * FROM calibration_coefficients WHERE calibration_report_id = $1',
            [id]
        );
        
        // Get measurements
        const measurementsResult = await client.query(
            'SELECT * FROM calibration_measurements WHERE calibration_report_id = $1 ORDER BY measurement_order',
            [id]
        );
        
        // Get equipment
        const equipmentResult = await client.query(
            `SELECT re.*, le.equipment_name, le.model, le.serial_number
             FROM report_equipment re
             LEFT JOIN lab_equipment le ON re.lab_equipment_id = le.id
             WHERE re.calibration_report_id = $1
             ORDER BY re.usage_order`,
            [id]
        );
        
        // Get responsibles
        const responsiblesResult = await client.query(
            `SELECT rr.*, r.name, r.email, r.role
             FROM report_responsibles rr
             LEFT JOIN responsibles r ON rr.responsible_id = r.id
             WHERE rr.calibration_report_id = $1
             ORDER BY rr.assignment_order`,
            [id]
        );
        
        // Get references
        const referencesResult = await client.query(
            'SELECT * FROM report_references WHERE calibration_report_id = $1',
            [id]
        );
        
        res.json({
            ...report,
            coefficients: coefficientsResult.rows,
            measurements: measurementsResult.rows,
            equipment: equipmentResult.rows,
            responsibles: responsiblesResult.rows,
            references: referencesResult.rows
        });
    } catch (error) {
        console.error('Error fetching calibration report:', error);
        res.status(500).json({ error: 'Failed to fetch calibration report', details: error.message });
    } finally {
        client.release();
    }
});

// Create calibration report with all related data
router.post('/', async (req, res) => {
    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');
        
        console.log('Received calibration report data:', JSON.stringify(req.body, null, 2));
        
        const {
            sensor_id,
            report_number,
            calibration_date,
            testing_level,
            temperature,
            temperature_tolerance,
            humidity,
            humidity_tolerance,
            atmospheric_pressure,
            expanded_uncertainty,
            confidence_level,
            coverage_factor,
            manufacturer_accuracy,
            conclusions,
            general_notes,
            status,
            equipment,
            responsibles,
            coefficients,
            measurements,
            references
        } = req.body;
        
        // Validation
        if (!sensor_id || !report_number || !calibration_date) {
            await client.query('ROLLBACK');
            return res.status(400).json({ 
                error: 'Sensor ID, report number, and calibration date are required' 
            });
        }
        
        // Insert main report
        console.log('Inserting main report...');
        const reportResult = await client.query(
            `INSERT INTO calibration_reports 
             (sensor_id, report_number, calibration_date, testing_level, temperature, 
              temperature_tolerance, humidity, humidity_tolerance, atmospheric_pressure,
              expanded_uncertainty, confidence_level, coverage_factor, manufacturer_accuracy,
              conclusions, general_notes, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
             RETURNING *`,
            [
                sensor_id, 
                report_number, 
                calibration_date, 
                testing_level,
                temperature || null,
                temperature_tolerance || null, 
                humidity || null, 
                humidity_tolerance || null, 
                atmospheric_pressure || null,
                expanded_uncertainty || null, 
                confidence_level || null, 
                coverage_factor || null, 
                manufacturer_accuracy || null,
                conclusions || null, 
                general_notes || null, 
                status || 'draft'
            ]
        );
        
        const reportId = reportResult.rows[0].id;
        console.log('Report created with ID:', reportId);
        
        // Insert equipment
        if (equipment && equipment.length > 0) {
            console.log('Inserting equipment...');
            for (const eq of equipment) {
                await client.query(
                    `INSERT INTO report_equipment 
                     (calibration_report_id, lab_equipment_id, equipment_notes, usage_order, 
                      last_calibration_date, calibration_details)
                     VALUES ($1, $2, $3, $4, $5, $6)`,
                    [reportId, eq.lab_equipment_id, eq.equipment_notes, eq.usage_order,
                     eq.last_calibration_date, eq.calibration_details]
                );
            }
        }
        
        // Insert responsibles
        if (responsibles && responsibles.length > 0) {
            console.log('Inserting responsibles...');
            for (const resp of responsibles) {
                await client.query(
                    `INSERT INTO report_responsibles 
                     (calibration_report_id, responsible_id, responsibility_type, assignment_order)
                     VALUES ($1, $2, $3, $4)`,
                    [reportId, resp.responsible_id, resp.responsibility_type, resp.assignment_order]
                );
            }
        }
        
        // Insert coefficients
        if (coefficients && coefficients.length > 0) {
            console.log('Inserting coefficients...');
            for (const coef of coefficients) {
                await client.query(
                    `INSERT INTO calibration_coefficients 
                     (calibration_report_id, coefficient_set, coefficient_g, coefficient_h, 
                      coefficient_i, coefficient_j, coefficient_cpcor, coefficient_ctcor,
                      zero_conductivity_freq, zero_conductivity_freq_tolerance, formula,
                      previous_report_reference, manufacturer_calibration_date)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
                    [
                        reportId, 
                        coef.coefficient_set, 
                        coef.coefficient_g || null, 
                        coef.coefficient_h || null,
                        coef.coefficient_i || null, 
                        coef.coefficient_j || null, 
                        coef.coefficient_cpcor || null, 
                        coef.coefficient_ctcor || null,
                        coef.zero_conductivity_freq || null, 
                        coef.zero_conductivity_freq_tolerance || null, 
                        coef.formula || null,
                        coef.previous_report_reference || null, 
                        coef.manufacturer_calibration_date || null
                    ]
                );
            }
        }
        
        // Insert measurements
        if (measurements && measurements.length > 0) {
            console.log('Inserting measurements...');
            for (const meas of measurements) {
                await client.query(
                    `INSERT INTO calibration_measurements 
                     (calibration_report_id, coefficient_set, measurement_order, inst_temp,
                      reference_conductivity, inst_frequency, predicted_conductivity, residual, pass_fail)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                    [
                        reportId, 
                        meas.coefficient_set, 
                        meas.measurement_order, 
                        meas.inst_temp || null,
                        meas.reference_conductivity || null, 
                        meas.inst_frequency || null, 
                        meas.predicted_conductivity || null,
                        meas.residual || null, 
                        meas.pass_fail
                    ]
                );
            }
        }
        
        // Insert references
        if (references && references.length > 0) {
            console.log('Inserting references...');
            for (const ref of references) {
                await client.query(
                    `INSERT INTO report_references 
                     (calibration_report_id, reference_type, reference_text, citation)
                     VALUES ($1, $2, $3, $4)`,
                    [reportId, ref.reference_type, ref.reference_text, ref.citation]
                );
            }
        }
        
        await client.query('COMMIT');
        console.log('Transaction committed successfully');
        
        res.status(201).json(reportResult.rows[0]);
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error creating calibration report:', error);
        console.error('Error stack:', error.stack);
        
        if (error.code === '23505') {
            return res.status(409).json({ 
                error: 'Report number already exists',
                details: error.detail 
            });
        }
        
        if (error.code === '23503') {
            return res.status(400).json({ 
                error: 'Invalid foreign key reference',
                details: error.detail 
            });
        }
        
        res.status(500).json({ 
            error: 'Failed to create calibration report', 
            details: error.message,
            stack: error.stack
        });
    } finally {
        client.release();
    }
});

// Update calibration report
router.put('/:id', async (req, res) => {
    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');
        
        const { id } = req.params;
        const {
            sensor_id,
            report_number,
            calibration_date,
            testing_level,
            temperature,
            temperature_tolerance,
            humidity,
            humidity_tolerance,
            atmospheric_pressure,
            expanded_uncertainty,
            confidence_level,
            coverage_factor,
            manufacturer_accuracy,
            conclusions,
            general_notes,
            status
        } = req.body;
        
        const result = await client.query(
            `UPDATE calibration_reports 
             SET sensor_id = $1, report_number = $2, calibration_date = $3, 
                 testing_level = $4, temperature = $5, temperature_tolerance = $6,
                 humidity = $7, humidity_tolerance = $8, atmospheric_pressure = $9,
                 expanded_uncertainty = $10, confidence_level = $11, coverage_factor = $12,
                 manufacturer_accuracy = $13, conclusions = $14, general_notes = $15,
                 status = $16, updated_at = CURRENT_TIMESTAMP
             WHERE id = $17
             RETURNING *`,
            [sensor_id, report_number, calibration_date, testing_level, temperature,
             temperature_tolerance, humidity, humidity_tolerance, atmospheric_pressure,
             expanded_uncertainty, confidence_level, coverage_factor, manufacturer_accuracy,
             conclusions, general_notes, status, id]
        );
        
        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Calibration report not found' });
        }
        
        await client.query('COMMIT');
        res.json(result.rows[0]);
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error updating calibration report:', error);
        
        if (error.code === '23505') {
            return res.status(409).json({ 
                error: 'Report number already exists',
                details: error.detail 
            });
        }
        
        res.status(500).json({ error: 'Failed to update calibration report', details: error.message });
    } finally {
        client.release();
    }
});

// Delete calibration report
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM calibration_reports WHERE id = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Calibration report not found' });
        }
        
        res.json({ message: 'Calibration report deleted successfully' });
    } catch (error) {
        console.error('Error deleting calibration report:', error);
        res.status(500).json({ error: 'Failed to delete calibration report', details: error.message });
    }
});

module.exports = router;
