import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="card">
      <h2>Welcome to Sensor Calibration Portal</h2>
      <p style={{ marginBottom: '2rem', color: '#555' }}>
        This portal allows you to manage sensor calibrations, including registration of 
        calibration reports, test equipment, personnel, and all associated data.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <div className="card" style={{ backgroundColor: '#ecf0f1' }}>
          <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>Calibration Reports</h3>
          <p style={{ marginBottom: '1rem', color: '#555' }}>
            View, create, and manage calibration reports with full details including 
            coefficients, measurements, and test conditions.
          </p>
          <Link to="/calibration-reports">
            <button className="btn btn-primary">View Reports</button>
          </Link>
        </div>

        <div className="card" style={{ backgroundColor: '#ecf0f1' }}>
          <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>Sensors</h3>
          <p style={{ marginBottom: '1rem', color: '#555' }}>
            Manage sensor inventory including type, serial numbers, manufacturers, 
            and ownership information.
          </p>
          <Link to="/sensors">
            <button className="btn btn-primary">View Sensors</button>
          </Link>
        </div>

        <div className="card" style={{ backgroundColor: '#ecf0f1' }}>
          <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>Lab Equipment</h3>
          <p style={{ marginBottom: '1rem', color: '#555' }}>
            Track laboratory equipment used in calibrations, including calibration 
            due dates and maintenance status.
          </p>
          <Link to="/lab-equipment">
            <button className="btn btn-primary">View Equipment</button>
          </Link>
        </div>

        <div className="card" style={{ backgroundColor: '#ecf0f1' }}>
          <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>Personnel</h3>
          <p style={{ marginBottom: '1rem', color: '#555' }}>
            Manage personnel responsible for calibrations including authors, 
            reviewers, approvers, and technicians.
          </p>
          <Link to="/responsibles">
            <button className="btn btn-primary">View Personnel</button>
          </Link>
        </div>
      </div>

      <div className="card mt-4" style={{ backgroundColor: '#e8f4f8' }}>
        <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>Quick Actions</h3>
        <div className="btn-group">
          <Link to="/calibration-reports/new">
            <button className="btn btn-success">New Calibration Report</button>
          </Link>
          <Link to="/sensors/new">
            <button className="btn btn-secondary">Add New Sensor</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
