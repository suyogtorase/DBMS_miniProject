# Hospital Management System

A comprehensive hospital management system built with the PERN stack (PostgreSQL, Express.js, React.js, Node.js) using Neon database.

## Features

- **User Authentication**: Separate login systems for doctors and patients
- **Appointment Booking**: Patients can book appointments with specific doctors
- **Prescription Management**: Doctors can prescribe medicines and store prescription history
- **Medical History**: Patients can view their medical history and prescriptions
- **Database Integration**: Uses Neon PostgreSQL database for data persistence

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: React.js
- **Database**: PostgreSQL (Neon)
- **Authentication**: JWT tokens
- **Styling**: CSS3 with modern UI components

## Project Structure

```
hospital-management-system/
├── server/                 # Backend Express.js application
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Authentication and validation middleware
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── config/            # Database configuration
│   └── index.js           # Server entry point
├── client/                # Frontend React.js application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── context/       # React context for state management
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Neon PostgreSQL database account

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm run install-all
   ```

3. Set up environment variables:
   - Copy `.env.example` to `.env` in the server directory
   - Add your Neon database connection string

4. Start the development servers:
   ```bash
   npm run dev
   ```

This will start both the backend server (port 5000) and frontend development server (port 3000).

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (doctor/patient)
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Appointments
- `GET /api/appointments` - Get appointments
- `POST /api/appointments` - Create new appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Prescriptions
- `GET /api/prescriptions` - Get prescriptions
- `POST /api/prescriptions` - Create new prescription
- `GET /api/prescriptions/patient/:patientId` - Get patient's prescriptions

## Database Schema

The system uses the following main tables:
- `users` - Stores doctor and patient information
- `appointments` - Stores appointment bookings
- `prescriptions` - Stores prescription data
- `medicines` - Stores medicine information

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
