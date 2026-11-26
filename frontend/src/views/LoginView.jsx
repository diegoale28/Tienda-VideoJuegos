import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Gamepad2,
  Lock,
  Mail,
  User,
  UserPlus,
  LogIn,
  ShieldCheck,
  ShoppingBag,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { loginSuccess } from '../features/authSlice';

const API_URL = 'http://localhost:5000/api';
const STORAGE_USERS_KEY = 'vg_registered_users';

function getStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveLocalUser(newUser) {
  try {
    const custom = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[]');
    custom.push(newUser);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(custom));
  } catch {
    // ignorar error de storage
  }
}

export default function LoginView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('cliente'); // 'cliente' | 'gerente'
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/';

  const enterApp = (foundUser, customToken) => {
    const { password: _, ...safeUser } = foundUser;
    dispatch(
      loginSuccess({
        user: safeUser,
        token: customToken || `session_${safeUser.role}_${Date.now()}`,
      })
    );
    navigate(safeUser.role === 'gerente' ? redirectTo : '/tienda', { replace: true });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || 'Correo o contraseña incorrectos.');
      }

      enterApp(data.user, data.token);
    } catch (err) {
      if (err.name === 'TypeError') {
        const found = getStoredUsers().find(
          (u) => u.email.trim().toLowerCase() === cleanEmail && u.password === password
        );
        if (found) {
          enterApp(found);
          return;
        }
      }
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    try {
      if (!cleanName || !cleanEmail || password.length < 4) {
        throw new Error('Completa nombre, correo y una contraseña de al menos 4 caracteres.');
      }

      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password,
          role,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || 'No se pudo crear el usuario.');
      }

      setSuccessMsg(`Cuenta creada como ${data.user.role}. Entrando...`);
      setTimeout(() => enterApp(data.user, data.token), 500);
    } catch (err) {
      if (err.name === 'TypeError') {
        const exists = getStoredUsers().some(
          (u) => u.email.trim().toLowerCase() === cleanEmail
        );
        if (exists) {
          setError('Ya existe un usuario con ese correo.');
          setLoading(false);
          return;
        }
        const localUser = {
          id: Date.now(),
          name: cleanName,
          email: cleanEmail,
          password,
          role,
        };
        saveLocalUser(localUser);
        setSuccessMsg(`Cuenta local creada como ${role}. Entrando...`);
        setTimeout(() => enterApp(localUser), 500);
        return;
      }
      setError(err.message || 'Error al crear el usuario.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-3">
            <Gamepad2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-white">TiendaVideojuegos</h1>
          <p className="text-sm text-slate-400 mt-1">
            {mode === 'login'
              ? 'Inicia sesión para continuar'
              : 'Crea un nuevo usuario con rol Gerente o Cliente'}
          </p>
        </div>

        {/* Pestañas: Iniciar sesión / Crear usuario */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              mode === 'login'
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Iniciar sesión</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              mode === 'register'
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Crear usuario</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Nombre
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Rol
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole('cliente')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    role === 'cliente'
                      ? 'bg-cyan-500/15 border-cyan-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                    <ShoppingBag className="w-4 h-4 text-cyan-400" />
                    <span>Cliente</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    Ver tienda, productos y comprar.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('gerente')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    role === 'gerente'
                      ? 'bg-cyan-500/15 border-cyan-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Gerente</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    Crear, editar, eliminar y administrar todo.
                  </p>
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-black rounded-xl text-sm transition cursor-pointer"
          >
            {loading
              ? 'Procesando...'
              : mode === 'login'
              ? 'Iniciar sesión'
              : 'Crear usuario'}
          </button>
        </form>
      </div>
    </div>
  );
}