import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthProvider, useAuth } from './context/AuthContext';
import './i18n/i18n';

// Lazy load all screens for performance
const HomeScreen       = lazy(() => import('./screens/HomeScreen'));
const DeptScreen       = lazy(() => import('./screens/DeptScreen'));
const LoginScreen      = lazy(() => import('./screens/LoginScreen'));
const UploadScreen     = lazy(() => import('./screens/UploadScreen'));
const ResultScreen     = lazy(() => import('./screens/ResultScreen'));
const ReportsScreen    = lazy(() => import('./screens/ReportsScreen'));
const CommunityScreen  = lazy(() => import('./screens/CommunityScreen'));
const ProfileScreen    = lazy(() => import('./screens/ProfileScreen'));
const DoctorsScreen    = lazy(() => import('./screens/DoctorsScreen'));
const MedicinesScreen  = lazy(() => import('./screens/MedicinesScreen'));
const TrendsScreen     = lazy(() => import('./screens/TrendsScreen'));
const VaccinationsScreen = lazy(() => import('./screens/VaccinationsScreen'));

import Sidebar   from './components/Sidebar';
import BottomNav from './components/BottomNav';
import './index.css';

function LoadingSpinner() {
  return (
    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:12, color:'var(--text3)' }}>
      <div style={{ width:32, height:32, border:'3px solid var(--border-md)', borderTopColor:'var(--primary)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <span style={{ fontSize:13 }}>Loading...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  return children;
}

function AppLayout() {
  const location = useLocation();
  const { t }    = useTranslation();

  const noSidebar = ['/login', '/register'].includes(location.pathname);
  const activeNav = location.pathname.split('/')[1] || 'home';

  if (noSidebar) return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/login"    element={<LoginScreen />} />
        <Route path="/register" element={<LoginScreen />} />
      </Routes>
    </Suspense>
  );

  return (
    <div className="app-layout">
      <Sidebar active={activeNav} />
      <div className="main-content">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/"              element={<HomeScreen />} />
            <Route path="/home"          element={<HomeScreen />} />
            <Route path="/dept/:id"      element={<DeptScreen />} />
            <Route path="/upload"        element={<ProtectedRoute><UploadScreen /></ProtectedRoute>} />
            <Route path="/result/:id"    element={<ProtectedRoute><ResultScreen /></ProtectedRoute>} />
            <Route path="/reports"       element={<ProtectedRoute><ReportsScreen /></ProtectedRoute>} />
            <Route path="/community"     element={<CommunityScreen />} />
            <Route path="/profile"       element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />
            <Route path="/doctors"       element={<DoctorsScreen />} />
            <Route path="/medicines"     element={<MedicinesScreen />} />
            <Route path="/trends"        element={<ProtectedRoute><TrendsScreen /></ProtectedRoute>} />
            <Route path="/vaccinations"  element={<ProtectedRoute><VaccinationsScreen /></ProtectedRoute>} />
            <Route path="*"              element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <BottomNav active={activeNav} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}
