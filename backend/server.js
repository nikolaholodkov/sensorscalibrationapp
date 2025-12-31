const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const sensorRoutes = require('./routes/sensors');
const calibrationReportRoutes = require('./routes/calibrationReports');
const labEquipmentRoutes = require('./routes/labEquipment');
const responsiblesRoutes = require('./routes/responsibles');
const calibrationCoefficientsRoutes = require('./routes/calibrationCoefficients');
const calibrationMeasurementsRoutes = require('./routes/calibrationMeasurements');
const reportReferencesRoutes = require('./routes/reportReferences');

// Routes
app.use('/api/sensors', sensorRoutes);
app.use('/api/calibration-reports', calibrationReportRoutes);
app.use('/api/lab-equipment', labEquipmentRoutes);
app.use('/api/responsibles', responsiblesRoutes);
app.use('/api/calibration-coefficients', calibrationCoefficientsRoutes);
app.use('/api/calibration-measurements', calibrationMeasurementsRoutes);
app.use('/api/report-references', reportReferencesRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

module.exports = app;
