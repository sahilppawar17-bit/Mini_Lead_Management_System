import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import Loader from '../components/Loader';

const LeadListing = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering & Pagination State
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [sort, setSort] = useState({ sortBy: 'created_at', order: 'DESC' });
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalItems: 0, totalPages: 0 });

  const { user } = useContext(AuthContext);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {
        page,
        limit,
        sortBy: sort.sortBy,
        order: sort.order,
      };

      if (search) params.search = search;
      if (status) params.status = status;
      if (source) params.source = source;

      const response = await API.get('/leads', { params });
      
      if (response.data.success) {
        setLeads(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError('Failed to retrieve leads from the server.');
    } finally {
      setLoading(false);
    }
  };

  // Trigger load when parameters change
  useEffect(() => {
    fetchLeads();
  }, [page, search, status, source, sort]);

  // Handle Search submit
  const handleSearch = (keyword) => {
    setSearch(keyword);
    setPage(1); // reset page on search
  };

  // Handle dropdown filters change
  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1);
  };

  const handleSourceChange = (e) => {
    setSource(e.target.value);
    setPage(1);
  };

  // Handle table header sorting click
  const handleSort = (sortBy, order) => {
    setSort({ sortBy, order });
  };

  // Handle page button click
  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  // Handle lead deletion
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete lead: "${name}"?`)) {
      return;
    }

    try {
      const response = await API.delete(`/leads/${id}`);
      if (response.data.success) {
        alert(response.data.message);
        fetchLeads(); // refresh
      }
    } catch (err) {
      console.error('Error deleting lead:', err);
      alert(err.response?.data?.message || 'Failed to delete lead.');
    }
  };

  // Table Headers definition
  const tableHeaders = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Phone', sortable: false },
    { key: 'source', label: 'Source', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'assigned_to', label: 'Assigned Agent', sortable: true },
    { key: 'created_at', label: 'Created At', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false },
  ];

  // Helper for status classes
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

  const renderLeadRow = (lead) => {
    return (
      <tr key={lead.id}>
        <td>
          <div className="fw-semibold">{lead.name}</div>
        </td>
        <td>{lead.email || <span className="text-muted small">N/A</span>}</td>
        <td>{lead.phone || <span className="text-muted small">N/A</span>}</td>
        <td>
          <span className="badge bg-light text-dark border">{lead.source}</span>
        </td>
        <td>
          <span className={`badge ${getStatusBadgeClass(lead.status)}`}>{lead.status}</span>
        </td>
        <td>
          {lead.agent_name ? (
            <span className="text-dark">
              <i className="bi bi-person me-1"></i>
              {lead.agent_name}
            </span>
          ) : (
            <span className="text-muted small">Unassigned</span>
          )}
        </td>
        <td className="small text-muted">
          {new Date(lead.created_at).toLocaleString()}
        </td>
        <td>
          <div className="btn-group btn-group-sm">
            <Link to={`/leads/${lead.id}`} className="btn btn-outline-secondary" title="View details">
              <i className="bi bi-eye-fill"></i>
            </Link>
            <Link to={`/leads/${lead.id}/edit`} className="btn btn-outline-primary" title="Edit lead">
              <i className="bi bi-pencil-fill"></i>
            </Link>
            {['Admin', 'Manager'].includes(user.role) && (
              <button
                className="btn btn-outline-danger"
                onClick={() => handleDelete(lead.id, lead.name)}
                title="Delete lead"
              >
                <i className="bi bi-trash-fill"></i>
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="container my-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold h2 mb-1">Leads Database</h1>
          <p className="text-muted mb-0">Browse and search incoming leads</p>
        </div>
        {['Admin', 'Manager'].includes(user.role) && (
          <Link to="/leads/new" className="btn btn-primary">
            <i className="bi bi-person-plus-fill me-1"></i> New Lead
          </Link>
        )}
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
      )}

      {/* Filter and Search Panel */}
      <div className="card shadow-sm border-0 p-3 mb-4 bg-light">
        <div className="row g-3">
          {/* Search Bar */}
          <div className="col-12 col-lg-6">
            <SearchBar onSearch={handleSearch} initialValue={search} />
          </div>

          {/* Status Filter */}
          <div className="col-6 col-lg-3">
            <select className="form-select" value={status} onChange={handleStatusChange}>
              <option value="">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
            </select>
          </div>

          {/* Source Filter */}
          <div className="col-6 col-lg-3">
            <select className="form-select" value={source} onChange={handleSourceChange}>
              <option value="">All Sources</option>
              <option value="Website">Website</option>
              <option value="Email">Email</option>
              <option value="Phone">Phone</option>
              <option value="Referral">Referral</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      {loading ? (
        <Loader message="Fetching leads database..." />
      ) : (
        <>
          <Table
            headers={tableHeaders}
            data={leads}
            currentSort={sort}
            onSort={handleSort}
            renderRow={renderLeadRow}
          />
          
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />

          <div className="text-muted text-center mt-2 small">
            Showing {leads.length} of {pagination.totalItems} leads
          </div>
        </>
      )}
    </div>
  );
};

export default LeadListing;
