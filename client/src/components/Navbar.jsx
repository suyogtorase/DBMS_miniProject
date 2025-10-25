import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/dashboard" className="navbar-brand">
            Hospital Management System
          </Link>
          
          <ul className="navbar-nav">
            <li>
              <Link to="/dashboard">Dashboard</Link>
            </li>
            
            {user?.role === 'patient' && (
              <>
                <li>
                  <Link to="/book-appointment">Book Appointment</Link>
                </li>
                <li>
                  <Link to="/medical-history">Medical History</Link>
                </li>
              </>
            )}
            
            {user?.role === 'doctor' && (
              <>
                <li>
                  <Link to="/create-prescription">Create Prescription</Link>
                </li>
              </>
            )}
            
            <li>
              <Link to="/appointments">Appointments</Link>
            </li>
            
            <li>
              <Link to="/prescriptions">Prescriptions</Link>
            </li>
            
            <li>
              <Link to="/profile">Profile</Link>
            </li>
            
            <li>
              <button 
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ marginLeft: '10px' }}
              >
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
