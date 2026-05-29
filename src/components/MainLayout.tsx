import type { ReactNode } from 'react';
import { Leaf, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type Props = {
  sidebar: ReactNode;
  children: ReactNode;
  onLoginClick: () => void;
};

export default function MainLayout({ sidebar, children, onLoginClick }: Props) {
  const { session, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">
            <Leaf size={22} />
          </span>
          <div>
            <strong>EcoRuta</strong>
            <small>Gestion de recoleccion</small>
          </div>
        </div>
        {sidebar}
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Conectado a NestJS</p>
            <h1>Panel operativo EcoRuta</h1>
          </div>
          {session ? (
            <div className="user-pill">
              <ShieldCheck size={18} />
              <span>{session.user.nombre}</span>
              <button
                className="icon-button"
                type="button"
                title="Cerrar sesion"
                onClick={logout}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button className="primary-action" type="button" onClick={onLoginClick}>
              <ShieldCheck size={18} />
              Admin
            </button>
          )}
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
