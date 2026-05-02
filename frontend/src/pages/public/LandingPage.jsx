import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

const keyServices = [
  {
    icon: 'complaint',
    title: 'Register Complaint',
    description:
      'Submit complaints about roads, water, electricity, sanitation, and other municipal services. Include photos and location for better resolution.',
    link: ROUTES.CITIZEN_SIGNUP,
    cta: 'Get Started',
  },
  {
    icon: 'tracking',
    title: 'Track Complaint',
    description:
      'Track registered grievances using complaint ID and the registered email address, without signing in to the portal.',
    link: ROUTES.PUBLIC_TRACK_COMPLAINT,
    cta: 'Track Now',
  },
  {
    icon: 'dashboard',
    title: 'Dashboard',
    description:
      'Access your personal dashboard to manage all complaints, view history, and provide feedback on resolutions.',
    link: ROUTES.CITIZEN_LOGIN,
    cta: 'View Dashboard',
  },
  {
    icon: 'feedback',
    title: 'Submit Feedback',
    description:
      'Share post-resolution feedback to help departments improve service quality and accountability.',
    link: ROUTES.CITIZEN_LOGIN,
    cta: 'Give Feedback',
  },
];

const whyCards = [
  {
    icon: 'process',
    title: 'Transparent Process',
    description:
      'Complete visibility of complaint status. Track every step from submission to resolution with real-time updates.',
  },
  {
    icon: 'speed',
    title: 'Fast Resolution',
    description:
      'Department-wise workflow and digital monitoring support timely grievance disposal with accountability.',
  },
  {
    icon: 'security',
    title: 'Secure & Private',
    description:
      'Verified access, complaint-level privacy checks, and secure identity handling protect citizen records.',
  },
  {
    icon: 'access',
    title: 'Easy Access',
    description:
      'No complex forms or procedures. File complaints in minutes with photos, GPS location, and simple descriptions.',
  },
];

const heroSlides = [
  {
    image: '/assets/slide-initiative.jpg',
    fallbackImage: '/assets/slide-initiative.svg',
    title: 'Aapki Shikayat, Hamara Samadhan',
    description:
      'Soochna, Samadhan, Vishwas — a citizen-first initiative for responsive and transparent public grievance resolution.',
  },
  {
    image: '/assets/slide-tracking.jpg',
    fallbackImage: '/assets/slide-tracking.svg',
    title: 'Transparent Public Grievance Redressal',
    description:
      'Jan Samadhan helps citizens raise complaints and track progress with accountability and transparency.',
  },
  {
    image: '/assets/slide-citizen-connect.jpg',
    fallbackImage: '/assets/slide-citizen-connect.svg',
    title: 'Citizen First Digital Governance',
    description:
      'Register civic issues online, receive updates, and contribute feedback for better public services.',
  },
  {
    image: '/assets/slide-department.jpg',
    fallbackImage: '/assets/slide-department.svg',
    title: 'Efficient Department Monitoring',
    description:
      'Departments can assign field staff, update status, and improve resolution turnaround time.',
  },
];

