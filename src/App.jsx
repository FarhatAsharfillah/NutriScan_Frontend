import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login    from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ScanFood  from './pages/ScanFood';
import History   from './pages/History';
import Analytics from './pages/Analytics';
import Profile   from './pages/Profile';
import SplashScreen from './pages/SplashScreen';

// Layout
import Layout from './components/Layout';

/* ─── Protected Route ─────────────────────────────────────────────────────── */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, isGuest } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <svg
            className="animate-spin h-10 w-10 text-emerald-500"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <p className="text-gray-500 text-sm font-medium">Memuat NutriScan...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !isGuest) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

/* ─── Helper: halaman terproteksi dengan Layout ──────────────────────────── */
const ProtectedPage = ({ children }) => (
  <ProtectedRoute>
    <Layout>{children}</Layout>
  </ProtectedRoute>
);

/* ─── App ─────────────────────────────────────────────────────────────────── */
function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* ── Rute Publik ── */}
          <Route path="/splash"   element={<SplashScreen />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ── Rute Terproteksi (dengan bottom nav) ── */}
          <Route path="/"        element={<ProtectedPage><Dashboard /></ProtectedPage>} />
          <Route path="/history" element={<ProtectedPage><History /></ProtectedPage>} />
          <Route path="/profile" element={<ProtectedPage><Profile /></ProtectedPage>} />

          {/* ── ScanFood: terproteksi tapi tanpa Layout (fullscreen) ── */}
          <Route
            path="/scan"
            element={
              <ProtectedRoute>
                <ScanFood />
              </ProtectedRoute>
            }
          />
          <Route
            path="/stats"
            element={
              <ProtectedPage>
                <Analytics />
              </ProtectedPage>
            }
          />

          {/* ── Fallback ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
