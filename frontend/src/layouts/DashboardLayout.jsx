import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../constants/routes';

const citizenLinks = [
  { to: ROUTES.CITIZEN_LANDING, label: 'Home' },
  { to: ROUTES.REGISTER_COMPLAINT, label: 'Register Complaint' },
  { to: '/citizen/track', label: 'Track Complaint' },
  { to: ROUTES.FEEDBACK, label: 'Feedback' },
  { to: ROUTES.CITIZEN_PROFILE, label: 'Profile' },
];

const adminLinks = [
  { to: ROUTES.ADMIN_DASHBOARD, label: 'Dashboard' },
  { to: ROUTES.ADMIN_COMPLAINTS, label: 'All Complaints' },
  { to: ROUTES.ADMIN_ASSIGN, label: 'Assign' },
  { to: ROUTES.ADMIN_UPDATE_STATUS, label: 'Update Status' },
  { to: ROUTES.ADMIN_OFFICERS, label: 'Officers' },
];

const officerLinks = [
  { to: ROUTES.OFFICER_DASHBOARD, label: 'Dashboard' },
  { to: ROUTES.OFFICER_COMPLAINTS, label: 'Complaint Details' },
  { to: ROUTES.OFFICER_PROFILE, label: 'Profile' },
];

export function DashboardLayout({ children }) {
  const { role, logout, authUser } = useAuth();
  const navigate = useNavigate();
  const links = role === 'admin' ? adminLinks : role === 'officer' ? officerLinks : citizenLinks;

  const handleLogout = () => {
    logout();
    navigate(role === 'admin' ? ROUTES.ADMIN_LOGIN : role === 'officer' ? ROUTES.OFFICER_LOGIN : ROUTES.CITIZEN_LOGIN);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <div className="h-3 w-full bg-amber-500" />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/assets/logo-1.svg" alt="logo" className="h-10 w-10 rounded-full border border-slate-200" />
            <div>
              <Link
                to={role === 'admin' ? ROUTES.ADMIN_DASHBOARD : role === 'officer' ? ROUTES.OFFICER_DASHBOARD : ROUTES.CITIZEN_LANDING}
                className="text-xl font-semibold text-sky-900"
              >
                Jan Samadhan
              </Link>
              <p className="text-xs text-slate-500">{role === 'admin' ? 'Administrative Dashboard' : role === 'officer' ? 'Officer Dashboard' : 'Citizen Dashboard'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold uppercase text-slate-700">{authUser?.name || 'User'}</p>
              <p className="text-xs text-slate-500">{authUser?.email || ''}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400"
            >
              Log Out
            </button>
          </div>
        </div>

        <div className="border-t border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-sky-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex-1">{children}</div>
      <footer className="w-full mt-10 border-t-4 border-t-amber-500 bg-sky-950 text-slate-100">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <h3 className="text-sm font-semibold text-white">Jan Samadhan Portal</h3>
            <p className="mt-2 text-sm text-slate-300">Digital complaint and feedback platform for transparent governance.</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
              <li>
                <Link to={ROUTES.REGISTER_COMPLAINT} className="transition hover:text-amber-400">
                  Register Complaint
                </Link>
              </li>
              <li>
                <Link to="/citizen/track" className="transition hover:text-amber-400">
                  Track Complaint
                </Link>
              </li>
              <li>
                <Link to={ROUTES.FEEDBACK} className="transition hover:text-amber-400">
                  Submit Feedback
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Jan Samadhan Portal</h3>
            <h3 className="text-sm font-semibold text-white">Helpline</h3>
            <p className="mt-2 text-sm text-slate-300">1800-000-2026</p>
            <p className="text-sm text-slate-300">support@jansamadhan.gov.in</p>
            <p className="mt-2 text-sm text-slate-300">X: @JanSamadhanIndia</p>
            <p className="text-sm text-slate-300">Facebook: /JanSamadhanPortal</p>
            <p className="text-sm text-slate-300">Instagram: @jansamadhan_official</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Office Hours</h3>
            <p className="mt-2 text-sm text-slate-300">Mon - Fri: 9:30 AM to 6:00 PM</p>
            <p className="text-sm text-slate-300">Sat: 10:00 AM to 2:00 PM</p>
            <p className="mt-2 text-sm text-slate-300">Address: Civic Centre, New Delhi, India</p>
          </div>
        </div>
        <div className="border-t border-sky-900 bg-sky-900 px-4 py-3 text-center text-xs text-slate-200 sm:px-6 lg:px-8">
          © 2026 Jan Samadhan. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
