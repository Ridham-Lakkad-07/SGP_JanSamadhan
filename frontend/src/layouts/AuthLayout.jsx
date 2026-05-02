import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="gov-strip" />
      <header className="border-b border-sky-900 bg-sky-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to={ROUTES.HOME} className="flex items-center gap-2">
            <div className="logo-crop h-9 w-9 rounded-full ring-1 ring-white/30">
              <img src="/assets/logo-1.svg" alt="Jan Samadhan" className="h-full w-full object-cover" />
            </div>
            <span className="text-sm font-semibold text-white">Jan Samadhan</span>
          </Link>
          <Link to={ROUTES.HOME} className="gov-nav-btn-dark">
            Home
          </Link>
        </div>
      </header>

      <main className="flex min-h-[calc(100vh-65px)] items-center justify-center px-4 py-10">
        <div className="gov-panel w-full max-w-md p-6 sm:p-8">
          <h1 className="gov-page-title">{title}</h1>
          {subtitle ? <p className="gov-page-description">{subtitle}</p> : null}
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}