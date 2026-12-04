import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { userImg } from '../lib/config';

const Logo = () => (
  <Link to="/" className="flex items-center gap-2.5 font-display text-2xl tracking-tight">
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path d="M5 24l8-13 5 8 3-4 6 9z" fill="#f8f2e4" />
    </svg>
    Natourz
  </Link>
);

export function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const link = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition hover:text-clay-500 ${isActive ? 'text-clay-500' : ''}`;
  const close = () => setOpen(false);

  const items = (
    <>
      <NavLink to="/" end className={link} onClick={close}>Tours</NavLink>
      {(user?.role === 'admin' || user?.role === 'lead-guide') && <NavLink to="/admin" className={link} onClick={close}>Admin</NavLink>}
      {user ? (
        <>
          <NavLink to="/me" className={link} onClick={close}>
            <span className="flex items-center gap-2">
              <img src={userImg(user.photo)} alt="" className="h-7 w-7 rounded-full bg-forest-100 object-cover" />
              {user.name.split(' ')[0]}
            </span>
          </NavLink>
          <button
            className="text-sm font-medium hover:text-clay-500"
            onClick={async () => { close(); await logout(); nav('/'); }}
          >
            Log out
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login" className={link} onClick={close}>Log in</NavLink>
          <Link to="/signup" className="btn-primary !py-2.5" onClick={close}>Sign up</Link>
        </>
      )}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-forest-800/10 bg-cream-50/90 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between text-forest-900">
          <Logo />
          <nav className="hidden items-center gap-7 md:flex">{items}</nav>
          <button
            className="-mr-2 p-2 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
        {open && (
          <nav className="container-x flex flex-col items-start gap-5 border-t border-forest-800/10 py-6 md:hidden">
            {items}
          </nav>
        )}
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-forest-950 text-cream-200">
        <div className="container-x flex flex-col gap-6 py-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-display text-3xl text-cream-50">Natourz</div>
            <p className="mt-2 max-w-xs text-sm text-cream-200/70">Small groups. Real guides. Places worth the walk.</p>
          </div>
          <p className="text-xs text-cream-200/50">© {new Date().getFullYear()} Natourz</p>
        </div>
      </footer>
    </div>
  );
}
