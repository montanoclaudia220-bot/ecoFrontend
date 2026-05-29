import { useMemo, useState } from 'react';
import {
  BarChart3,
  BusFront,
  ClipboardList,
  LockKeyhole,
  MessageSquareText,
  Route,
  Truck,
} from 'lucide-react';
import MainLayout from './components/MainLayout';
import PrivateRoute from './components/PrivateRoute';
import SidebarMenu, { type MenuOption } from './components/SidebarMenu';
import { useAuth } from './context/AuthContext';
import AdminComplaintsPage from './pages/AdminComplaintsPage';
import AdminRoutesPage from './pages/AdminRoutesPage';
import AdminVehiclesPage from './pages/AdminVehiclesPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import PublicPortal from './pages/PublicPortal';

type PageId = 'public' | 'login' | 'dashboard' | 'routes' | 'vehicles' | 'complaints';

export default function App() {
  const { session } = useAuth();
  const [page, setPage] = useState<PageId>('public');

  const options = useMemo<MenuOption<PageId>[]>(() => {
    const base: MenuOption<PageId>[] = [
      {
        id: 'public',
        label: 'Consulta',
        description: 'Rutas, horarios y quejas',
        icon: <BusFront size={19} />,
      },
    ];

    if (!session) {
      return [
        ...base,
        {
          id: 'login',
          label: 'Login',
          description: 'Acceso administrativo',
          icon: <LockKeyhole size={19} />,
        },
      ];
    }

    return [
      ...base,
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'Indicadores y graficos',
        icon: <BarChart3 size={19} />,
      },
      {
        id: 'routes',
        label: 'Rutas',
        description: 'Barrios y horarios',
        icon: <Route size={19} />,
      },
      {
        id: 'vehicles',
        label: 'Vehiculos',
        description: 'Flota y asignaciones',
        icon: <Truck size={19} />,
      },
      {
        id: 'complaints',
        label: 'Quejas',
        description: 'Estados y respuestas',
        icon: <MessageSquareText size={19} />,
      },
    ];
  }, [session]);

  function loginFallback() {
    return <LoginPage onSuccess={() => setPage('dashboard')} />;
  }

  function renderContent() {
    switch (page) {
      case 'login':
        return <LoginPage onSuccess={() => setPage('dashboard')} />;
      case 'dashboard':
        return <PrivateRoute fallback={loginFallback()}><DashboardPage /></PrivateRoute>;
      case 'routes':
        return <PrivateRoute fallback={loginFallback()}><AdminRoutesPage /></PrivateRoute>;
      case 'vehicles':
        return <PrivateRoute fallback={loginFallback()}><AdminVehiclesPage /></PrivateRoute>;
      case 'complaints':
        return <PrivateRoute fallback={loginFallback()}><AdminComplaintsPage /></PrivateRoute>;
      case 'public':
      default:
        return <PublicPortal />;
    }
  }

  return (
    <MainLayout sidebar={<SidebarMenu current={page} options={options} onChange={setPage} />} onLoginClick={() => setPage('login')}>
      {!session && page !== 'login' && page !== 'public' ? (
        <LoginPage onSuccess={() => setPage('dashboard')} />
      ) : (
        renderContent()
      )}
      <footer className="app-footer">
        <ClipboardList size={16} />
        <span>API configurada en VITE_API_URL o http://localhost:3000</span>
      </footer>
    </MainLayout>
  );
}
