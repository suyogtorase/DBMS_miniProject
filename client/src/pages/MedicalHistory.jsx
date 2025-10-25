import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { prescriptionsAPI } from '../services/api';

const MedicalHistory = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMedicalHistory();
  }, []);

  const fetchMedicalHistory = async () => {
    try {
      const response = await prescriptionsAPI.getAll();
      setPrescriptions(response.data.prescriptions);
    } catch (err) {
      setError('Failed to fetch medical history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const renderMedicines = (medicines) => {
    if (!medicines || medicines.length === 0) return 'No medicines prescribed';
    
    return medicines.map((medicine, index) => (
      <div key={index} className="medicine-item">
        <h4>{medicine.name}</h4>
        <p><strong>Dosage:</strong> {medicine.dosage}</p>
        {medicine.instructions && (
          <p><strong>Instructions:</strong> {medicine.instructions}</p>
        )}
      </div>
    ));
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading medical history...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Medical History</h1>
      
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {prescriptions.length === 0 ? (
        <div className="empty-state">
          <h3>No medical history found</h3>
          <p>You don't have any prescriptions in your medical history yet.</p>
        </div>
      ) : (
        <div className="grid">
          {prescriptions.map((prescription) => (
            <div key={prescription.id} className="card">
              <div className="card-header">
                <div className="d-flex justify-content-between align-items-center">
                  <h3>Prescription #{prescription.id}</h3>
                  <span className="text-muted">
                    {formatDate(prescription.created_at)}
                  </span>
                </div>
              </div>
              
              <div className="mb-3">
                <h4>Diagnosis</h4>
                <p>{prescription.diagnosis}</p>
              </div>
              
              {prescription.symptoms && (
                <div className="mb-3">
                  <h4>Symptoms</h4>
                  <p>{prescription.symptoms}</p>
                </div>
              )}
              
              <div className="mb-3">
                <h4>Medicines Prescribed</h4>
                {renderMedicines(prescription.medicines)}
              </div>
              
              {prescription.instructions && (
                <div className="mb-3">
                  <h4>General Instructions</h4>
                  <p>{prescription.instructions}</p>
                </div>
              )}
              
              {prescription.follow_up_date && (
                <div className="mb-3">
                  <h4>Follow-up Date</h4>
                  <p>{formatDate(prescription.follow_up_date)}</p>
                </div>
              )}
              
              <div className="text-muted">
                <small>
                  Prescribed by: Dr. {prescription.doctor_first_name} {prescription.doctor_last_name}
                  {prescription.specialization && ` (${prescription.specialization})`}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicalHistory;
