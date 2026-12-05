import { useEffect, useReducer, useRef, useState } from 'react';
import { BookOpenIcon, DashboardIcon, HistoryIcon, ShieldCheckIcon } from '@/components/icons';
import { Logo } from '@/components/logo';
import { calculateDemoAnalytics, INITIAL_SEMESTER, INITIAL_SUBJECTS, INITIAL_TALLY, logDemoEntries, type DemoEntry } from './mock-data';
import { MacPointer } from './stageshow/kit/pointer';
import { useReducedMotion } from './stageshow/kit/reduced-motion';
import './attendance-preview.css';

const featuredId = 'sub-cn';
const walkthroughSubject = 'sub-os';
const previewSubjects = [INITIAL_SUBJECTS.find(subject => subject.id === featuredId)!, ...INITIAL_SUBJECTS.filter(subject => subject.id !== featuredId)];
type Mark = DemoEntry['status'];
type Action = { type: 'select'; id: string } | { type: 'mark'; status: Mark } | { type: 'log' } | { type: 'reset' };
const initialScene = {
  subjectId: featuredId,
  tally: INITIAL_TALLY,
  draft: null as Mark | null,
  receipt: null as { status: Mark; before: number } | null,
};

function updateScene(scene: typeof initialScene, action: Action): typeof initialScene {
  switch (action.type) {
    case 'reset': return initialScene;
    case 'select': return { ...scene, subjectId: action.id, draft: null, receipt: null };
    case 'mark': return { ...scene, draft: action.status, receipt: null };
    case 'log': {
      if (!scene.draft) return scene;
      const { lecture } = scene.tally[scene.subjectId];
      const tally = logDemoEntries(scene.tally, [{ subjectId: scene.subjectId, type: 'lecture', status: scene.draft }]);
      return { ...scene, tally, draft: null, receipt: { status: scene.draft, before: 100 * lecture.attended / lecture.total } };
    }
  }
}
const items = [
  { label: 'Dashboard', icon: DashboardIcon },
  { label: 'Safe skips', icon: ShieldCheckIcon },
  { label: 'History', icon: HistoryIcon },
];

export function AttendancePreview() {
  const frame = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const [{ subjectId, tally, draft, receipt }, dispatch] = useReducer(updateScene, initialScene);
  const [playing, setPlaying] = useState(true);
  const reducedMotion = useReducedMotion();
  const { overall, stats: subjects, threshold } = calculateDemoAnalytics(INITIAL_SEMESTER, previewSubjects, tally);
  const selected = subjects.find(subject => subject.subjectId === subjectId)!;
  const skipCounts = [...new Set(subjects.map(subject => subject.safeSkips.lecture))];
  const shortName = selected.subjectName.replace('Database Management Systems', 'Database Systems');

  useEffect(() => {
    const scene = frame.current;
    const pointer = cursor.current;
    if (!scene || !pointer || !playing || reducedMotion) return;

    let target: HTMLElement | null = null;
    let besideTarget = false;
    const timers: number[] = [];
    function position() {
      if (!target) return;
      const row = target.getBoundingClientRect();
      const box = scene!.getBoundingClientRect();
      const x = besideTarget ? row.right + 4 : row.left + row.width * 0.67;
      pointer!.style.transform = `translate(${x - box.left}px, ${row.top - box.top + row.height / 2}px)`;
    }
    function aim(id: string, beside = false) {
      target = scene!.querySelector(`[data-target="${id}"]`);
      besideTarget = beside;
      position();
    }
    function press(action: Action) {
      pointer!.dataset.pressed = 'true';
      dispatch(action);
      timers.push(window.setTimeout(() => delete pointer!.dataset.pressed, 180));
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.45) return;
      observer.disconnect();
      aim(featuredId);
      const schedule = (after: number, action: () => void) => timers.push(window.setTimeout(action, after));
      schedule(850, () => { pointer.dataset.visible = 'true'; });
      schedule(1300, () => aim(walkthroughSubject));
      schedule(2100, () => press({ type: 'select', id: walkthroughSubject }));
      schedule(3100, () => aim('present'));
      schedule(3900, () => press({ type: 'mark', status: 'attended' }));
      schedule(5100, () => aim('log'));
      schedule(5900, () => press({ type: 'log' }));
      schedule(7100, () => aim('updated-rate', true));
      schedule(9500, () => aim('overall', true));
      schedule(11100, () => setPlaying(false));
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
            if (!playing) dispatch({ type: 'reset' });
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
          <div className="preview-content" onFocusCapture={() => setPlaying(false)} onPointerDownCapture={() => setPlaying(false)}>
            <div className="preview-heading">
              <strong>Semester overview</strong>
              <span>{threshold}% target</span>
            </div>
            <div className="preview-metric-strip">
              <div>
                <span>Overall attendance</span>
                <strong data-target="overall">{overall.percentage.toFixed(1)}%</strong>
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
                    {skipCounts.map(count => <b key={count} data-active={count === selected.safeSkips.lecture || undefined}>{count}</b>)}
                  </span>
                  <small>{selected.safeSkips.lecture === 1 ? 'lecture' : 'lectures'}</small>
                </strong>
                <span className="preview-safe-subject">{shortName}</span>
              </div>
            </div>
            <div className="preview-subjects">
              <div className="preview-list-header"><span>Subject</span><span>Lecture attendance</span></div>
              <ul aria-label="Subject attendance">
                {subjects.map(({ subjectId, subjectName, lecture }) => (
                  <li key={subjectId} data-current={subjectId === selected.subjectId || undefined}>
                    <button type="button" className="preview-row" data-target={subjectId} data-cursor="hand"
                      aria-pressed={subjectId === selected.subjectId}
                      onClick={() => dispatch({ type: 'select', id: subjectId })}>
                      <span><BookOpenIcon /> {subjectName.replace('Database Management Systems', 'Database Systems')}</span>
                      <span data-target={subjectId === selected.subjectId ? 'updated-rate' : undefined}>
                        <span className="preview-before">{subjectId === selected.subjectId && receipt && <span>{receipt.before.toFixed(1)}% → </span>}</span>
                        <span className="preview-current-rate">{lecture.percentage.toFixed(1)}%</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="preview-log">
              <div className="preview-log-heading">
                <strong>{shortName}</strong>
                <span aria-live={playing && !reducedMotion ? 'off' : 'polite'} aria-atomic="true">
                  {receipt && <b>{receipt.status === 'attended' ? 'Present' : 'Bunked'} logged · </b>}
                  {selected.lecture.attended} of {selected.lecture.total} lectures
                </span>
              </div>
              <div className="preview-log-controls" role="group" aria-label={`Log a ${shortName} lecture`}>
                <button type="button" data-target="present" aria-pressed={draft === 'attended'} onClick={() => dispatch({ type: 'mark', status: 'attended' })}>Present</button>
                <button type="button" aria-pressed={draft === 'skipped'} onClick={() => dispatch({ type: 'mark', status: 'skipped' })}>Bunked</button>
                <button type="button" data-target="log" disabled={!draft} onClick={() => dispatch({ type: 'log' })}>Log session</button>
              </div>
            </div>
          </div>
        </div>
        <span ref={cursor} className="preview-pointer" aria-hidden="true"><MacPointer /></span>
      </div>
    </figure>
  );
}
