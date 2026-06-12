import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

const CreateLead = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    source: 'Website',
    status: 'New',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEnrich = async () => {
    setError('');
    setSuccess('');
    setEnriching(true);

    try {
      const response = await API.get('/utils/enrich-lead');
      if (response.data.success) {
        const enriched = response.data.data;
        setFormData({
          name: enriched.name,
          email: enriched.email,
          phone: enriched.phone,
          source: enriched.source,
          status: 'New',
          notes: enriched.notes,
        });
        setSuccess('Lead data successfully enriched from external API!');
      }
    } catch (err) {
      console.error('Error enriching lead data:', err);
      setError(err.response?.data?.message || 'Failed to enrich lead data from external API.');
    } finally {
      setEnriching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic validation
    if (!formData.name.trim() || !formData.source) {
      setError('Please provide at least a Name and a Source.');
      return;
    }

    setLoading(true);

    try {
      const response = await API.post('/leads', formData);
      if (response.data.success) {
        const lead = response.data.data;
        const agentName = response.data.assignedAgent?.name || 'an Agent';
        alert(`Lead successfully created! Assigned to: ${agentName}`);
        navigate('/leads');
      }
    } catch (err) {
      console.error('Error creating lead:', err);
      setError(err.response?.data?.message || 'Failed to create lead.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h1 className="fw-bold h2 mb-0">Create Lead</h1>
            <Link to="/leads" className="btn btn-outline-secondary btn-sm">
              <i className="bi bi-arrow-left me-1"></i> Back to List
            </Link>
          </div>

          <div className="card shadow-sm border-0 p-4">
            {error && (
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success alert-dismissible fade show" role="alert">
                <i className="bi bi-check-circle-fill me-2"></i>
                {success}
              </div>
            )}

            {/* API Enrichment Alert Banner */}
            <div className="bg-light border rounded p-3 mb-4 d-flex justify-content-between align-items-center">
              <div>
                <h6 className="fw-bold mb-1">Need demo data?</h6>
                <p className="text-muted small mb-0">
                  Enrich lead fields automatically by fetching a profile from the external RandomUser API.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline-primary fw-semibold btn-sm"
                onClick={handleEnrich}
                disabled={enriching || loading}
              >
                {enriching ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                    Enriching...
                  </>
                ) : (
                  <>
                    <i className="bi bi-magic me-1"></i> Auto-fill fields
                  </>
                )}
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row">
                {/* Name */}
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="name" className="form-label fw-semibold">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. John Doe"
                    required
                    disabled={loading || enriching}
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
                    placeholder="e.g. john.doe@example.com"
                    disabled={loading || enriching}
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
                    placeholder="e.g. +1 555-0199"
                    disabled={loading || enriching}
                  />
                </div>

                {/* Source */}
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="source" className="form-label fw-semibold">
                    Lead Source *
                  </label>
                  <select
                    className="form-select"
                    id="source"
                    name="source"
                    value={formData.source}
                    onChange={handleChange}
                    required
                    disabled={loading || enriching}
                  >
                    <option value="Website">Website</option>
                    <option value="Email">Email</option>
                    <option value="Phone">Phone</option>
                    <option value="Referral">Referral</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Status */}
                <div className="col-12 mb-3">
                  <label htmlFor="status" className="form-label fw-semibold">
                    Lead Status
                  </label>
                  <select
                    className="form-select"
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    disabled={loading || enriching}
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Won">Won</option>
                    <option value="Lost">Lost</option>
                  </select>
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
                    placeholder="Write initial thoughts, deal size, or client requirements..."
                    disabled={loading || enriching}
                  ></textarea>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <Link to="/leads" className="btn btn-light" disabled={loading || enriching}>
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary px-4 fw-semibold"
                  disabled={loading || enriching}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Saving & Assigning...
                    </>
                  ) : (
                    'Save Lead'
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

export default CreateLead;
