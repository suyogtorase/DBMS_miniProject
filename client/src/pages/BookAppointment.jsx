import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { doctorsAPI, appointmentsAPI } from '../services/api';

const BookAppointment = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({
    doctorId: '',
    appointmentDate: '',
    appointmentTime: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await doctorsAPI.getAll();
      setDoctors(response.data.doctors);
    } catch (err) {
      setError('Failed to fetch doctors');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await appointmentsAPI.create(formData);
      setSuccess('Appointment booked successfully!');
      setFormData({
        doctorId: '',
        appointmentDate: '',
        appointmentTime: '',
        reason: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3); // 3 months from now
    return maxDate.toISOString().split('T')[0];
  };

  return (
    <div className="container">
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 className="page-title">Book Appointment</h1>
        
        <div className="card">
          <div className="card-header">
            <h2>Select Doctor and Time</h2>
          </div>
          
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}
            
            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="doctorId">Select Doctor</label>
              <select
                id="doctorId"
                name="doctorId"
                className="form-control"
                value={formData.doctorId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a doctor...</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    Dr. {doctor.first_name} {doctor.last_name} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="appointmentDate">Appointment Date</label>
                <input
                  type="date"
                  id="appointmentDate"
                  name="appointmentDate"
                  className="form-control"
                  value={formData.appointmentDate}
                  onChange={handleChange}
                  min={getMinDate()}
                  max={getMaxDate()}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="appointmentTime">Appointment Time</label>
                <input
                  type="time"
                  id="appointmentTime"
                  name="appointmentTime"
                  className="form-control"
                  value={formData.appointmentTime}
                  onChange={handleChange}
                  min="09:00"
                  max="17:00"
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="reason">Reason for Visit</label>
              <textarea
                id="reason"
                name="reason"
                className="form-control"
                value={formData.reason}
                onChange={handleChange}
                rows="3"
                placeholder="Describe your symptoms or reason for the appointment..."
              />
            </div>
            
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Booking Appointment...' : 'Book Appointment'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Available Doctors</h3>
          </div>
          
          <div className="grid">
            {doctors.map((doctor) => (
              <div key={doctor.id} className="stat-card">
                <h4>Dr. {doctor.first_name} {doctor.last_name}</h4>
                <p><strong>Specialization:</strong> {doctor.specialization}</p>
                <p><strong>Email:</strong> {doctor.email}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
