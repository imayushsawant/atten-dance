import { CommunityInvitation } from '@/components/community-invitation';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AnalyticsIcon, CalculatorIcon, CalendarIcon, ChevronLeftIcon, ChevronRightIcon,
  CloseIcon, CommunityIcon, DashboardIcon, HeartPulseIcon, HistoryIcon, LogoutIcon, MenuIcon,
  MoonIcon, PenLineIcon, SemestersIcon, SettingsIcon, ShieldCheckIcon, SunIcon, TimeWindowIcon,
} from '@/components/icons';
import { Logo } from '@/components/logo';
import { useSession, signOut } from '@/lib/auth-client';
import { useTheme } from '@/lib/theme-provider';
import { api, type Semester } from '@/lib/api';
import './app-shell.css';

const navigation = [
  { to: '/dashboard', icon: DashboardIcon, label: 'Dashboard' },
  { to: '/input', icon: PenLineIcon, label: 'Log Attendance' },
  { to: '/calendar', icon: CalendarIcon, label: 'Calendar' },
  { to: '/analytics', icon: AnalyticsIcon, label: 'Analytics' },
  { to: '/safe-skips', icon: ShieldCheckIcon, label: 'Safe Skips' },
  { to: '/recovery', icon: HeartPulseIcon, label: 'Recovery' },
  { to: '/history', icon: HistoryIcon, label: 'History' },
  { to: '/predictor', icon: CalculatorIcon, label: 'Predictor' },
  { to: '/time-window', icon: TimeWindowIcon, label: 'Time Window' },
  { to: '/semesters', icon: SemestersIcon, label: 'Semesters' },
  { to: '/community', icon: CommunityIcon, label: 'Community' },
  { to: '/settings', icon: SettingsIcon, label: 'Settings' },
];

const mobileNavigation = [
  { to: '/dashboard', icon: DashboardIcon, label: 'Home' },
  { to: '/analytics', icon: AnalyticsIcon, label: 'Analytics' },
  { to: '/input', icon: PenLineIcon, label: 'Log', accessibleLabel: 'Log attendance' },
  { to: '/history', icon: HistoryIcon, label: 'History' },
];
const moreNavigation = navigation.filter(item => !mobileNavigation.some(tab => tab.to === item.to));

