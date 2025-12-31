import React, { useState, useEffect } from 'react';
import { labEquipmentAPI } from '../services/api';

function LabEquipmentList() {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    equipment_name: '',
    equipment_type: '',
    model: '',
    serial_number: '',
    calibration_due_date: '',
    status: 'active',
  });

  useEffect(() => {
    fetchEquipment();
  }, []);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const response = await labEquipmentAPI.getAll();
      setEquipment(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load lab equipment');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await labEquipmentAPI.update(editingId, formData);
      } else {
        await labEquipmentAPI.create(formData);
      }
      fetchEquipment();
      resetForm();
    } catch (err) {
      alert('Failed to save equipment: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleEdit = (item) => {
    setFormData({
      equipment_name: item.equipment_name,
      equipment_type: item.equipment_type,
      model: item.model,
      serial_number: item.serial_number,
      calibration_due_date: item.calibration_due_date?.split('T')[0] || '',
      status: item.status,
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this equipment?')) {
      try {
        await labEquipmentAPI.delete(id);
        fetchEquipment();
      } catch (err) {
        alert('Failed to delete equipment: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const resetForm = () => {
    setFormData({
      equipment_name: '',
      equipment_type: '',
      model: '',
      serial_number: '',
      calibration_due_date: '',
      status: 'active',
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="loading">Loading lab equipment...</div>;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Lab Equipment</h2>
        <button className="btn btn-success" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Equipment'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '2rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <h3 style={{ marginBottom: '1rem' }}>{editingId ? 'Edit Equipment' : 'Add New Equipment'}</h3>
          <div className="form-group">
            <label>Equipment Name *</label>
            <input
              type="text"
              value={formData.equipment_name}
              onChange={(e) => setFormData({ ...formData, equipment_name: e.target.value })}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Equipment Type</label>
              <input
                type="text"
                value={formData.equipment_type}
                onChange={(e) => setFormData({ ...formData, equipment_type: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Model</label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Serial Number</label>
              <input
                type="text"
                value={formData.serial_number}
                onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Calibration Due Date</label>
              <input
                type="date"
                value={formData.calibration_due_date}
                onChange={(e) => setFormData({ ...formData, calibration_due_date: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="maintenance">Maintenance</option>
              <option value="calibration_due">Calibration Due</option>
            </select>
          </div>
          <div className="btn-group">
            <button type="submit" className="btn btn-success">
              {editingId ? 'Update' : 'Create'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {equipment.length === 0 ? (
        <p>No lab equipment found.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Equipment Name</th>
                <th>Type</th>
                <th>Model</th>
                <th>Serial Number</th>
                <th>Calibration Due</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.equipment_name}</strong></td>
                  <td>{item.equipment_type}</td>
                  <td>{item.model}</td>
                  <td>{item.serial_number}</td>
                  <td>{item.calibration_due_date ? new Date(item.calibration_due_date).toLocaleDateString() : '-'}</td>
                  <td><span className={`badge badge-${item.status}`}>{item.status}</span></td>
                  <td>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                      onClick={() => handleDelete(item.id)}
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

export default LabEquipmentList;
