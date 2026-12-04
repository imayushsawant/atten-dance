import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronRightIcon, MoonIcon, SunIcon } from '@/components/icons';
import { Logo } from '@/components/logo';
import { useTheme } from '@/lib/theme-provider';
import { calculators, type Calculator } from '@/lib/public-calculators';
import { calculateAttendance } from '@/lib/public-attendance.mjs';

export default function PublicCalculator({ calculator }: { calculator: Calculator }) {
  const [attended, setAttended] = useState('30');
  const [total, setTotal] = useState('40');
  const [target, setTarget] = useState('75');
  const { resolved, setTheme } = useTheme();
  const dark = resolved === 'dark';
  const ThemeIcon = dark ? SunIcon : MoonIcon;
  const fixed = calculator.mode === 'target';
  const threshold = fixed ? 75 : Number(target);

  let result: ReturnType<typeof calculateAttendance> | null = null;
  try {
    if (attended.trim() && total.trim() && (fixed || target.trim())) {
      result = calculateAttendance(Number(attended), Number(total), threshold);
    }
  } catch {
    // The form displays validation feedback below the fields.
  }

  const priority = fixed ? 'attendance' : calculator.mode;
  const percentage = result?.percentage;
  const results = [
    { key: 'attendance', label: 'Current attendance', value: percentage == null ? null : percentage.toFixed(2) + '%' },
    { key: 'bunk', label: 'Safe classes to miss', value: result?.safeSkips },
    { key: 'recovery', label: 'Consecutive classes to attend', value: result?.recovery },
  ].sort((a, b) => Number(b.key === priority) - Number(a.key === priority));

  return (
    <div className="attendance-landing calculator-page">
      <header className="landing-wrap calculator-nav">
        <Link to="/" className="landing-brand"><Logo className="landing-brand-icon" />Atten-Dance</Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <button type="button" className="landing-theme" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            <ThemeIcon aria-hidden="true" />
          </button>
          <Link to="/login?mode=signup" className="landing-button landing-button-primary">Sign up</Link>
        </div>
      </header>

      <main className="landing-wrap calculator-content">
        <div className="calculator-hero">
          <header>
            <h1>{calculator.title}</h1>
            <p className="landing-intro">{calculator.description}</p>
          </header>
          <section className="app-panel app-ui calculator-tool" aria-label="Attendance calculator">
            <div className="calculator-fields">
              <label><span className="field-label">Classes attended</span><input className="w-full" type="number" min="0" max="1000000" step="1" value={attended} onChange={event => setAttended(event.target.value)} /></label>
              <label><span className="field-label">Total classes</span><input className="w-full" type="number" min="0" max="1000000" step="1" value={total} onChange={event => setTotal(event.target.value)} /></label>
              <label><span className="field-label">Target (%)</span><input className="w-full" type="number" min="1" max="100" step="1" value={fixed ? '75' : target} readOnly={fixed} onChange={event => setTarget(event.target.value)} /></label>
            </div>
            <div aria-live="polite" className="calculator-results">
              {result ? (
                <>
                  <dl>
                    {results.map(item => (
                      <div key={item.key}>
                        <dt className="app-meta">{item.label}</dt>
                        <dd className={item.value != null ? 'metric' : 'text-sm'}>
                          {item.value ?? (item.key === 'recovery' ? 'Unreachable by attending future classes alone' : 'Not available yet')}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="status-badge" data-tone={result.percentage === null ? undefined : result.meetsTarget ? 'positive' : 'negative'}>
                    {result.percentage === null ? 'No classes have been held yet.' : result.meetsTarget ? 'You meet your attendance target.' : 'You are below your attendance target.'}
                  </p>
                </>
              ) : (
                <p className="text-risk">Enter whole numbers. Classes attended must be at or below the total, and the target must be 1–100%.</p>
              )}
            </div>
          </section>
        </div>

        <section className="calculator-details">
          <h2>How to calculate attendance</h2>
          <p>Attendance percentage = attended classes ÷ total classes × 100. Safe skips assume every future skipped class increases the total by one. Recovery assumes every future class is attended.</p>
          <p>This calculator counts all sessions equally. If your college calculates lecture and lab percentages separately, use the full Atten-Dance tracker to model your actual rules.</p>
          <Link to="/login?mode=signup" className="landing-button landing-button-primary">Track my attendance <ChevronRightIcon aria-hidden="true" /></Link>
        </section>
        <section className="calculator-details">
          <h2>Other free calculators</h2>
          <nav className="calculator-links" aria-label="Other free calculators">
            {calculators.filter(item => item.path !== calculator.path).map(item => (
              <Link key={item.path} to={item.path}>{item.title} <ChevronRightIcon size={16} aria-hidden="true" /></Link>
            ))}
          </nav>
        </section>
      </main>
    </div>
  );
}
