import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LeadListing from './pages/LeadListing';
import CreateLead from './pages/CreateLead';
import EditLead from './pages/EditLead';
import LeadDetails from './pages/LeadDetails';

// Custom CSS overrides (if any)
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="d-flex flex-column min-vh-100 bg-light">
          {/* Main Navigation Header */}
          <Navbar />

          {/* App Body Content */}
          <main className="flex-grow-1">
            <Routes>
              {/* Public Route */}
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/leads"
                element={
                  <ProtectedRoute>
                    <LeadListing />
                  </ProtectedRoute>
                }
              />

              {/* Gated Create route: Admin/Manager only */}
              <Route
                path="/leads/new"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                    <CreateLead />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/leads/:id"
                element={
                  <ProtectedRoute>
                    <LeadDetails />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/leads/:id/edit"
                element={
                  <ProtectedRoute>
                    <EditLead />
                  </ProtectedRoute>
                }
              />

              {/* Redirect any other path to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* simple footer */}
          <footer className="bg-dark text-white-50 text-center py-3 mt-auto border-top border-secondary small">
            <div className="container">
              &copy; {new Date().getFullYear()} Mini Lead Management System. All rights reserved.
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
