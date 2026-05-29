import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

type Props = {
  children: ReactNode;
  fallback: ReactNode;
};

export default function PrivateRoute({ children, fallback }: Props) {
  const { session } = useAuth();
  return session ? <>{children}</> : <>{fallback}</>;
}
