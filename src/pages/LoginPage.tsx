import { useState, type FormEvent } from 'react';
import { LockKeyhole, Mail } from 'lucide-react';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';

type Props = {
  onSuccess: () => void;
};

export default function LoginPage({ onSuccess }: Props) {
  const { login } = useAuth();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!correo.trim()) return 'El correo es obligatorio.';
    if (!correo.includes('@')) return 'Ingresa un correo valido.';
    if (password.length < 6) return 'La contrasena debe tener al menos 6 caracteres.';
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const auth = await authApi.login({ correo, password });
      login(auth.access_token);

      try {
        const profile = await authApi.me();
        login(auth.access_token, profile.user);
      } catch {
        // El token trae datos suficientes para mantener la sesion local.
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Credenciales invalidas.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login-surface">
      <div className="section-heading">
        <p className="eyebrow">Acceso administrativo</p>
        <h2>Iniciar sesion</h2>
        <span>Usa el correo y contrasena del administrador registrado en la base de datos.</span>
      </div>

      {error && <div className="form-error">{error}</div>}

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <label>
          Correo
          <span className="input-with-icon">
            <Mail size={18} />
            <input
              type="email"
              value={correo}
              onChange={(event) => setCorreo(event.target.value)}
              autoComplete="email"
              placeholder="admin@ecoruta.com"
            />
          </span>
        </label>

        <label>
          Contrasena
          <span className="input-with-icon">
            <LockKeyhole size={18} />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="Minimo 6 caracteres"
            />
          </span>
        </label>

        <button className="primary-action wide" type="submit" disabled={loading}>
          {loading ? 'Validando...' : 'Ingresar'}
        </button>
      </form>
    </section>
  );
}
