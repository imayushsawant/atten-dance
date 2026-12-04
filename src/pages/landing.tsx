import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowDownIcon,
  BookOpenIcon,
  CalculatorIcon,
  ChevronRightIcon,
  GithubIcon,
  HeartPulseIcon,
  HistoryIcon,
  MoonIcon,
  PenLineIcon,
  SemestersIcon,
  ShieldCheckIcon,
  SunIcon,
} from '@/components/icons';
import { Logo } from '@/components/logo';
import { calculators } from '@/lib/public-calculators';
import { useTheme } from '@/lib/theme-provider';
import { AttendancePreview } from './landing/attendance-preview';
import './landing/landing.css';

const InteractiveDemo = lazy(() => import('./landing/interactive-demo').then(({ InteractiveDemo }) => ({ default: InteractiveDemo })));

function DemoPlaceholder() {
  return <p className="app-panel p-8 text-text-secondary">The interactive demo needs JavaScript.</p>;
}

const REPOSITORY_URL = 'https://github.com/imayushsawant/atten-dance';

const LANDING_SECTIONS = [
  { id: 'demo', label: 'Demo' },
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How it works' },
];

const FEATURES = [
  {
    title: 'Safe skips',
    description: 'See how many lectures or labs you can miss while staying above your course minimum.',
    icon: ShieldCheckIcon,
  },
  {
    title: 'Recovery calculator',
    description: 'Find out how many classes you need to attend in a row to get back on track.',
    icon: HeartPulseIcon,
  },
  {
    title: 'Attendance predictor',
    description: 'Try out a few different weeks and see what each would do to your attendance.',
    icon: CalculatorIcon,
  },
  {
    title: 'Session history',
    description: 'Review your lectures and labs by subject and date whenever you need to check your records.',
    icon: HistoryIcon,
  },
];

const STEPS = [
  {
    title: 'Set up your semester',
    description: 'Add your subjects, choose lectures and labs, and set your college’s minimum attendance.',
    icon: SemestersIcon,
  },
  {
    title: 'Log each class',
    description: 'Mark the lectures and labs you attended or missed.',
    icon: PenLineIcon,
  },
  {
    title: 'Plan your next week',
    description: 'Check your safe skips and recovery targets before deciding which classes to attend.',
    icon: BookOpenIcon,
  },
];

export default function LandingPage() {
  const { resolved, setTheme } = useTheme();
  const isDark = resolved === 'dark';
  const [docked, setDocked] = useState(false);
  useEffect(() => {
    const update = () => setDocked(window.scrollY >= 48);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const ThemeIcon = isDark ? SunIcon : MoonIcon;
  const themeLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <div className="attendance-landing" id="top">
      <header className="landing-header" data-docked={docked}>
        <div className="landing-wrap landing-header-inner">
          <a href="#top" className="landing-brand">
            <Logo className="landing-brand-icon" />
            <span>Atten-Dance</span>
          </a>

          <nav className="landing-header-nav" aria-label="Landing page">
            {LANDING_SECTIONS.map(({ id, label }) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>

          <div className="landing-header-actions">
            <button
              type="button"
              className="landing-theme"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={themeLabel}
              title={themeLabel}
            >
              <ThemeIcon aria-hidden="true" />
            </button>
            <Link to="/login?mode=login" className="landing-login">Log in</Link>
            <Link to="/login?mode=signup" className="landing-button landing-button-primary">Sign up</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="landing-wrap landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero-copy">
            <h1 id="landing-title">Know when you <em>can skip class.</em></h1>
            <p className="landing-intro">
              Track your lectures and labs, see how many you can safely miss, and know what it takes to get back on track.
            </p>
            <div className="landing-actions">
              <Link to="/login?mode=signup" className="landing-button landing-button-primary">
                Create free account <ChevronRightIcon aria-hidden="true" />
              </Link>
              <a href="#demo" className="landing-button landing-button-secondary">
                Try the demo <ArrowDownIcon aria-hidden="true" />
              </a>
            </div>
          </div>
          <AttendancePreview />
        </section>

        <section className="landing-demo" id="demo" aria-labelledby="demo-title">
          <div className="landing-wrap">
            <div className="landing-section-heading landing-demo-heading">
              <h2 id="demo-title">Try a sample semester.</h2>
              <p>Log a class, explore safe skips, or see what happens if you miss next week. No account needed.</p>
            </div>
            {typeof window === 'undefined' ? <DemoPlaceholder /> : (
              <Suspense fallback={<DemoPlaceholder />}>
                <InteractiveDemo />
              </Suspense>
            )}
          </div>
        </section>

        <section className="landing-wrap landing-section" id="features" aria-labelledby="features-title">
          <div className="landing-section-heading">
            <h2 id="features-title">Plan around your attendance.</h2>
          </div>
          <div className="landing-feature-grid">
            {FEATURES.map(({ title, description, icon: Icon }) => (
              <article key={title} className="landing-feature">
                <Icon className="landing-feature-icon" aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-wrap landing-steps landing-section" id="how-it-works" aria-labelledby="steps-title">
          <div className="landing-section-heading">
            <h2 id="steps-title">How it works.</h2>
          </div>
          <ol className="landing-step-list">
            {STEPS.map(({ title, description, icon: Icon }) => (
              <li key={title}>
                <Icon className="landing-feature-icon" aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-wrap landing-section" id="calculators" aria-labelledby="calculators-title">
          <div className="landing-section-heading landing-demo-heading">
            <h2 id="calculators-title">Free attendance calculators</h2>
            <p>Check your attendance, safe skips, or recovery target without an account.</p>
          </div>
          <nav className="landing-feature-grid landing-calculator-grid" aria-labelledby="calculators-title">
            {calculators.map(({ path, title, description }) => (
              <a key={path} href={path} className="landing-feature">
                <ChevronRightIcon className="landing-feature-icon" aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </a>
            ))}
          </nav>
        </section>

        <section className="landing-wrap landing-cta-wrap" aria-labelledby="cta-title">
          <div className="landing-cta">
            <h2 id="cta-title">Start with your semester.</h2>
            <Link to="/login?mode=signup" className="landing-button landing-button-primary">
              Create free account <ChevronRightIcon aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-wrap landing-footer-inner">
          <a href="#top" className="landing-brand">
            <Logo className="landing-brand-icon" />
            <span>Atten-Dance</span>
          </a>
          <nav className="landing-footer-nav" aria-label="Footer">
            {LANDING_SECTIONS.map(({ id, label }) => <a key={id} href={`#${id}`}>{label}</a>)}
            <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer" className="landing-source">
              <GithubIcon aria-hidden="true" />
              GitHub
            </a>
          </nav>
          <p>© {new Date().getFullYear()} Atten-Dance</p>
        </div>
      </footer>
    </div>
  );
}