function WorkspaceNav({ collapsed = false, onNavigate, items = navigation }: {
  collapsed?: boolean;
  onNavigate?: () => void;
  items?: typeof navigation;
}) {
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const selectedTop = useRef<number | undefined>(undefined);
  const [tooltip, setTooltip] = useState<{ label: string; top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    const dot = navRef.current?.querySelector<HTMLElement>('[aria-current="page"] .workspace-nav-dot');
    if (!dot) return;
    const top = dot.getBoundingClientRect().top;
    const distance = selectedTop.current === undefined ? 0 : selectedTop.current - top;
    if (distance && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dot.animate(
        [{ transform: 'translate(0, ' + distance + 'px)' }, { transform: 'translate(-7px, ' + distance / 2 + 'px)' }, { transform: 'translate(0, 0)' }],
        { duration: 250, easing: 'ease-out' },
      );
    }
    selectedTop.current = top;
  }, [pathname]);

  function showTooltip(link: HTMLAnchorElement, label: string) {
    if (!collapsed) return;
    const box = link.getBoundingClientRect();
    setTooltip({ label, top: box.top + box.height / 2, left: box.right + 16 });
  }

  return (
    <>
      <nav ref={navRef} className="workspace-navigation" aria-label="Workspace" onScroll={() => setTooltip(null)}>
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            aria-label={label}
            className="workspace-nav-link"
            onFocus={(event) => showTooltip(event.currentTarget, label)}
            onBlur={() => setTooltip(null)}
            onMouseEnter={(event) => showTooltip(event.currentTarget, label)}
            onMouseLeave={() => setTooltip(null)}
            onClick={() => { setTooltip(null); onNavigate?.(); }}
          >
            <Icon aria-hidden="true" />
            <span className="workspace-nav-label">{label}</span>
            <span className="workspace-nav-dot" aria-hidden="true" />
          </NavLink>
        ))}
      </nav>
      {collapsed && tooltip && <span className="workspace-tooltip" style={{ top: tooltip.top, left: tooltip.left }} aria-hidden="true">{tooltip.label}</span>}
    </>
  );
}

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(() => {
    const preference = localStorage.getItem('attendance-rail');
    return preference ? preference === 'collapsed' : window.matchMedia('(max-width: 1000px)').matches;
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSemester, setActiveSemester] = useState<Semester | null>(null);
  const [signOutState, setSignOutState] = useState<'idle' | 'pending' | 'error'>('idle');
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const { resolved, setTheme } = useTheme();
  const isDark = resolved === 'dark';
  const ThemeIcon = isDark ? SunIcon : MoonIcon;
  const CollapseIcon = collapsed ? ChevronRightIcon : ChevronLeftIcon;
  const collapseLabel = collapsed ? 'Expand navigation' : 'Collapse navigation';
  const moreIsCurrent = moreNavigation.some(({ to }) => pathname === to || pathname.startsWith(to + '/'));

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
    drawerRef.current?.close();
    let current = true;
    api.semesters.getActive()
      .then((semester) => { if (current) setActiveSemester(semester); })
      .catch(() => {});
    return () => { current = false; };
  }, [pathname]);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 760px)');
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (!event.matches) drawerRef.current?.close();
    }
    mobile.addEventListener('change', closeOnDesktop);
    return () => mobile.removeEventListener('change', closeOnDesktop);
  }, []);

  function toggleRail() {
    localStorage.setItem('attendance-rail', collapsed ? 'expanded' : 'collapsed');
    setCollapsed(!collapsed);
  }

  async function handleSignOut() {
    if (signOutState === 'pending') return;
    setSignOutState('pending');
    try {
      const result = await signOut();
      if (result.error) throw result.error;
      window.location.assign('/login');
    } catch {
      setSignOutState('error');
    }
  }

  return (
    <div className="workspace" data-collapsed={collapsed}>
      <a className="workspace-skip" href="#workspace-content">Skip to content</a>
      <header className="workspace-header">
        <Link to="/dashboard" className="workspace-brand"><Logo />Atten-Dance</Link>
        <div className="workspace-header-actions">
          {activeSemester && (
            <Link to="/semesters" className="status-badge workspace-semester" title={activeSemester.name}>
              <SemestersIcon size={15} aria-hidden="true" />
              <span>{activeSemester.name}</span>
            </Link>
          )}
          <button
            type="button"
            className="icon-button icon-button-quiet"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
          >
            <ThemeIcon aria-hidden="true" />
          </button>
        </div>
      </header>

      <aside className="workspace-rail" aria-label="Desktop navigation">
        <WorkspaceNav collapsed={collapsed} />
        <div className="workspace-rail-footer">
          <AccountPanel onSignOut={handleSignOut} pending={signOutState === 'pending'} />
          <button type="button" onClick={toggleRail} aria-label={collapseLabel} aria-expanded={!collapsed} className="workspace-collapse" title={collapseLabel}>
            <CollapseIcon aria-hidden="true" />
            <span className="workspace-nav-label">Collapse rail</span>
          </button>
        </div>
      </aside>

      <dialog
        ref={drawerRef}
        id="workspace-drawer"
        className="workspace-drawer"
        aria-labelledby="workspace-drawer-title"
        onClose={() => setDrawerOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <div className="workspace-drawer-body">
          <div className="workspace-drawer-header">
            <h2 id="workspace-drawer-title">More</h2>
            <button type="button" className="icon-button icon-button-quiet" aria-label="Close more tools" onClick={() => drawerRef.current?.close()}><CloseIcon aria-hidden="true" /></button>
          </div>
          <WorkspaceNav items={moreNavigation} onNavigate={() => drawerRef.current?.close()} />
          <div className="workspace-rail-footer">
            <AccountPanel onSignOut={handleSignOut} pending={signOutState === 'pending'} onNavigate={() => drawerRef.current?.close()} />
          </div>
          {signOutState === 'error' && <p className="p-4 text-risk" role="alert">Could not sign out. Try again.</p>}
        </div>
      </dialog>

      <main id="workspace-content" ref={mainRef} tabIndex={-1} className="workspace-main">
        <div className="app-page workspace-content"><Outlet /><CommunityInvitation /></div>
      </main>
      <nav className="workspace-tab-bar" aria-label="Main navigation">
        {mobileNavigation.map(({ to, icon: Icon, label, accessibleLabel }) => (
          <NavLink key={to} to={to} end aria-label={accessibleLabel}
            className="workspace-tab" data-primary={to === '/input' || undefined}>
            <span className="workspace-tab-icon"><Icon aria-hidden="true" /></span>
            <span>{label}</span>
          </NavLink>
        ))}
        <button type="button" className="workspace-tab" aria-current={moreIsCurrent ? 'true' : undefined}
          aria-haspopup="dialog" aria-expanded={drawerOpen} aria-controls="workspace-drawer"
          onClick={() => { drawerRef.current?.showModal(); setDrawerOpen(true); }}>
          <span className="workspace-tab-icon"><MenuIcon aria-hidden="true" /></span>
          <span>More</span>
        </button>
      </nav>
      {signOutState !== 'idle' && <p className="app-toast workspace-toast" role="status">{signOutState === 'pending' ? 'Signing out…' : 'Could not sign out. Try again.'}</p>}
    </div>
  );
}

function AccountPanel({ onSignOut, pending, onNavigate }: { onSignOut: () => void; pending: boolean; onNavigate?: () => void }) {
  const { data: session } = useSession();
  const user = session?.user;
  if (!user) return null;

  const initials = (user.name || user.email).trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  return (
    <div className="workspace-account">
      <Link to="/settings" className="workspace-account-user" onClick={onNavigate} aria-label="Account settings" title="Account settings">
        {user.image
          ? <img className="workspace-avatar" src={user.image} alt="" referrerPolicy="no-referrer" />
          : <span className="workspace-avatar" aria-hidden="true">{initials}</span>}
        <span className="workspace-account-name">{user.name || user.email}</span>
      </Link>
      <button type="button" className="icon-button icon-button-quiet" aria-label="Sign out" title="Sign out" disabled={pending} onClick={onSignOut}>
        <LogoutIcon aria-hidden="true" />
      </button>
    </div>
  );
}