function FeatureIcon({ name }) {
  const className = 'h-8 w-8';

  switch (name) {
    case 'complaint':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="4.75" width="14" height="15.5" rx="2.5" fill="currentColor" opacity="0.16" />
          <path d="M9 4h6a1.75 1.75 0 0 1 1.75 1.75v1H7.25v-1A1.75 1.75 0 0 1 9 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="5.25" y="6.75" width="13.5" height="13.25" rx="2.25" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9 11h6M9 14.25h6M9 17.5h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'tracking':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="5.75" fill="currentColor" opacity="0.16" />
          <circle cx="10.5" cy="10.5" r="5.75" stroke="currentColor" strokeWidth="1.8" />
          <path d="M10.5 7.8v3.1l2.35 1.95" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m15.1 15.1 4.15 4.15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'dashboard':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4.5" y="5" width="6.25" height="6.25" rx="1.5" fill="currentColor" opacity="0.16" />
          <rect x="13.25" y="5" width="6.25" height="9.25" rx="1.5" fill="currentColor" opacity="0.16" />
          <rect x="4.5" y="13.75" width="6.25" height="5.25" rx="1.5" fill="currentColor" opacity="0.16" />
          <rect x="13.25" y="16.75" width="6.25" height="2.25" rx="1.125" fill="currentColor" opacity="0.16" />
          <rect x="4.5" y="5" width="6.25" height="6.25" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
          <rect x="13.25" y="5" width="6.25" height="9.25" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
          <rect x="4.5" y="13.75" width="6.25" height="5.25" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
          <rect x="13.25" y="16.75" width="6.25" height="2.25" rx="1.125" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'feedback':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4.4 14.2 8.9l4.95.72-3.58 3.49.84 4.89L12 15.68 7.6 18l.84-4.89-3.58-3.49 4.95-.72L12 4.4Z" fill="currentColor" opacity="0.16" />
          <path d="M12 4.4 14.2 8.9l4.95.72-3.58 3.49.84 4.89L12 15.68 7.6 18l.84-4.89-3.58-3.49 4.95-.72L12 4.4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'process':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="6" cy="7" r="2.25" fill="currentColor" opacity="0.16" />
          <circle cx="12" cy="12" r="2.25" fill="currentColor" opacity="0.16" />
          <circle cx="18" cy="17" r="2.25" fill="currentColor" opacity="0.16" />
          <circle cx="6" cy="7" r="2.25" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="2.25" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="18" cy="17" r="2.25" stroke="currentColor" strokeWidth="1.8" />
          <path d="M7.9 8.6 10.2 10.5M13.8 13.5l2.3 1.9M7.8 15.9h8.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2.4 2.4" />
        </svg>
      );
    case 'speed':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6.1 16.9a7.6 7.6 0 1 1 11.8 0" fill="currentColor" opacity="0.16" />
          <path d="M6.1 16.9a7.6 7.6 0 1 1 11.8 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 12.1 16.9 8.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12.1" r="1.25" fill="currentColor" />
        </svg>
      );
    case 'security':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3.75 18.25 6v5.12c0 4.02-2.49 6.83-6.25 9.13-3.76-2.3-6.25-5.11-6.25-9.13V6L12 3.75Z" fill="currentColor" opacity="0.16" />
          <path d="M12 3.75 18.25 6v5.12c0 4.02-2.49 6.83-6.25 9.13-3.76-2.3-6.25-5.11-6.25-9.13V6L12 3.75Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="m9.4 11.7 1.75 1.75 3.55-3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'access':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="3.5" width="10" height="17" rx="2.5" fill="currentColor" opacity="0.16" />
          <rect x="7" y="3.5" width="10" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M10 6.7h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="16.85" r="1.15" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}

