import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import { appointmentsAPI } from '../services/api';

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await appointmentsAPI.getAll();
      setAppointments(response.data.appointments);
    } catch (err) {
      setError('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      await appointmentsAPI.update(appointmentId, { status: newStatus });
      fetchAppointments(); // Refresh the list
    } catch (err) {
      setError('Failed to update appointment status');
    }
  };

  const handleCancel = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await appointmentsAPI.cancel(appointmentId);
        fetchAppointments(); // Refresh the list
      } catch (err) {
        setError('Failed to cancel appointment');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      scheduled: 'btn-success',
      completed: 'btn-secondary',
      cancelled: 'btn-danger'
    };
    
    return (
      <span className={`btn ${statusClasses[status]} btn-sm`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading appointments...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center">
        <h1 className="page-title">Appointments</h1>
        {user.role === 'patient' && (
          <Link to="/book-appointment" className="btn btn-primary">
            Book New Appointment
          </Link>
        )}
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {appointments.length === 0 ? (
        <div className="empty-state">
          <h3>No appointments found</h3>
          <p>You don't have any appointments yet.</p>
          {user.role === 'patient' && (
            <Link to="/book-appointment" className="btn btn-primary">
              Book Your First Appointment
            </Link>
          )}
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                {user.role === 'patient' ? (
                  <>
                    <th>Doctor</th>
                    <th>Specialization</th>
                  </>
                ) : (
                  <>
                    <th>Patient</th>
                    <th>Contact</th>
                  </>
                )}
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td>{formatDate(appointment.appointment_date)}</td>
                  <td>{formatTime(appointment.appointment_time)}</td>
                  {user.role === 'patient' ? (
                    <>
                      <td>
                        {appointment.doctor_first_name} {appointment.doctor_last_name}
                      </td>
                      <td>{appointment.specialization}</td>
                    </>
                  ) : (
                    <>
                      <td>
                        {appointment.patient_first_name} {appointment.patient_last_name}
                      </td>
                      <td>{appointment.patient_email}</td>
                    </>
                  )}
                  <td>{appointment.reason || 'General consultation'}</td>
                  <td>{getStatusBadge(appointment.status)}</td>
                  <td>
                    <div className="d-flex gap-2">
                      {user.role === 'doctor' && appointment.status === 'scheduled' && (
                        <button
                          onClick={() => handleStatusUpdate(appointment.id, 'completed')}
                          className="btn btn-success btn-sm"
                        >
                          Complete
                        </button>
                      )}
                      {appointment.status === 'scheduled' && (
                        <button
                          onClick={() => handleCancel(appointment.id)}
                          className="btn btn-danger btn-sm"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Appointments;
