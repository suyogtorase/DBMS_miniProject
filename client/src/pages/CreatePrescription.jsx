import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { appointmentsAPI, prescriptionsAPI } from '../services/api';

const CreatePrescription = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [formData, setFormData] = useState({
    patientId: '',
    appointmentId: '',
    diagnosis: '',
    symptoms: '',
    medicines: [{ name: '', dosage: '', instructions: '' }],
    instructions: '',
    followUpDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPatients();
    fetchAppointments();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await appointmentsAPI.getAll();
      const uniquePatients = response.data.appointments.reduce((acc, appointment) => {
        const patient = {
          id: appointment.patient_id,
          name: `${appointment.patient_first_name} ${appointment.patient_last_name}`,
          email: appointment.patient_email
        };
        
        if (!acc.find(p => p.id === patient.id)) {
          acc.push(patient);
        }
        return acc;
      }, []);
      
      setPatients(uniquePatients);
    } catch (err) {
      setError('Failed to fetch patients');
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await appointmentsAPI.getAll();
      setAppointments(response.data.appointments.filter(apt => apt.status === 'completed'));
    } catch (err) {
      setError('Failed to fetch appointments');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleMedicineChange = (index, field, value) => {
    const newMedicines = [...formData.medicines];
    newMedicines[index][field] = value;
    setFormData({
      ...formData,
      medicines: newMedicines
    });
  };

  const addMedicine = () => {
    setFormData({
      ...formData,
      medicines: [...formData.medicines, { name: '', dosage: '', instructions: '' }]
    });
  };

  const removeMedicine = (index) => {
    if (formData.medicines.length > 1) {
      const newMedicines = formData.medicines.filter((_, i) => i !== index);
      setFormData({
        ...formData,
        medicines: newMedicines
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validate medicines
    const validMedicines = formData.medicines.filter(med => med.name && med.dosage);
    if (validMedicines.length === 0) {
      setError('Please add at least one medicine');
      setLoading(false);
      return;
    }

    try {
      const prescriptionData = {
        ...formData,
        medicines: validMedicines,
        appointmentId: formData.appointmentId || null
      };

      await prescriptionsAPI.create(prescriptionData);
      setSuccess('Prescription created successfully!');
      setFormData({
        patientId: '',
        appointmentId: '',
        diagnosis: '',
        symptoms: '',
        medicines: [{ name: '', dosage: '', instructions: '' }],
        instructions: '',
        followUpDate: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create prescription');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="container">
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 className="page-title">Create Prescription</h1>
        
        <div className="card">
          <div className="card-header">
            <h2>Prescription Details</h2>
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
              <label htmlFor="patientId">Select Patient</label>
              <select
                id="patientId"
                name="patientId"
                className="form-control"
                value={formData.patientId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a patient...</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} ({patient.email})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="appointmentId">Related Appointment (Optional)</label>
              <select
                id="appointmentId"
                name="appointmentId"
                className="form-control"
                value={formData.appointmentId}
                onChange={handleChange}
              >
                <option value="">No specific appointment</option>
                {appointments
                  .filter(apt => apt.patient_id == formData.patientId)
                  .map((appointment) => (
                    <option key={appointment.id} value={appointment.id}>
                      {new Date(appointment.appointment_date).toLocaleDateString()} - {appointment.reason || 'General consultation'}
                    </option>
                  ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="diagnosis">Diagnosis</label>
              <textarea
                id="diagnosis"
                name="diagnosis"
                className="form-control"
                value={formData.diagnosis}
                onChange={handleChange}
                rows="3"
                required
                placeholder="Enter the diagnosis..."
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="symptoms">Symptoms</label>
              <textarea
                id="symptoms"
                name="symptoms"
                className="form-control"
                value={formData.symptoms}
                onChange={handleChange}
                rows="3"
                placeholder="Describe the symptoms..."
              />
            </div>
            
            <div className="form-group">
              <label>Medicines</label>
              {formData.medicines.map((medicine, index) => (
                <div key={index} className="medicine-item">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Medicine Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={medicine.name}
                        onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                        placeholder="Medicine name"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Dosage</label>
                      <input
                        type="text"
                        className="form-control"
                        value={medicine.dosage}
                        onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                        placeholder="e.g., 500mg twice daily"
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Instructions</label>
                    <input
                      type="text"
                      className="form-control"
                      value={medicine.instructions}
                      onChange={(e) => handleMedicineChange(index, 'instructions', e.target.value)}
                      placeholder="Special instructions for this medicine"
                    />
                  </div>
                  {formData.medicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedicine(index)}
                      className="btn btn-danger btn-sm"
                    >
                      Remove Medicine
                    </button>
                  )}
                </div>
              ))}
              
              <button
                type="button"
                onClick={addMedicine}
                className="btn btn-secondary"
              >
                Add Another Medicine
              </button>
            </div>
            
            <div className="form-group">
              <label htmlFor="instructions">General Instructions</label>
              <textarea
                id="instructions"
                name="instructions"
                className="form-control"
                value={formData.instructions}
                onChange={handleChange}
                rows="3"
                placeholder="General instructions for the patient..."
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="followUpDate">Follow-up Date</label>
              <input
                type="date"
                id="followUpDate"
                name="followUpDate"
                className="form-control"
                value={formData.followUpDate}
                onChange={handleChange}
                min={getMinDate()}
              />
            </div>
            
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Creating Prescription...' : 'Create Prescription'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePrescription;
