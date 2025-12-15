import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { BudgetProvider } from './contexts/BudgetContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { SettingsProvider } from './contexts/SettingsContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BudgetPage from './pages/BudgetPage';
import ExpensePage from './pages/ExpensePage';
import IncomePage from './pages/IncomePage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import InvestmentsPage from './pages/InvestmentsPage';
import SettingsPage from './pages/SettingsPage';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <BudgetProvider>
        <NotificationProvider>
          <SettingsProvider>
            <Router>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route
                  path="/*"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Routes>
                          <Route path="/dashboard" element={<DashboardPage />} />
                          <Route path="/budget" element={<BudgetPage />} />
                          <Route path="/expenses" element={<ExpensePage />} />
                          <Route path="/income" element={<IncomePage />} />
                          <Route path="/reports" element={<ReportsPage />} />
                          <Route path="/users" element={<UsersPage />} />
                          <Route path="/investments" element={<InvestmentsPage />} />
                          <Route path="/settings" element={<SettingsPage />} />
                        </Routes>
                      </Layout>
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </Router>
          </SettingsProvider>
        </NotificationProvider>
      </BudgetProvider>
    </AuthProvider>
  );
}

export default App;