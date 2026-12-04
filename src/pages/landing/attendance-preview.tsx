import { BookOpenIcon, DashboardIcon, HistoryIcon, ShieldCheckIcon } from '@/components/icons';
import { Logo } from '@/components/logo';
import { calculateDemoAnalytics, INITIAL_SEMESTER, INITIAL_SUBJECTS, INITIAL_TALLY } from './mock-data';
import './attendance-preview.css';

const { overall, stats, threshold } = calculateDemoAnalytics(INITIAL_SEMESTER, INITIAL_SUBJECTS, INITIAL_TALLY);
const featuredSubject = stats.find(({ subjectId }) => subjectId === 'sub-cn')!;
const subjects = [featuredSubject, ...stats.filter(({ subjectId }) => subjectId !== featuredSubject.subjectId)];
const items = [
  { label: 'Dashboard', icon: DashboardIcon },
  { label: 'Safe skips', icon: ShieldCheckIcon },
  { label: 'History', icon: HistoryIcon },
];

export function AttendancePreview() {
  return (
    <figure className="attendance-preview" aria-label={`Sample attendance dashboard. Overall attendance is ${overall.percentage.toFixed(1)} percent. You can safely miss ${featuredSubject.safeSkips.lecture} ${featuredSubject.subjectName} lectures with a ${threshold}% target.`}>
      <div className="preview-frame" aria-hidden="true">
        <div className="preview-chrome">
          <span className="preview-chrome-dots"><i /><i /><i /></span>
          <span>canibunk.in/dashboard</span>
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
              <div className="preview-safe">
                <span><ShieldCheckIcon /> Safe skips</span>
                <strong>{featuredSubject.safeSkips.lecture} <small>lectures</small></strong>
                <span className="preview-safe-subject">{featuredSubject.subjectName}</span>
              </div>
            </div>
            <div className="preview-subjects">
              <div className="preview-list-header"><span>Subject</span><span>Lectures</span></div>
              {subjects.map(({ subjectId, subjectName, lecture }) => (
                <div className="preview-row" key={subjectId} data-current={subjectId === featuredSubject.subjectId || undefined}>
                  <span><BookOpenIcon /> {subjectName.replace('Database Management Systems', 'Database Systems')}</span>
                  <span>{lecture.percentage.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
