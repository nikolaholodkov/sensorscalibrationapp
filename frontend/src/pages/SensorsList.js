import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { sensorsAPI } from '../services/api';

function SensorsList() {
  const [sensors, setSensors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSensors();
  }, []);

  const fetchSensors = async () => {
    try {
      setLoading(true);
      const response = await sensorsAPI.getAll();
      setSensors(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load sensors');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this sensor?')) {
      try {
        await sensorsAPI.delete(id);
        fetchSensors();
      } catch (err) {
        alert('Failed to delete sensor: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  if (loading) return <div className="loading">Loading sensors...</div>;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Sensors</h2>
        <Link to="/sensors/new">
          <button className="btn btn-success">Add New Sensor</button>
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      {sensors.length === 0 ? (
        <p>No sensors found. Create your first sensor to get started.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Serial Number</th>
                <th>Sensor Type</th>
                <th>Manufacturer</th>
                <th>Model</th>
                <th>Property Of</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sensors.map((sensor) => (
                <tr key={sensor.id}>
                  <td><strong>{sensor.serial_number}</strong></td>
                  <td>{sensor.sensor_type}</td>
                  <td>{sensor.manufacturer}</td>
                  <td>{sensor.model}</td>
                  <td>{sensor.property_of}</td>
                  <td>
                    <Link to={`/sensors/edit/${sensor.id}`}>
                      <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                        Edit
                      </button>
                    </Link>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                      onClick={() => handleDelete(sensor.id)}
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

export default SensorsList;
