import React from 'react';
import { useAuth } from '../App';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <h1 className="page-title">Profile</h1>
      
      <div className="card">
        <div className="card-header">
          <h2>User Information</h2>
        </div>
        
        <div className="grid">
          <div className="stat-card">
            <h4>Personal Details</h4>
            <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Role:</strong> {user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
          </div>
          
          {user.role === 'doctor' && user.specialization && (
            <div className="stat-card">
              <h4>Professional Details</h4>
              <p><strong>Specialization:</strong> {user.specialization}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
