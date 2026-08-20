import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components';
import AdminRoute from './components/AdminRoute';
import { AppLayout } from './layouts';
import { 
  DashboardPage, 
  ProblemsPage, 
  LanguageProblemsPage,
  IDEPage,
  ProgressPage, 
  ProfilePage, 
  SettingsPage,
  LoginPage,
  RegisterPage,
  NotFoundPage,
  AdminLoginPage,
  AdminDashboardPage,
  AdminQuestionsPage,
  AdminUsersPage,
  AdminSubmissionsPage,
} from './pages';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Application Shell Routes (User Mode) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/problems" element={<ProblemsPage />} />
              <Route path="/problems/:language" element={<LanguageProblemsPage />} />
              <Route path="/ide/:questionId" element={<IDEPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Protected Admin Routes (Requires Admin Role) */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/questions" element={<AdminQuestionsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/submissions" element={<AdminSubmissionsPage />} />
          </Route>

          {/* Fallback 404 Page */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
