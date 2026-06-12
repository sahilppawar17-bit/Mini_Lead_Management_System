import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/Loader';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await API.get('/leads/dashboard');
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError('Failed to fetch dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <Loader message="Analyzing lead data..." />;

  if (error) {
    return (
      <div className="container my-4">
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
      </div>
    );
  }

  // Get total unassigned (for managers) or simple math
  const totalLeads = stats.totalLeads || 0;
  const assignedLeads = stats.assignedLeads || 0;
  const unassignedLeads = Math.max(0, totalLeads - assignedLeads);

  const statusMap = stats.leadsByStatus || {};
  const statuses = ['New', 'Contacted', 'Qualified', 'Won', 'Lost'];

  return (
    <div className="container my-4">
      {/* Title */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold h2 mb-1">Dashboard</h1>
          <p className="text-muted mb-0">
            {user.role === 'Agent' 
              ? 'Real-time overview of your assigned leads' 
              : 'Enterprise analytics and lead monitoring dashboard'}
          </p>
        </div>
        {['Admin', 'Manager'].includes(user.role) && (
          <Link to="/leads/new" className="btn btn-primary">
            <i className="bi bi-plus-circle me-1"></i> Create Lead
          </Link>
        )}
      </div>

      {/* Scoped Alert for Agents */}
      {user.role === 'Agent' && (
        <div className="alert alert-info py-2" role="alert">
          <i className="bi bi-info-circle-fill me-2"></i>
          Statistics shown below are filtered to leads assigned specifically to you.
        </div>
      )}

      {/* Cards Row */}
      <div className="row g-3 mb-4">
        {/* Total Leads Card */}
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 bg-primary text-white h-100 p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-white-50 text-uppercase fw-semibold mb-1 small">Total Leads</p>
                <h2 className="display-5 fw-bold mb-0">{totalLeads}</h2>
              </div>
              <div className="fs-1 opacity-50">
                <i className="bi bi-people-fill"></i>
              </div>
            </div>
            <div className="mt-3">
              <Link to="/leads" className="text-white-50 text-decoration-none small">
                View All Leads <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Assigned Leads Card */}
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 bg-success text-white h-100 p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-white-50 text-uppercase fw-semibold mb-1 small">Assigned Leads</p>
                <h2 className="display-5 fw-bold mb-0">{assignedLeads}</h2>
              </div>
              <div className="fs-1 opacity-50">
                <i className="bi bi-person-check-fill"></i>
              </div>
            </div>
            <div className="mt-3 text-white-50 small">
              {user.role === 'Agent' ? '100% of your current database' : `${Math.round((assignedLeads / (totalLeads || 1)) * 100)}% of total database`}
            </div>
          </div>
        </div>

        {/* Unassigned Leads Card */}
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 bg-warning text-white h-100 p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-white-50 text-uppercase fw-semibold mb-1 small">Unassigned Leads</p>
                <h2 className="display-5 fw-bold mb-0">{unassignedLeads}</h2>
              </div>
              <div className="fs-1 opacity-50">
                <i className="bi bi-person-dash-fill"></i>
              </div>
            </div>
            <div className="mt-3 text-white-50 small">
              {user.role === 'Agent' ? 'No action required' : 'Requires manual assignments'}
            </div>
          </div>
        </div>
      </div>

      {/* Leads By Status Section */}
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <div className="card shadow-sm border-0 p-4 h-100">
            <h5 className="card-title fw-bold mb-4">Leads by Status</h5>
            
            {statuses.map(status => {
              const count = statusMap[status] || 0;
              const pct = totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;
              
              // Define dynamic colors
              let colorClass = 'bg-secondary';
              if (status === 'New') colorClass = 'bg-info';
              if (status === 'Contacted') colorClass = 'bg-primary';
              if (status === 'Qualified') colorClass = 'bg-warning';
              if (status === 'Won') colorClass = 'bg-success';
              if (status === 'Lost') colorClass = 'bg-danger';

              return (
                <div key={status} className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-semibold small">{status}</span>
                    <span className="text-muted small fw-semibold">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="progress" style={{ height: '8px' }}>
                    <div
                      className={`progress-bar ${colorClass}`}
                      role="progressbar"
                      style={{ width: `${pct}%` }}
                      aria-valuenow={pct}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card shadow-sm border-0 p-4 h-100 bg-light">
            <h5 className="card-title fw-bold mb-3">System Actions</h5>
            <p className="text-muted small mb-4">
              Quick links to manage lead lifecycle, update records, and run round-robin sales distribution.
            </p>
            <div className="d-grid gap-2">
              <Link to="/leads" className="btn btn-outline-dark text-start py-3">
                <i className="bi bi-list-task me-2"></i>
                <strong>Browse Database</strong>
                <div className="text-muted small">Search, sort, filter, and paginate records</div>
              </Link>
              {['Admin', 'Manager'].includes(user.role) && (
                <Link to="/leads/new" className="btn btn-outline-dark text-start py-3">
                  <i className="bi bi-person-plus-fill me-2"></i>
                  <strong>Create & Auto-Assign Lead</strong>
                  <div className="text-muted small">Triggers the auto round-robin router</div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
