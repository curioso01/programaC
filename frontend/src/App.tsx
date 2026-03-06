import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './AppContext';
import { Layout } from './components/Layout';
import { OnboardingModal } from './components/OnboardingModal';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { HandsPage } from './pages/HandsPage';
import { ImportPage } from './pages/ImportPage';
import { ReplayPage } from './pages/ReplayPage';
import { SettingsPage } from './pages/SettingsPage';

const Protected = () => {
  const { token, loading } = useApp();
  if (loading) return <div>Loading...</div>;
  if (!token) return <Navigate to="/auth" replace />;
  return (
    <>
      <OnboardingModal />
      <Layout />
    </>
  );
};

export const App = () => (
  <Routes>
    <Route path="/auth" element={<AuthPage />} />
    <Route path="/" element={<Protected />}>
      <Route index element={<DashboardPage />} />
      <Route path="import" element={<ImportPage />} />
      <Route path="hands" element={<HandsPage />} />
      <Route path="hands/:id" element={<ReplayPage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
  </Routes>
);
