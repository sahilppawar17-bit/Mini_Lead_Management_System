import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/Loader';

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLeadDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get(`/leads/${id}`);
      if (response.data.success) {
        setLead(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching lead details:', err);
      setError(err.response?.data?.message || 'Failed to retrieve lead details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadDetails();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete lead: "${lead.name}"?`)) {
      return;
    }

    try {
      const response = await API.delete(`/leads/${id}`);
      if (response.data.success) {
        alert(response.data.message);
        navigate('/leads');
      }
    } catch (err) {
      console.error('Error deleting lead:', err);
      alert(err.response?.data?.message || 'Failed to delete lead.');
    }
  };

  if (loading) return <Loader message="Retrieving lead file..." />;

  if (error) {
    return (
      <div className="container my-4">
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
        <Link to="/leads" className="btn btn-secondary">
          <i className="bi bi-arrow-left me-1"></i> Back to Listing
        </Link>
      </div>
    );
  }

  // Status Badge Class Helper
  const getStatusBadgeClass = (statusVal) => {
    switch (statusVal) {
      case 'New': return 'bg-info text-dark';
      case 'Contacted': return 'bg-primary';
      case 'Qualified': return 'bg-warning text-dark';
      case 'Won': return 'bg-success';
      case 'Lost': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  // Activity Log icon/color helper
  const getActionStyle = (action) => {
    switch (action) {
      case 'Lead Created': return { icon: 'bi-plus-circle-fill', color: 'text-success' };
      case 'Lead Assigned': return { icon: 'bi-person-check-fill', color: 'text-info' };
      case 'Status Changed': return { icon: 'bi-flag-fill', color: 'text-warning' };
      case 'Lead Updated': return { icon: 'bi-pencil-fill', color: 'text-primary' };
      default: return { icon: 'bi-info-circle-fill', color: 'text-secondary' };
    }
  };

  return (
    <div className="container my-4">
      {/* Top Header Buttons */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Link to="/leads" className="text-decoration-none text-muted small">
            <i className="bi bi-arrow-left me-1"></i> Back to Leads
          </Link>
          <h1 className="fw-bold h2 mt-1 mb-0">{lead.name}</h1>
        </div>
        <div className="d-flex gap-2">
          <Link to={`/leads/${id}/edit`} className="btn btn-primary">
            <i className="bi bi-pencil-fill me-1"></i> Edit Lead
          </Link>
          {['Admin', 'Manager'].includes(user.role) && (
            <button className="btn btn-danger" onClick={handleDelete}>
              <i className="bi bi-trash-fill me-1"></i> Delete
            </button>
          )}
        </div>
      </div>

      <div className="row g-4">
        {/* Left column - Lead details card */}
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm border-0 p-4 mb-4">
            <h5 className="fw-bold mb-4 border-bottom pb-2">Lead Information</h5>

            <div className="row g-3">
              {/* Email */}
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Email Address</span>
                <span className="fw-semibold">{lead.email || 'N/A'}</span>
              </div>

              {/* Phone */}
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Phone Number</span>
                <span className="fw-semibold">{lead.phone || 'N/A'}</span>
              </div>

              {/* Source */}
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Lead Source</span>
                <span className="badge bg-light text-dark border mt-1">{lead.source}</span>
              </div>

              {/* Status */}
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Lead Status</span>
                <span className={`badge ${getStatusBadgeClass(lead.status)} mt-1`}>{lead.status}</span>
              </div>

              {/* Assigned Agent */}
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Assigned Representative</span>
                <span className="fw-semibold mt-1 d-block">
                  {lead.agent_name ? (
                    <>
                      <i className="bi bi-person-badge-fill text-primary me-2"></i>
                      {lead.agent_name}
                    </>
                  ) : (
                    <span className="text-muted italic">Unassigned</span>
                  )}
                </span>
              </div>

              {/* Timestamps */}
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Created At</span>
                <span className="text-muted small">{new Date(lead.created_at).toLocaleString()}</span>
              </div>
            </div>

            {/* Notes Section */}
            <div className="mt-4 pt-3 border-top">
              <h6 className="fw-bold">Notes & Requirements</h6>
              <div 
                className="bg-light p-3 rounded text-secondary border-start border-4 border-primary" 
                style={{ whiteSpace: 'pre-wrap', minHeight: '80px' }}
              >
                {lead.notes || 'No notes added for this lead.'}
              </div>
            </div>
          </div>
        </div>

        {/* Right column - Activity Logs Timeline */}
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm border-0 p-4">
            <h5 className="fw-bold mb-4 border-bottom pb-2">Activity Timeline</h5>

            {lead.logs && lead.logs.length > 0 ? (
              <div className="timeline-container ps-2">
                {lead.logs.map((log, index) => {
                  const style = getActionStyle(log.action);
                  return (
                    <div key={log.id} className="d-flex mb-3 position-relative">
                      {/* Timeline Line */}
                      {index !== lead.logs.length - 1 && (
                        <div 
                          className="position-absolute bg-light" 
                          style={{ left: '9px', top: '24px', bottom: '-20px', width: '2px', zIndex: 1 }}
                        ></div>
                      )}

                      {/* Timeline Icon */}
                      <div className="me-3" style={{ zIndex: 2 }}>
                        <i className={`bi ${style.icon} ${style.color} bg-white rounded-circle fs-5`}></i>
                      </div>

                      {/* Timeline Content */}
                      <div>
                        <span className="fw-bold d-block text-dark small">{log.action}</span>
                        <p className="text-muted mb-1 small">{log.description}</p>
                        <div className="d-flex gap-2 align-items-center">
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                            <i className="bi bi-clock me-1"></i>
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                          <span className="badge bg-light text-dark text-muted" style={{ fontSize: '0.70rem' }}>
                            By: {log.user_name || 'System'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted small text-center my-4">No activities logged yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetails;
