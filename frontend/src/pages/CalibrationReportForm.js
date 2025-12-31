import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { calibrationReportsAPI, sensorsAPI, labEquipmentAPI, responsiblesAPI } from '../services/api';

function CalibrationReportForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [sensors, setSensors] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [responsibles, setResponsibles] = useState([]);

  const [formData, setFormData] = useState({
    sensor_id: '',
    report_number: '',
    calibration_date: '',
    testing_level: '1',
    temperature: '',
    temperature_tolerance: '',
    humidity: '',
    humidity_tolerance: '',
    atmospheric_pressure: '',
    expanded_uncertainty: '',
    confidence_level: '95% level of confidence',
    coverage_factor: 'k = 2',
    manufacturer_accuracy: '',
    conclusions: '',
    general_notes: '',
    status: 'draft',
  });

  const [selectedEquipment, setSelectedEquipment] = useState([]);
  const [selectedResponsibles, setSelectedResponsibles] = useState([]);
  const [coefficientsAsReceived, setCoefficientsAsReceived] = useState({
    coefficient_g: '',
    coefficient_h: '',
    coefficient_i: '',
    coefficient_j: '',
    coefficient_cpcor: '',
    coefficient_ctcor: '',
    zero_conductivity_freq: '',
    zero_conductivity_freq_tolerance: '',
    previous_report_reference: '',
    manufacturer_calibration_date: '',
  });

  const [coefficientsNew, setCoefficientsNew] = useState({
    coefficient_g: '',
    coefficient_h: '',
    coefficient_i: '',
    coefficient_j: '',
    coefficient_cpcor: '',
    coefficient_ctcor: '',
    zero_conductivity_freq: '',
    zero_conductivity_freq_tolerance: '',
  });

  const [measurementsAsReceived, setMeasurementsAsReceived] = useState([]);
  const [measurementsNew, setMeasurementsNew] = useState([]);
  const [references, setReferences] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    fetchDropdownData();
    if (isEditMode) {
      fetchReport();
    }
  }, [id]);

  const fetchDropdownData = async () => {
    try {
      const [sensorsRes, equipmentRes, responsiblesRes] = await Promise.all([
        sensorsAPI.getAll(),
        labEquipmentAPI.getAll(),
        responsiblesAPI.getAll(),
      ]);
      setSensors(sensorsRes.data);
      setEquipment(equipmentRes.data);
      setResponsibles(responsiblesRes.data);
    } catch (err) {
      console.error('Failed to load dropdown data:', err);
    }
  };

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await calibrationReportsAPI.getById(id);
      const report = response.data;
      
      setFormData({
        sensor_id: report.sensor_id,
        report_number: report.report_number,
        calibration_date: report.calibration_date?.split('T')[0] || '',
        testing_level: report.testing_level,
        temperature: report.temperature,
        temperature_tolerance: report.temperature_tolerance,
        humidity: report.humidity,
        humidity_tolerance: report.humidity_tolerance,
        atmospheric_pressure: report.atmospheric_pressure,
        expanded_uncertainty: report.expanded_uncertainty,
        confidence_level: report.confidence_level,
        coverage_factor: report.coverage_factor,
        manufacturer_accuracy: report.manufacturer_accuracy,
        conclusions: report.conclusions,
        general_notes: report.general_notes,
        status: report.status,
      });

      if (report.equipment) setSelectedEquipment(report.equipment);
      if (report.responsibles) setSelectedResponsibles(report.responsibles);
      if (report.measurements) {
        setMeasurementsAsReceived(
          report.measurements.filter((m) => m.coefficient_set === 'as_received')
        );
        setMeasurementsNew(
          report.measurements.filter((m) => m.coefficient_set === 'new')
        );
      }
      if (report.coefficients) {
        const asReceived = report.coefficients.find((c) => c.coefficient_set === 'as_received');
        const newCoef = report.coefficients.find((c) => c.coefficient_set === 'new');
        if (asReceived) setCoefficientsAsReceived(asReceived);
        if (newCoef) setCoefficientsNew(newCoef);
      }
      if (report.references) setReferences(report.references);

      setError(null);
    } catch (err) {
      setError('Failed to load report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const addMeasurement = (type) => {
    const newMeasurement = {
      measurement_order: type === 'as_received' ? measurementsAsReceived.length + 1 : measurementsNew.length + 1,
      inst_temp: '',
      reference_conductivity: '',
      inst_frequency: '',
      predicted_conductivity: '',
      residual: '',
      pass_fail: null,
    };

    if (type === 'as_received') {
      setMeasurementsAsReceived([...measurementsAsReceived, newMeasurement]);
    } else {
      setMeasurementsNew([...measurementsNew, newMeasurement]);
    }
  };

  const removeMeasurement = (type, index) => {
    if (type === 'as_received') {
      setMeasurementsAsReceived(measurementsAsReceived.filter((_, i) => i !== index));
    } else {
      setMeasurementsNew(measurementsNew.filter((_, i) => i !== index));
    }
  };

  const updateMeasurement = (type, index, field, value) => {
    if (type === 'as_received') {
      const updated = [...measurementsAsReceived];
      updated[index] = { ...updated[index], [field]: value };
      setMeasurementsAsReceived(updated);
    } else {
      const updated = [...measurementsNew];
      updated[index] = { ...updated[index], [field]: value };
      setMeasurementsNew(updated);
    }
  };

  const addReference = () => {
    setReferences([...references, { reference_type: 'standard', reference_text: '', citation: '' }]);
  };

  const removeReference = (index) => {
    setReferences(references.filter((_, i) => i !== index));
  };

  const updateReference = (index, field, value) => {
    const updated = [...references];
    updated[index] = { ...updated[index], [field]: value };
    setReferences(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        equipment: selectedEquipment,
        responsibles: selectedResponsibles,
        coefficients: [
          { ...coefficientsAsReceived, coefficient_set: 'as_received' },
          { ...coefficientsNew, coefficient_set: 'new' },
        ],
        measurements: [
          ...measurementsAsReceived.map((m, idx) => ({ 
            ...m, 
            coefficient_set: 'as_received',
            measurement_order: idx + 1 
          })),
          ...measurementsNew.map((m, idx) => ({ 
            ...m, 
            coefficient_set: 'new',
            measurement_order: idx + 1 
          })),
        ],
        references: references,
      };

      if (isEditMode) {
        await calibrationReportsAPI.update(id, formData);
      } else {
        await calibrationReportsAPI.create(payload);
      }
      navigate('/calibration-reports');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save calibration report');
      console.error('Full error:', err);
      console.error('Error response:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const renderBasicInfo = () => (
    <div>
      <h3 style={{ marginBottom: '1rem' }}>Basic Information</h3>
      
      <div className="form-row">
        <div className="form-group">
          <label>Sensor *</label>
          <select name="sensor_id" value={formData.sensor_id} onChange={handleChange} required>
            <option value="">Select a sensor</option>
            {sensors.map((sensor) => (
              <option key={sensor.id} value={sensor.id}>
                {sensor.sensor_type} - S/N: {sensor.serial_number}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Report Number *</label>
          <input
            type="text"
            name="report_number"
            value={formData.report_number}
            onChange={handleChange}
            required
            placeholder="e.g., OGS 2024/67"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Calibration Date *</label>
          <input
            type="date"
            name="calibration_date"
            value={formData.calibration_date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Testing Level</label>
          <select name="testing_level" value={formData.testing_level} onChange={handleChange}>
            <option value="1">Level 1</option>
            <option value="2">Level 2</option>
          </select>
        </div>

        <div className="form-group">
          <label>Status</label>
          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="draft">Draft</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="approved">Approved</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Ambient Conditions</h3>

      <div className="form-row">
        <div className="form-group">
          <label>Temperature (°C)</label>
          <input
            type="number"
            step="0.01"
            name="temperature"
            value={formData.temperature}
            onChange={handleChange}
            placeholder="e.g., 24"
          />
        </div>

        <div className="form-group">
          <label>Temperature Tolerance (±°C)</label>
          <input
            type="number"
            step="0.01"
            name="temperature_tolerance"
            value={formData.temperature_tolerance}
            onChange={handleChange}
            placeholder="e.g., 1"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Humidity (%)</label>
          <input
            type="number"
            step="0.01"
            name="humidity"
            value={formData.humidity}
            onChange={handleChange}
            placeholder="e.g., 51"
          />
        </div>

        <div className="form-group">
          <label>Humidity Tolerance (±%)</label>
          <input
            type="number"
            step="0.01"
            name="humidity_tolerance"
            value={formData.humidity_tolerance}
            onChange={handleChange}
            placeholder="e.g., 10"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Atmospheric Pressure (hPa)</label>
        <input
          type="number"
          step="0.01"
          name="atmospheric_pressure"
          value={formData.atmospheric_pressure}
          onChange={handleChange}
          placeholder="e.g., 980.5"
        />
      </div>

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Uncertainty</h3>

      <div className="form-group">
        <label>Expanded Uncertainty</label>
        <input
          type="text"
          name="expanded_uncertainty"
          value={formData.expanded_uncertainty}
          onChange={handleChange}
          placeholder="e.g., 0.00033 S/m"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Confidence Level</label>
          <input
            type="text"
            name="confidence_level"
            value={formData.confidence_level}
            onChange={handleChange}
            placeholder="e.g., 95% level of confidence"
          />
        </div>

        <div className="form-group">
          <label>Coverage Factor</label>
          <input
            type="text"
            name="coverage_factor"
            value={formData.coverage_factor}
            onChange={handleChange}
            placeholder="e.g., k = 2"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Manufacturer Accuracy</label>
        <input
          type="text"
          name="manufacturer_accuracy"
          value={formData.manufacturer_accuracy}
          onChange={handleChange}
          placeholder="e.g., ±0.0003 S/m"
        />
      </div>

      <div className="form-group">
        <label>Conclusions</label>
        <textarea
          name="conclusions"
          value={formData.conclusions}
          onChange={handleChange}
          placeholder="Summary of calibration results and conclusions..."
        />
      </div>

      <div className="form-group">
        <label>General Notes</label>
        <textarea
          name="general_notes"
          value={formData.general_notes}
          onChange={handleChange}
          placeholder="Any additional notes or observations..."
        />
      </div>
    </div>
  );

  const renderCoefficients = () => (
    <div>
      <h3 style={{ marginBottom: '1rem' }}>As Received Coefficients</h3>
      <div className="form-row">
        <div className="form-group">
          <label>g</label>
          <input
            type="text"
            value={coefficientsAsReceived.coefficient_g}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, coefficient_g: e.target.value })}
            placeholder="e.g., -1.00736605e+01"
          />
        </div>
        <div className="form-group">
          <label>h</label>
          <input
            type="text"
            value={coefficientsAsReceived.coefficient_h}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, coefficient_h: e.target.value })}
            placeholder="e.g., 1.65890031e+00"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>i</label>
          <input
            type="text"
            value={coefficientsAsReceived.coefficient_i}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, coefficient_i: e.target.value })}
            placeholder="e.g., -1.36088992e-03"
          />
        </div>
        <div className="form-group">
          <label>j</label>
          <input
            type="text"
            value={coefficientsAsReceived.coefficient_j}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, coefficient_j: e.target.value })}
            placeholder="e.g., 1.92261776e-04"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>CPcor</label>
          <input
            type="text"
            value={coefficientsAsReceived.coefficient_cpcor}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, coefficient_cpcor: e.target.value })}
            placeholder="e.g., -9.57e-08"
          />
        </div>
        <div className="form-group">
          <label>CTcor</label>
          <input
            type="text"
            value={coefficientsAsReceived.coefficient_ctcor}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, coefficient_ctcor: e.target.value })}
            placeholder="e.g., 3.25e-06"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Zero Conductivity Frequency (Hz)</label>
          <input
            type="text"
            value={coefficientsAsReceived.zero_conductivity_freq}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, zero_conductivity_freq: e.target.value })}
            placeholder="e.g., 2465.85"
          />
        </div>
        <div className="form-group">
          <label>Tolerance (±Hz)</label>
          <input
            type="text"
            value={coefficientsAsReceived.zero_conductivity_freq_tolerance}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, zero_conductivity_freq_tolerance: e.target.value })}
            placeholder="e.g., 1"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Previous Report Reference</label>
          <input
            type="text"
            value={coefficientsAsReceived.previous_report_reference}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, previous_report_reference: e.target.value })}
            placeholder="e.g., Rel. 2024/5"
          />
        </div>
        <div className="form-group">
          <label>Manufacturer Calibration Date</label>
          <input
            type="date"
            value={coefficientsAsReceived.manufacturer_calibration_date?.split('T')[0] || ''}
            onChange={(e) => setCoefficientsAsReceived({ ...coefficientsAsReceived, manufacturer_calibration_date: e.target.value })}
          />
        </div>
      </div>

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>New Coefficients</h3>
      <div className="form-row">
        <div className="form-group">
          <label>g</label>
          <input
            type="text"
            value={coefficientsNew.coefficient_g}
            onChange={(e) => setCoefficientsNew({ ...coefficientsNew, coefficient_g: e.target.value })}
            placeholder="e.g., -1.00569479e+01"
          />
        </div>
        <div className="form-group">
          <label>h</label>
          <input
            type="text"
            value={coefficientsNew.coefficient_h}
            onChange={(e) => setCoefficientsNew({ ...coefficientsNew, coefficient_h: e.target.value })}
            placeholder="e.g., 1.65208431e+00"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>i</label>
          <input
            type="text"
            value={coefficientsNew.coefficient_i}
            onChange={(e) => setCoefficientsNew({ ...coefficientsNew, coefficient_i: e.target.value })}
            placeholder="e.g., 7.09556299e-04"
          />
        </div>
        <div className="form-group">
          <label>j</label>
          <input
            type="text"
            value={coefficientsNew.coefficient_j}
            onChange={(e) => setCoefficientsNew({ ...coefficientsNew, coefficient_j: e.target.value })}
            placeholder="e.g., 2.37463502e-05"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>CPcor</label>
          <input
            type="text"
            value={coefficientsNew.coefficient_cpcor}
            onChange={(e) => setCoefficientsNew({ ...coefficientsNew, coefficient_cpcor: e.target.value })}
            placeholder="e.g., -9.57e-08"
          />
        </div>
        <div className="form-group">
          <label>CTcor</label>
          <input
            type="text"
            value={coefficientsNew.coefficient_ctcor}
            onChange={(e) => setCoefficientsNew({ ...coefficientsNew, coefficient_ctcor: e.target.value })}
            placeholder="e.g., 3.25e-06"
          />
        </div>
      </div>
    </div>
  );

  const renderMeasurements = () => (
    <div>
      <h3 style={{ marginBottom: '1rem' }}>As Received Measurements</h3>
      <button type="button" className="btn btn-secondary mb-2" onClick={() => addMeasurement('as_received')}>
        Add Measurement
      </button>
      
      {measurementsAsReceived.map((measurement, index) => (
        <div key={index} style={{ border: '1px solid #ddd', padding: '1rem', marginBottom: '1rem', borderRadius: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <strong>Measurement {index + 1}</strong>
            <button
              type="button"
              className="btn btn-danger"
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
              onClick={() => removeMeasurement('as_received', index)}
            >
              Remove
            </button>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Inst Temp (°C)</label>
              <input
                type="number"
                step="0.0001"
                value={measurement.inst_temp}
                onChange={(e) => updateMeasurement('as_received', index, 'inst_temp', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Reference (S/m)</label>
              <input
                type="number"
                step="0.00001"
                value={measurement.reference_conductivity}
                onChange={(e) => updateMeasurement('as_received', index, 'reference_conductivity', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Inst Freq (Hz)</label>
              <input
                type="number"
                step="0.01"
                value={measurement.inst_frequency}
                onChange={(e) => updateMeasurement('as_received', index, 'inst_frequency', e.target.value)}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Predicted (S/m)</label>
              <input
                type="number"
                step="0.00001"
                value={measurement.predicted_conductivity}
                onChange={(e) => updateMeasurement('as_received', index, 'predicted_conductivity', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Residual (S/m)</label>
              <input
                type="number"
                step="0.00001"
                value={measurement.residual}
                onChange={(e) => updateMeasurement('as_received', index, 'residual', e.target.value)}
              />
            </div>
          </div>
        </div>
      ))}

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>New Measurements</h3>
      <button type="button" className="btn btn-secondary mb-2" onClick={() => addMeasurement('new')}>
        Add Measurement
      </button>

      {measurementsNew.map((measurement, index) => (
        <div key={index} style={{ border: '1px solid #ddd', padding: '1rem', marginBottom: '1rem', borderRadius: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <strong>Measurement {index + 1}</strong>
            <button
              type="button"
              className="btn btn-danger"
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
              onClick={() => removeMeasurement('new', index)}
            >
              Remove
            </button>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Inst Temp (°C)</label>
              <input
                type="number"
                step="0.0001"
                value={measurement.inst_temp}
                onChange={(e) => updateMeasurement('new', index, 'inst_temp', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Reference (S/m)</label>
              <input
                type="number"
                step="0.00001"
                value={measurement.reference_conductivity}
                onChange={(e) => updateMeasurement('new', index, 'reference_conductivity', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Inst Freq (Hz)</label>
              <input
                type="number"
                step="0.01"
                value={measurement.inst_frequency}
                onChange={(e) => updateMeasurement('new', index, 'inst_frequency', e.target.value)}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Predicted (S/m)</label>
              <input
                type="number"
                step="0.00001"
                value={measurement.predicted_conductivity}
                onChange={(e) => updateMeasurement('new', index, 'predicted_conductivity', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Residual (S/m)</label>
              <input
                type="number"
                step="0.00001"
                value={measurement.residual}
                onChange={(e) => updateMeasurement('new', index, 'residual', e.target.value)}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderReferences = () => (
    <div>
      <h3 style={{ marginBottom: '1rem' }}>References</h3>
      <button type="button" className="btn btn-secondary mb-2" onClick={addReference}>
        Add Reference
      </button>

      {references.map((reference, index) => (
        <div key={index} style={{ border: '1px solid #ddd', padding: '1rem', marginBottom: '1rem', borderRadius: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <strong>Reference {index + 1}</strong>
            <button
              type="button"
              className="btn btn-danger"
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
              onClick={() => removeReference(index)}
            >
              Remove
            </button>
          </div>
          <div className="form-group">
            <label>Reference Type</label>
            <select
              value={reference.reference_type}
              onChange={(e) => updateReference(index, 'reference_type', e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="publication">Publication</option>
              <option value="previous_report">Previous Report</option>
              <option value="manufacturer">Manufacturer</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Reference Text</label>
            <textarea
              value={reference.reference_text}
              onChange={(e) => updateReference(index, 'reference_text', e.target.value)}
              placeholder="Full reference text..."
            />
          </div>
          <div className="form-group">
            <label>Citation</label>
            <input
              type="text"
              value={reference.citation}
              onChange={(e) => updateReference(index, 'citation', e.target.value)}
              placeholder="Short citation..."
            />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="card">
      <h2>{isEditMode ? 'Edit Calibration Report' : 'New Calibration Report'}</h2>

      {error && <div className="error-message">{error}</div>}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid #ddd' }}>
        <button
          type="button"
          onClick={() => setActiveTab('basic')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderBottom: activeTab === 'basic' ? '3px solid #3498db' : 'none',
            fontWeight: activeTab === 'basic' ? 'bold' : 'normal',
          }}
        >
          Basic Info
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('coefficients')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderBottom: activeTab === 'coefficients' ? '3px solid #3498db' : 'none',
            fontWeight: activeTab === 'coefficients' ? 'bold' : 'normal',
          }}
        >
          Coefficients
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('measurements')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderBottom: activeTab === 'measurements' ? '3px solid #3498db' : 'none',
            fontWeight: activeTab === 'measurements' ? 'bold' : 'normal',
          }}
        >
          Measurements
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('references')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderBottom: activeTab === 'references' ? '3px solid #3498db' : 'none',
            fontWeight: activeTab === 'references' ? 'bold' : 'normal',
          }}
        >
          References
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {activeTab === 'basic' && renderBasicInfo()}
        {activeTab === 'coefficients' && renderCoefficients()}
        {activeTab === 'measurements' && renderMeasurements()}
        {activeTab === 'references' && renderReferences()}

        <div className="btn-group" style={{ marginTop: '2rem' }}>
          <button type="submit" className="btn btn-success" disabled={loading}>
            {loading ? 'Saving...' : isEditMode ? 'Update Report' : 'Create Report'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/calibration-reports')}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default CalibrationReportForm;
