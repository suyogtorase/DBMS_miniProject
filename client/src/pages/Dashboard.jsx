import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import { appointmentsAPI, prescriptionsAPI } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    appointments: 0,
    prescriptions: 0,
    upcomingAppointments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [appointmentsRes, prescriptionsRes] = await Promise.all([
        appointmentsAPI.getAll(),
        prescriptionsAPI.getAll()
      ]);

      const appointments = appointmentsRes.data.appointments;
      const prescriptions = prescriptionsRes.data.prescriptions;

      // Calculate upcoming appointments
      const today = new Date();
      const upcomingAppointments = appointments.filter(apt => {
        const appointmentDate = new Date(apt.appointment_date);
        return appointmentDate >= today && apt.status === 'scheduled';
      }).length;

      setStats({
        appointments: appointments.length,
        prescriptions: prescriptions.length,
        upcomingAppointments
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">
        Welcome, {user.firstName} {user.lastName}
      </h1>
      
      <div className="grid">
        <div className="stat-card">
          <div className="stat-number">{stats.appointments}</div>
          <div className="stat-label">Total Appointments</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-number">{stats.prescriptions}</div>
          <div className="stat-label">Total Prescriptions</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-number">{stats.upcomingAppointments}</div>
          <div className="stat-label">Upcoming Appointments</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Quick Actions</h2>
        </div>
        
        <div className="grid">
          {user.role === 'patient' && (
            <>
              <Link to="/book-appointment" className="btn btn-primary">
                Book New Appointment
              </Link>
              <Link to="/medical-history" className="btn btn-secondary">
                View Medical History
              </Link>
            </>
          )}
          
          {user.role === 'doctor' && (
            <>
              <Link to="/create-prescription" className="btn btn-primary">
                Create Prescription
              </Link>
              <Link to="/appointments" className="btn btn-secondary">
                Manage Appointments
              </Link>
            </>
          )}
          
          <Link to="/appointments" className="btn btn-secondary">
            View Appointments
          </Link>
          
          <Link to="/prescriptions" className="btn btn-secondary">
            View Prescriptions
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Recent Activity</h2>
        </div>
        
        <div className="text-center">
          <p>Your recent appointments and prescriptions will appear here.</p>
          <Link to="/appointments" className="btn btn-primary">
            View All Appointments
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
