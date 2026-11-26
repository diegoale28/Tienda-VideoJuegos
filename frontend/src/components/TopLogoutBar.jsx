import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, ShoppingBag } from 'lucide-react';
import { logout } from '../features/authSlice';

export default function TopLogoutBar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state?.auth || {});

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const isGerente = user.role === 'gerente';

  return (
    <header className="w-full bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 truncate">
        {isGerente ? (
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
        ) : (
          <ShoppingBag className="w-4 h-4 text-cyan-400 shrink-0" />
        )}
        <span className="truncate">
          Conectado como <strong className="text-white">{user.name}</strong>
        </span>
        <span
          className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
            isGerente
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
          }`}
        >
          {user.role}
        </span>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 hover:text-rose-200 text-xs font-bold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Cerrar sesión</span>
      </button>
    </header>
  );
}