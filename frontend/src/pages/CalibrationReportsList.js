import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { calibrationReportsAPI } from '../services/api';

function CalibrationReportsList() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await calibrationReportsAPI.getAll();
      setReports(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load calibration reports');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this calibration report?')) {
      try {
        await calibrationReportsAPI.delete(id);
        fetchReports();
      } catch (err) {
        alert('Failed to delete report: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const getStatusBadge = (status) => {
    return <span className={`badge badge-${status}`}>{status}</span>;
  };

  if (loading) return <div className="loading">Loading calibration reports...</div>;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Calibration Reports</h2>
        <Link to="/calibration-reports/new">
          <button className="btn btn-success">New Calibration Report</button>
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      {reports.length === 0 ? (
        <p>No calibration reports found. Create your first report to get started.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Report Number</th>
                <th>Calibration Date</th>
                <th>Sensor</th>
                <th>Serial Number</th>
                <th>Testing Level</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id}>
                  <td><strong>{report.report_number}</strong></td>
                  <td>{new Date(report.calibration_date).toLocaleDateString()}</td>
                  <td>{report.sensor_type}</td>
                  <td>{report.serial_number}</td>
                  <td>{report.testing_level}</td>
                  <td>{getStatusBadge(report.status)}</td>
                  <td>
                    <Link to={`/calibration-reports/edit/${report.id}`}>
                      <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                        View/Edit
                      </button>
                    </Link>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                      onClick={() => handleDelete(report.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CalibrationReportsList;
