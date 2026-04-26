import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import GeneratePage from './pages/GeneratePage';
import PapersPage from './pages/PapersPage';
import CriteriaPage from './pages/CriteriaPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './utils/auth';
import './index.css';

function Toast({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.type === 'success' ? '✅' : '❌'}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

export const ToastContext = React.createContext(null);

function App() {
  const [toasts, setToasts] = useState([]);
  const { isAuthenticated, logout } = useAuth();

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  return (
    <ToastContext.Provider value={addToast}>
      <BrowserRouter>
        <nav className="navbar">
          <Link to="/" className="navbar-brand">
            <div className="logo-icon">📝</div>
            QPGen AI
          </Link>
          <div className="navbar-nav">
            {isAuthenticated ? (
              <>
                <NavLink to="/generate" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  ✨ Generate
                </NavLink>
                <NavLink to="/papers" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  📄 Papers
                </NavLink>
                <NavLink to="/criteria" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  ⚙️ Criteria
                </NavLink>
                <button type="button" className="btn btn-sm btn-secondary" onClick={logout} style={{ marginLeft: 10 }}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  Login
                </NavLink>
                <NavLink to="/signup" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  Sign up
                </NavLink>
              </>
            )}
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/generate" element={<ProtectedRoute><GeneratePage /></ProtectedRoute>} />
          <Route path="/papers" element={<ProtectedRoute><PapersPage /></ProtectedRoute>} />
          <Route path="/criteria" element={<ProtectedRoute><CriteriaPage /></ProtectedRoute>} />
        </Routes>

        <Toast toasts={toasts} />
      </BrowserRouter>
    </ToastContext.Provider>
  );
}

export default App;
