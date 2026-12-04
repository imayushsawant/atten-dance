import { useEffect, useRef, useState } from 'react';
import { BookOpenIcon, DashboardIcon, HistoryIcon, ShieldCheckIcon } from '@/components/icons';
import { Logo } from '@/components/logo';
import { calculateDemoAnalytics, INITIAL_SEMESTER, INITIAL_SUBJECTS, INITIAL_TALLY } from './mock-data';
import { MacPointer } from './stageshow/kit/pointer';
import { useReducedMotion } from './stageshow/kit/reduced-motion';
import './attendance-preview.css';

const { overall, stats, threshold } = calculateDemoAnalytics(INITIAL_SEMESTER, INITIAL_SUBJECTS, INITIAL_TALLY);
const featuredSubject = stats.find(({ subjectId }) => subjectId === 'sub-cn')!;
const subjects = [featuredSubject, ...stats.filter(({ subjectId }) => subjectId !== featuredSubject.subjectId)];
const skipCounts = [...new Set(subjects.map(subject => subject.safeSkips.lecture))].sort((a, b) => a - b);
const items = [
  { label: 'Dashboard', icon: DashboardIcon },
  { label: 'Safe skips', icon: ShieldCheckIcon },
  { label: 'History', icon: HistoryIcon },
];

export function AttendancePreview() {
  const frame = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const [subjectId, selectSubject] = useState(featuredSubject.subjectId);
  const [playing, setPlaying] = useState(true);
  const reducedMotion = useReducedMotion();
  const selected = subjects.find(subject => subject.subjectId === subjectId)!;

  useEffect(() => {
    const scene = frame.current;
    const pointer = cursor.current;
    if (!scene || !pointer || !playing || reducedMotion) return;

    let target: HTMLElement | null = null;
    const timers: number[] = [];
    function position() {
      if (!target) return;
      const row = target.getBoundingClientRect();
      const box = scene!.getBoundingClientRect();
      pointer!.style.transform = `translate(${row.left - box.left + row.width * 0.67}px, ${row.top - box.top + row.height / 2}px)`;
    }
    function aim(id: string) {
      target = scene!.querySelector(`[data-target="${id}"]`);
      position();
    }
    function press(id: string) {
      pointer!.dataset.pressed = 'true';
      selectSubject(id);
      timers.push(window.setTimeout(() => delete pointer!.dataset.pressed, 180));
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.45) return;
      observer.disconnect();
      aim(featuredSubject.subjectId);
      const schedule = (after: number, action: () => void) => timers.push(window.setTimeout(action, after));
      schedule(850, () => { pointer.dataset.visible = 'true'; });
      schedule(1350, () => aim('sub-os'));
      schedule(2100, () => press('sub-os'));
      schedule(5100, () => aim(featuredSubject.subjectId));
      schedule(5850, () => press(featuredSubject.subjectId));
      schedule(6650, () => setPlaying(false));
    }, { threshold: 0.45 });
    observer.observe(scene);
    const resize = new ResizeObserver(position);
    resize.observe(scene);
    return () => {
      observer.disconnect();
      resize.disconnect();
      timers.forEach(window.clearTimeout);
      delete pointer.dataset.visible;
      delete pointer.dataset.pressed;
    };
  }, [playing, reducedMotion]);

  return (
    <figure className="attendance-preview" aria-label="Interactive sample attendance dashboard">
      <div className="preview-frame ss-stage ss-window" ref={frame}>
        <div className="preview-chrome">
          <span className="preview-chrome-dots"><i /><i /><i /></span>
          <span>canibunk.in/dashboard</span>
          <button type="button" className="preview-playback" aria-label={playing ? 'Stop walkthrough' : 'Replay walkthrough'} onClick={() => {
            if (!playing) selectSubject(featuredSubject.subjectId);
            setPlaying(!playing);
          }}>{playing ? 'Stop' : 'Replay'}</button>
        </div>
        <div className="preview-app-header">
          <span><Logo /> Atten-Dance</span>
          <span className="status-badge">{INITIAL_SEMESTER.name}</span>
        </div>
        <div className="preview-workspace">
          <div className="preview-rail">
            {items.map(({ label, icon: Icon }, index) => (
              <span key={label} data-current={index === 0 || undefined}><Icon />{label}</span>
            ))}
          </div>
          <div className="preview-content">
            <div className="preview-heading">
              <strong>Semester overview</strong>
              <span>{threshold}% target</span>
            </div>
            <div className="preview-metric-strip">
              <div>
                <span>Overall attendance</span>
                <strong>{overall.percentage.toFixed(1)}%</strong>
                <div className="dashboard-progress">
                  <span style={{ width: overall.percentage + '%' }} />
                  <i style={{ left: threshold + '%' }} />
                </div>
              </div>
              <div className="preview-safe" aria-live={playing && !reducedMotion ? 'off' : 'polite'} aria-atomic="true">
                <span><ShieldCheckIcon /> Safe skips</span>
                <strong className="preview-result">
                  <span className="sr-only">{selected.safeSkips.lecture} </span>
                  <span className="preview-count" aria-hidden="true">
                    <span style={{ transform: `translateY(-${skipCounts.indexOf(selected.safeSkips.lecture)}em)` }}>
                      {skipCounts.map(count => <b key={count}>{count}</b>)}
                    </span>
                  </span>
                  <small>{selected.safeSkips.lecture === 1 ? 'lecture' : 'lectures'}</small>
                </strong>
                <span className="preview-safe-subject">{selected.subjectName.replace('Database Management Systems', 'Database Systems')}</span>
              </div>
            </div>
            <div className="preview-subjects">
              <div className="preview-list-header"><span>Subject</span><span>Lecture attendance</span></div>
              <ul aria-label="Subject attendance">
                {subjects.map(({ subjectId, subjectName, lecture }) => (
                  <li key={subjectId} data-current={subjectId === selected.subjectId || undefined}>
                    <button type="button" className="preview-row" data-target={subjectId} data-cursor="hand"
                      aria-pressed={subjectId === selected.subjectId} onFocus={() => setPlaying(false)}
                      onClick={() => { setPlaying(false); selectSubject(subjectId); }}>
                      <span><BookOpenIcon /> {subjectName.replace('Database Management Systems', 'Database Systems')}</span>
                      <span>{lecture.percentage.toFixed(1)}%</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <span ref={cursor} className="preview-pointer" aria-hidden="true"><MacPointer /></span>
      </div>
    </figure>
  );
}
