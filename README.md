# Sensor Calibration Portal

A full-stack web application for managing sensor calibration data, built with Node.js/Express backend and React frontend.

## Project Structure

```
sensor_calibration/
├── backend/                 # Express API server
│   ├── config/             # Database configuration
│   ├── routes/             # API routes
│   ├── .env.example        # Environment variables template
│   ├── package.json
│   └── server.js           # Main server file
│
└── frontend/               # React application
    ├── public/
    ├── src/
    │   ├── pages/          # Page components
    │   ├── services/       # API service layer
    │   ├── App.js
    │   └── index.js
    └── package.json
```

## Features

- **Sensor Management**: Register and track sensors with serial numbers, types, manufacturers
- **Calibration Reports**: Full calibration report creation with:
  - Basic information (date, testing level, status)
  - Ambient conditions (temperature, humidity, pressure)
  - Calibration coefficients (as received and new)
  - Measurement data points
  - References and citations
- **Lab Equipment**: Manage test equipment with calibration tracking
- **Personnel**: Track responsible personnel (authors, reviewers, approvers)
- **Status Workflow**: Draft → In Progress → Completed → Approved → Archived

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE sensor_calibration;
```

2. Run the SQL schema file (provided separately) to create all tables and indexes

## Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from the template:
```bash
copy .env.example .env
```

4. Edit `.env` file with your database credentials:
```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sensor_calibration
DB_USER=postgres
DB_PASSWORD=your_password_here
```

5. Start the backend server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

## Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will open in your browser at `http://localhost:3000`

## API Endpoints

### Sensors
- `GET /api/sensors` - Get all sensors
- `GET /api/sensors/:id` - Get sensor by ID
- `POST /api/sensors` - Create new sensor
- `PUT /api/sensors/:id` - Update sensor
- `DELETE /api/sensors/:id` - Delete sensor

### Calibration Reports
- `GET /api/calibration-reports` - Get all reports
- `GET /api/calibration-reports/:id` - Get report with full details
- `POST /api/calibration-reports` - Create new report
- `PUT /api/calibration-reports/:id` - Update report
- `DELETE /api/calibration-reports/:id` - Delete report

### Lab Equipment
- `GET /api/lab-equipment` - Get all equipment
- `POST /api/lab-equipment` - Create new equipment
- `PUT /api/lab-equipment/:id` - Update equipment
- `DELETE /api/lab-equipment/:id` - Delete equipment

### Responsibles
- `GET /api/responsibles` - Get all personnel
- `POST /api/responsibles` - Create new person
- `PUT /api/responsibles/:id` - Update person
- `DELETE /api/responsibles/:id` - Delete person

### Calibration Coefficients
- `GET /api/calibration-coefficients/report/:reportId` - Get coefficients for a report
- `POST /api/calibration-coefficients` - Create coefficients
- `PUT /api/calibration-coefficients/:id` - Update coefficients
- `DELETE /api/calibration-coefficients/:id` - Delete coefficients

### Calibration Measurements
- `GET /api/calibration-measurements/report/:reportId` - Get measurements for a report
- `POST /api/calibration-measurements` - Create single measurement
- `POST /api/calibration-measurements/bulk` - Create multiple measurements
- `PUT /api/calibration-measurements/:id` - Update measurement
- `DELETE /api/calibration-measurements/:id` - Delete measurement

### Report References
- `GET /api/report-references/report/:reportId` - Get references for a report
- `POST /api/report-references` - Create reference
- `PUT /api/report-references/:id` - Update reference
- `DELETE /api/report-references/:id` - Delete reference

## Usage

1. **Add Sensors**: Start by registering your sensors in the system
2. **Register Personnel**: Add the people responsible for calibrations
3. **Add Lab Equipment**: Register the equipment used for testing
4. **Create Calibration Reports**: 
   - Select a sensor
   - Fill in basic information and ambient conditions
   - Add calibration coefficients (as received and new)
   - Enter measurement data points
   - Add references
   - Set status and save

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm start  # React hot-reload enabled
```

## Production Build

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
```

The build output will be in the `frontend/build` directory.

## Technologies Used

### Backend
- Node.js
- Express.js
- PostgreSQL (pg library)
- CORS
- Helmet (security)
- Morgan (logging)

### Frontend
- React 18
- React Router v6
- Axios
- CSS3

## License

This project is proprietary software for OGS (Istituto Nazionale di Oceanografia e di Geofisica Sperimentale).
