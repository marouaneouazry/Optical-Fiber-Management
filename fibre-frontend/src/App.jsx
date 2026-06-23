import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/common/PrivateRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CartePage from './pages/CartePage';
import DatacenterPage from './pages/DatacenterPage';
import RepartiteurPage from './pages/RepartiteurPage';
import EquipementPage from './pages/EquipementPage';
import SplitterPage from './pages/SplitterPage';
import BoiteClientPage from './pages/BoiteClientPage';
import CheminPage from './pages/CheminPage';
import TechnicienPage from './pages/TechnicienPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/carte"
            element={
              <PrivateRoute>
                <CartePage />
              </PrivateRoute>
            }
          />
          <Route
            path="/datacenters"
            element={
              <PrivateRoute>
                <DatacenterPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/repartiteurs"
            element={
              <PrivateRoute>
                <RepartiteurPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/equipements"
            element={
              <PrivateRoute>
                <EquipementPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/splitters"
            element={
              <PrivateRoute>
                <SplitterPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/boites"
            element={
              <PrivateRoute>
                <BoiteClientPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/chemins"
            element={
              <PrivateRoute>
                <CheminPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/techniciens"
            element={
              <PrivateRoute requireAdmin={true}>
                <TechnicienPage />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
