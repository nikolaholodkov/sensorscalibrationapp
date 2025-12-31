import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { sensorsAPI } from '../services/api';

function SensorForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    sensor_type: '',
    serial_number: '',
    manufacturer: '',
    model: '',
    property_of: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditMode) {
      fetchSensor();
    }
  }, [id]);

  const fetchSensor = async () => {
    try {
      setLoading(true);
      const response = await sensorsAPI.getById(id);
      setFormData(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load sensor');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditMode) {
        await sensorsAPI.update(id, formData);
      } else {
        await sensorsAPI.create(formData);
      }
      navigate('/sensors');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save sensor');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>{isEditMode ? 'Edit Sensor' : 'Add New Sensor'}</h2>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Sensor Type *</label>
          <input
            type="text"
            name="sensor_type"
            value={formData.sensor_type}
            onChange={handleChange}
            required
            placeholder="e.g., SBE 4 CTMO Conductivity"
          />
        </div>

        <div className="form-group">
          <label>Serial Number *</label>
          <input
            type="text"
            name="serial_number"
            value={formData.serial_number}
            onChange={handleChange}
            required
            placeholder="e.g., 6227"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Manufacturer</label>
            <input
              type="text"
              name="manufacturer"
              value={formData.manufacturer}
              onChange={handleChange}
              placeholder="e.g., Sea-Bird Scientific"
            />
          </div>

          <div className="form-group">
            <label>Model</label>
            <input
              type="text"
              name="model"
              value={formData.model}
              onChange={handleChange}
              placeholder="e.g., SBE 4"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Property Of</label>
          <input
            type="text"
            name="property_of"
            value={formData.property_of}
            onChange={handleChange}
            placeholder="e.g., OGS - Trieste"
          />
        </div>

        <div className="btn-group">
          <button type="submit" className="btn btn-success" disabled={loading}>
            {loading ? 'Saving...' : isEditMode ? 'Update Sensor' : 'Create Sensor'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/sensors')}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default SensorForm;
