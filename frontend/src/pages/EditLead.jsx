import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/Loader';

const EditLead = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    source: '',
    status: '',
    assigned_to: '',
    notes: '',
  });

  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeadAndAgents = async () => {
      try {
        setLoading(true);
        setError('');

        // 1. Fetch Lead Details
        const leadRes = await API.get(`/leads/${id}`);
        if (leadRes.data.success) {
          const lead = leadRes.data.data;
          setFormData({
            name: lead.name || '',
            email: lead.email || '',
            phone: lead.phone || '',
            source: lead.source || '',
            status: lead.status || '',
            assigned_to: lead.assigned_to || '',
            notes: lead.notes || '',
          });
        }

        // 2. Fetch Agents (only if user is Admin or Manager)
        if (['Admin', 'Manager'].includes(user.role)) {
          const agentsRes = await API.get('/auth/agents');
          if (agentsRes.data.success) {
            setAgents(agentsRes.data.data);
          }
        }
      } catch (err) {
        console.error('Error fetching edit lead data:', err);
        setError(err.response?.data?.message || 'Failed to retrieve lead data.');
      } finally {
        setLoading(false);
      }
    };

    fetchLeadAndAgents();
  }, [id, user.role]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value === '' ? '' : e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      // Format assigned_to to integer or null
      const submitData = {
        ...formData,
        assigned_to: formData.assigned_to === '' ? null : parseInt(formData.assigned_to),
      };

      const response = await API.put(`/leads/${id}`, submitData);
      if (response.data.success) {
        alert('Lead updated successfully!');
        navigate(`/leads/${id}`);
      }
    } catch (err) {
      console.error('Error updating lead:', err);
      setError(err.response?.data?.message || 'Failed to update lead.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader message="Loading lead details..." />;

  const isAgent = user.role === 'Agent';

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h1 className="fw-bold h2 mb-0">Edit Lead</h1>
              <p className="text-muted small mb-0">
                {isAgent 
                  ? 'Authorized: You can only update Status and Notes.' 
                  : 'Authorized: You have full permissions to edit all fields.'}
              </p>
            </div>
            <Link to={`/leads/${id}`} className="btn btn-outline-secondary btn-sm">
              <i className="bi bi-arrow-left me-1"></i> Back to Details
            </Link>
          </div>

          <div className="card shadow-sm border-0 p-4">
            {error && (
              <div className="alert alert-danger" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="row">
                {/* Name */}
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="name" className="form-label fw-semibold">
                    Full Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isAgent || saving}
                    required
                  />
                </div>

                {/* Email */}
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="email" className="form-label fw-semibold">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isAgent || saving}
                  />
                </div>

                {/* Phone */}
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="phone" className="form-label fw-semibold">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={isAgent || saving}
                  />
                </div>

                {/* Source */}
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="source" className="form-label fw-semibold">
                    Lead Source
                  </label>
                  <select
                    className="form-select"
                    id="source"
                    name="source"
                    value={formData.source}
                    onChange={handleChange}
                    disabled={isAgent || saving}
                    required
                  >
                    <option value="Website">Website</option>
                    <option value="Email">Email</option>
                    <option value="Phone">Phone</option>
                    <option value="Referral">Referral</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Status */}
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="status" className="form-label fw-semibold">
                    Lead Status
                  </label>
                  <select
                    className="form-select"
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Won">Won</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>

                {/* Assigned Agent (Admin/Manager only) */}
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="assigned_to" className="form-label fw-semibold">
                    Assigned Sales Agent
                  </label>
                  {isAgent ? (
                    <input
                      type="text"
                      className="form-control"
                      value={formData.assigned_to ? 'Assigned to You' : 'Unassigned'}
                      disabled
                    />
                  ) : (
                    <select
                      className="form-select"
                      id="assigned_to"
                      name="assigned_to"
                      value={formData.assigned_to}
                      onChange={handleChange}
                      disabled={saving}
                    >
                      <option value="">Unassigned</option>
                      {agents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.name} ({agent.email})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Notes */}
                <div className="col-12 mb-4">
                  <label htmlFor="notes" className="form-label fw-semibold">
                    Notes / Requirements
                  </label>
                  <textarea
                    className="form-control"
                    id="notes"
                    name="notes"
                    rows="4"
                    value={formData.notes}
                    onChange={handleChange}
                    disabled={saving}
                  ></textarea>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <Link to={`/leads/${id}`} className="btn btn-light" disabled={saving}>
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary px-4 fw-semibold"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Saving Changes...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditLead;