export function LandingPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [language, setLanguage] = useState('en');
  const [openAuthMenu, setOpenAuthMenu] = useState(null);
  const navigate = useNavigate();

  const translations = {
    en: {
      home: 'Home',
      services: 'Services',
      about: 'About',
      contact: 'Contact',
      login: 'Login',
      registration: 'Registration',
      selectLogin: 'Select Login',
      selectRegister: 'Select Registration',
      citizenLogin: 'Citizen Login',
      adminLogin: 'Admin Login',
      officerLogin: 'Officer Login',
      citizenRegistration: 'Citizen Registration',
      officerRegistration: 'Officer Registration',
      adminRegistration: 'Admin Access',
      register: 'Register',
      raiseComplaint: 'Raise New Complaint',
      viewComplaints: 'Track Complaint Status',
      citizenServices: 'Citizen',
      citizenServicesAccent: 'Services',
      why: 'Why',
      whyAccent: 'Jan Samadhan?',
      languageLabel: 'Language',
      keyServiceTitles: ['Register Complaint', 'Track Complaint', 'Dashboard', 'Submit Feedback'],
      keyServiceCtas: ['Get Started', 'Track Now', 'View Dashboard', 'Give Feedback'],
      whyTitles: ['Transparent Process', 'Fast Resolution', 'Secure & Private', 'Easy Access'],
    },
    hi: {
      home: 'होम',
      services: 'सेवाएं',
      about: 'हमारे बारे में',
      contact: 'संपर्क',
      login: 'लॉगिन',
      registration: 'पंजीकरण',
      selectLogin: 'लॉगिन चुनें',
      selectRegister: 'पंजीकरण चुनें',
      citizenLogin: 'नागरिक लॉगिन',
      adminLogin: 'एडमिन लॉगिन',
      officerLogin: 'अधिकारी लॉगिन',
      citizenRegistration: 'नागरिक पंजीकरण',
      officerRegistration: 'अधिकारी पंजीकरण',
      adminRegistration: 'एडमिन एक्सेस',
      register: 'पंजीकरण',
      raiseComplaint: 'नई शिकायत दर्ज करें',
      viewComplaints: 'मौजूदा शिकायतें देखें',
      citizenServices: 'नागरिक',
      citizenServicesAccent: 'सेवाएं',
      why: 'क्यों',
      whyAccent: 'जनसमाधान?',
      languageLabel: 'भाषा',
      keyServiceTitles: ['शिकायत दर्ज करें', 'शिकायत ट्रैक करें', 'डैशबोर्ड', 'फीडबैक दें'],
      keyServiceCtas: ['शुरू करें', 'अभी ट्रैक करें', 'डैशबोर्ड देखें', 'फीडबैक दें'],
      whyTitles: ['पारदर्शी प्रक्रिया', 'तेज़ समाधान', 'सुरक्षित और निजी', 'आसान पहुंच'],
    },
    gu: {
      home: 'હોમ',
      services: 'સેવાઓ',
      about: 'અમારા વિશે',
      contact: 'સંપર્ક',
      login: 'લૉગિન',
      registration: 'રજીસ્ટ્રેશન',
      selectLogin: 'લૉગિન પસંદ કરો',
      selectRegister: 'રજીસ્ટ્રેશન પસંદ કરો',
      citizenLogin: 'નાગરિક લૉગિન',
      adminLogin: 'એડમિન લૉગિન',
      officerLogin: 'ઓફિસર લૉગિન',
      citizenRegistration: 'નાગરિક રજીસ્ટ્રેશન',
      officerRegistration: 'ઓફિસર રજીસ્ટ્રેશન',
      adminRegistration: 'એડમિન ઍક્સેસ',
      register: 'નોંધણી',
      raiseComplaint: 'નવી ફરિયાદ નોંધાવો',
      viewComplaints: 'હાલની ફરિયાદો જુઓ',
      citizenServices: 'નાગરિક',
      citizenServicesAccent: 'સેવાઓ',
      why: 'શા માટે',
      whyAccent: 'જનસમાધાન?',
      languageLabel: 'ભાષા',
      keyServiceTitles: ['ફરિયાદ નોંધાવો', 'ફરિયાદ ટ્રેક કરો', 'ડેશબોર્ડ', 'પ્રતિસાદ આપો'],
      keyServiceCtas: ['શરૂ કરો', 'હવે ટ્રેક કરો', 'ડેશબોર્ડ જુઓ', 'પ્રતિસાદ આપો'],
      whyTitles: ['પારદર્શક પ્રક્રિયા', 'ઝડપી નિરાકરણ', 'સુરક્ષિત અને ખાનગી', 'સરળ ઉપયોગ'],
    },
  };

  const t = translations[language];

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroSlides.length);
    }, 3500);

    return () => window.clearInterval(intervalId);
  }, []);

  const goToSlide = (index) => {
    setActiveIndex(index);
  };

  const handleMenuSelect = (path) => {
    setOpenAuthMenu(null);
    navigate(path);
  };

  const loginOptions = [
    { label: t.citizenLogin, path: ROUTES.CITIZEN_LOGIN },
    { label: t.officerLogin, path: ROUTES.OFFICER_LOGIN },
    { label: t.adminLogin, path: ROUTES.ADMIN_LOGIN },
  ];

  const registrationOptions = [
    { label: t.citizenRegistration, path: ROUTES.CITIZEN_SIGNUP },
    { label: t.officerRegistration, path: ROUTES.OFFICER_REGISTER },
    { label: t.adminRegistration, path: ROUTES.ADMIN_LOGIN },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="gov-strip" />

      <header className="border-b border-sky-900 bg-sky-900 shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="logo-crop h-11 w-11 rounded-full ring-1 ring-white/30">
              <img src="/assets/logo-1.svg" alt="Jan Samadhan Logo" className="h-full w-full object-cover" />
            </div>
            <div>
              <p className="text-base font-semibold text-white">Jan Samadhan</p>
              <p className="text-xs text-sky-100">Digital Complaint and Feedback Management System</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
            <a href="#home" className="gov-nav-btn-dark">
              {t.home}
            </a>
            <a href="#services" className="gov-nav-btn-dark">
              {t.services}
            </a>
            <a href="#about" className="gov-nav-btn-dark">
              {t.about}
            </a>
            <a href="#contact" className="gov-nav-btn-dark">
              {t.contact}
            </a>
          </nav>

          <div className="relative flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="language-selector">
              {t.languageLabel}
            </label>
            <select
              id="language-selector"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="h-10 min-w-[6.8rem] rounded-lg border border-amber-400 bg-sky-950 px-3 text-sm font-medium text-white outline-none transition focus:border-amber-300 focus:ring-2 focus:ring-amber-200/40"
              aria-label={t.languageLabel}
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="gu">ગુજરાતી</option>
            </select>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenAuthMenu((prev) => (prev === 'login' ? null : 'login'))}
                className="inline-flex h-10 min-w-[11.25rem] items-center justify-between gap-2 rounded-lg border border-sky-500 bg-sky-800 px-3 text-sm font-semibold text-white shadow-sm transition hover:border-amber-300 hover:bg-amber-400 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                <span>{t.selectLogin}</span>
                <span className="text-xs">▼</span>
              </button>

              <div
                className={`absolute right-0 top-12 z-40 w-56 overflow-hidden rounded-xl border border-sky-300 bg-sky-900 shadow-xl transition-all duration-150 ${
                  openAuthMenu === 'login'
                    ? 'translate-y-0 opacity-100'
                    : 'pointer-events-none -translate-y-1 opacity-0'
                }`}
              >
                {loginOptions.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => handleMenuSelect(option.path)}
                    className="block w-full border-b border-sky-700/60 px-4 py-2.5 text-left text-sm font-medium text-white transition hover:bg-amber-400 hover:text-slate-900 last:border-b-0"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenAuthMenu((prev) => (prev === 'register' ? null : 'register'))}
                className="inline-flex h-10 min-w-[12.5rem] items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-400 px-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:border-sky-500 hover:bg-sky-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-amber-200"
              >
                <span>{t.selectRegister}</span>
                <span className="text-xs">▼</span>
              </button>

              <div
                className={`absolute right-0 top-12 z-40 w-[19rem] overflow-hidden rounded-xl border border-amber-300 bg-amber-400 shadow-xl transition-all duration-150 ${
                  openAuthMenu === 'register'
                    ? 'translate-y-0 opacity-100'
                    : 'pointer-events-none -translate-y-1 opacity-0'
                }`}
              >
                {registrationOptions.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => handleMenuSelect(option.path)}
                    className="block w-full border-b border-amber-300/80 px-4 py-3 text-left text-lg font-medium leading-tight text-slate-900 transition hover:bg-sky-800 hover:text-white last:border-b-0"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main id="home" className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
        <section className="gov-panel gov-pop-card overflow-hidden">
          <div className="relative h-[310px] sm:h-[420px]">
            {heroSlides.map((slide, index) => (
              <img
                key={`${slide.image}-${index}`}
                src={slide.image}
                alt={slide.title}
                onError={(event) => {
                  event.currentTarget.src = slide.fallbackImage;
                }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  index === activeIndex ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}

            <div className="absolute inset-0 bg-gradient-to-r from-sky-950/72 via-sky-900/42 to-sky-900/16" />

            <div className="absolute left-0 top-0 z-10 max-w-2xl p-6 transition-all duration-300 hover:-translate-y-1 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-100">Government Service Portal</p>
              <h1 className="mt-2 text-2xl font-bold text-white sm:text-4xl">{heroSlides[activeIndex].title}</h1>
              <p className="mt-3 text-sm text-slate-100 sm:text-base">{heroSlides[activeIndex].description}</p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link to={ROUTES.CITIZEN_SIGNUP} className="gov-primary-btn">
                  {t.raiseComplaint}
                </Link>
                <Link to={ROUTES.PUBLIC_TRACK_COMPLAINT} className="gov-secondary-btn bg-white/95">
                  {t.viewComplaints}
                </Link>
              </div>
            </div>

            <div className="absolute bottom-16 left-6 right-6 z-20 hidden gap-3 sm:grid sm:grid-cols-3">
              {[
                { label: 'Online Grievance Filing', value: 'Citizen Access' },
                { label: 'Transparent Tracking', value: 'Stage-wise Updates' },
                { label: 'Department Coordination', value: 'Accountable Resolution' },
              ].map((item) => (
                <article
                  key={item.label}
                  className="rounded-lg border border-sky-100/35 bg-sky-900/45 p-3 text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:bg-sky-900/55"
                >
                  <p className="text-xs uppercase tracking-wide text-sky-100">{item.label}</p>
                  <p className="mt-1 text-sm font-semibold">{item.value}</p>
                </article>
              ))}
            </div>

            <div className="absolute bottom-4 left-0 right-0 z-20 flex justify-center gap-2">
              {heroSlides.map((slide, index) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => goToSlide(index)}
                  className={`h-2.5 rounded-full transition-all ${
                    index === activeIndex ? 'w-7 bg-amber-400' : 'w-2.5 bg-white/60'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="mt-8 sm:mt-10">
          <h2 className="text-2xl font-bold text-sky-900 sm:text-3xl lg:text-4xl">
            {t.citizenServices} <span className="text-amber-500">{t.citizenServicesAccent}</span>
          </h2>

          <div className="mt-5 grid gap-4 sm:mt-6 sm:gap-5 md:grid-cols-2 xl:grid-cols-4">
          {keyServices.map((service, index) => (
              <article key={service.title} className="gov-panel gov-pop-card gov-ref-card border-t-4 border-t-amber-500 p-5 sm:p-6">
                <div className="gov-icon-circle">
                  <FeatureIcon name={service.icon} />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-sky-900 sm:text-2xl">{t.keyServiceTitles[index]}</h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">{service.description}</p>
                <Link to={service.link} className="mt-2.5 inline-flex text-base font-medium text-slate-700 hover:text-amber-600">
                  {t.keyServiceCtas[index]} →
                </Link>
              </article>
          ))}
          </div>
        </section>

        <section id="about" className="mt-11 sm:mt-12">
          <h2 className="text-2xl font-bold text-sky-900 sm:text-3xl lg:text-4xl">
            {t.why} <span className="text-amber-500">{t.whyAccent}</span>
          </h2>

          <div className="mt-5 grid gap-4 sm:mt-6 sm:gap-5 md:grid-cols-2 xl:grid-cols-4">
            {whyCards.map((card, index) => (
              <article key={card.title} className="gov-panel gov-pop-card gov-ref-card border-t-4 border-t-amber-500 p-5 sm:p-6">
                <div className="gov-icon-circle">
                  <FeatureIcon name={card.icon} />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-sky-900 sm:text-2xl">{t.whyTitles[index]}</h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">{card.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer id="contact" className="mt-10 border-t-4 border-t-amber-500 bg-sky-950 text-slate-100">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <h3 className="text-sm font-semibold text-white">Jan Samadhan Portal</h3>
            <p className="mt-2 text-sm text-slate-300">Integrated public grievance redressal and complaint monitoring platform.</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
              <li>
                <Link to={ROUTES.CITIZEN_SIGNUP} className="transition hover:text-amber-400">
                  Register Complaint
                </Link>
              </li>
              <li>
                <Link to={ROUTES.PUBLIC_TRACK_COMPLAINT} className="transition hover:text-amber-400">
                  Track Complaint
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CITIZEN_LOGIN} className="transition hover:text-amber-400">
                  Submit Feedback
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Helpline</h3>
            <p className="mt-2 text-sm text-slate-300">1800-000-2026</p>
            <p className="text-sm text-slate-300">grievance.support@jansamadhan.gov.in</p>
            <p className="mt-2 text-sm text-slate-300">Public Helpdesk: 9:30 AM to 6:00 PM</p>
            <p className="text-sm text-slate-300">Escalation Desk: District Grievance Cell</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Office Hours</h3>
            <p className="mt-2 text-sm text-slate-300">Mon - Fri: 9:30 AM to 6:00 PM</p>
            <p className="text-sm text-slate-300">Sat: 10:00 AM to 2:00 PM</p>
            <p className="mt-2 text-sm text-slate-300">Address: Integrated Civic Service Centre, District Administration Office</p>
          </div>
        </div>

        <div className="border-t border-sky-900 bg-sky-900 px-4 py-3 text-center text-xs text-slate-200 sm:px-6 lg:px-8">
          © 2026 Jan Samadhan. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
