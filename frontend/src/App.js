import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import SensorsList from './pages/SensorsList';
import SensorForm from './pages/SensorForm';
import CalibrationReportsList from './pages/CalibrationReportsList';
import CalibrationReportForm from './pages/CalibrationReportForm';
import LabEquipmentList from './pages/LabEquipmentList';
import ResponsiblesList from './pages/ResponsiblesList';

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <h1>Sensor Calibration Portal</h1>
          <ul className="nav-links">
            <li>
              <NavLink to="/" end>Home</NavLink>
            </li>
            <li>
              <NavLink to="/calibration-reports">Calibration Reports</NavLink>
            </li>
            <li>
              <NavLink to="/sensors">Sensors</NavLink>
            </li>
            <li>
              <NavLink to="/lab-equipment">Lab Equipment</NavLink>
            </li>
            <li>
              <NavLink to="/responsibles">Personnel</NavLink>
            </li>
          </ul>
        </nav>

        <div className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/sensors" element={<SensorsList />} />
            <Route path="/sensors/new" element={<SensorForm />} />
            <Route path="/sensors/edit/:id" element={<SensorForm />} />
            <Route path="/calibration-reports" element={<CalibrationReportsList />} />
            <Route path="/calibration-reports/new" element={<CalibrationReportForm />} />
            <Route path="/calibration-reports/edit/:id" element={<CalibrationReportForm />} />
            <Route path="/lab-equipment" element={<LabEquipmentList />} />
            <Route path="/responsibles" element={<ResponsiblesList />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
