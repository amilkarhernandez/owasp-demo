import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import Dashboard from './pages/Dashboard.jsx';

// Auth guard — si no hay sesión manda al login
function PrivateRoute({ children }) {
  const user = localStorage.getItem('owasp_user');
  return user ? children : <Navigate to="/" replace />;
}

// Si ya tiene sesión y va al login, manda al dashboard
function PublicOnlyRoute({ children }) {
  const user = localStorage.getItem('owasp_user');
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/dashboard/owasp/:id"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
