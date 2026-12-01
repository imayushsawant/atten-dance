import {
  BookOpenIcon,
  DashboardIcon,
  HistoryIcon,
  ShieldCheckIcon,
} from '@/components/icons';
import { Logo } from '@/components/logo';
import { calculateDemoAnalytics, INITIAL_SEMESTER, INITIAL_SUBJECTS, INITIAL_TALLY } from './mock-data';
import { Card } from './stageshow/kit/parts/Card';
import { Row } from './stageshow/kit/parts/Row';
import { Bar, Window } from './stageshow/kit/window';
import './attendance-preview.css';

const { overall, stats, threshold } = calculateDemoAnalytics(INITIAL_SEMESTER, INITIAL_SUBJECTS, INITIAL_TALLY);
const featuredSubjectId = 'sub-cn';
const featuredSubject = stats.find(({ subjectId }) => subjectId === featuredSubjectId)!;
const previewSubjects = [featuredSubject, ...stats.filter(({ subjectId }) => subjectId !== featuredSubjectId)];

const SIDEBAR = [
  { label: 'Overview', icon: DashboardIcon },
  { label: 'Safe skips', icon: ShieldCheckIcon },
  { label: 'History', icon: HistoryIcon },
];

export function AttendancePreview() {
  return (
    <figure
      className="attendance-preview"
      aria-label={`Sample attendance dashboard. You can safely miss ${featuredSubject.safeSkips.lecture} ${featuredSubject.subjectName} lectures with a ${threshold}% target.`}
    >
      <div className="ss-stage attendance-preview-stage" aria-hidden="true">
        <div className="attendance-preview-frame">
          <Window url="canibunk.in/dashboard" chrome="hairline" className="attendance-preview-window">
            <div className="attendance-preview-sidebar">
              <div className="attendance-preview-brand">
                <Logo className="attendance-preview-logo" />
                Atten-Dance
              </div>
              {SIDEBAR.map(({ label, icon: Icon }, index) => (
                <div key={label} className="attendance-preview-nav" data-current={index === 0 || undefined}>
                  <Icon />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <div className="attendance-preview-content">
              <div className="attendance-preview-heading">
                <span>Semester overview</span>
                <span>{threshold}% target</span>
              </div>

              <Card pad="small" gap={7} tone="sunken" className="attendance-preview-metric">
                <div className="attendance-preview-metric-top">
                  <span>Overall attendance</span>
                  <strong>{overall.percentage.toFixed(1)}%</strong>
                </div>
                <div className="attendance-preview-track">
                  <div className="attendance-preview-fill" style={{ width: overall.percentage + '%' }} />
                  <div className="attendance-preview-target" style={{ left: threshold + '%' }} />
                </div>
              </Card>

              <div className="attendance-preview-list">
                <p>Lecture attendance</p>
                {previewSubjects.map(({ subjectId, subjectName, lecture }, index) => (
                  <Row
                    key={subjectId}
                    className="attendance-preview-row"
                    data-extra={index > 0 ? index : undefined}
                    pad={8}
                    selected={subjectId === featuredSubjectId}
                    lead={<BookOpenIcon className="attendance-preview-book" />}
                    title={subjectName.replace('Database Management Systems', 'Database Systems')}
                    meta={lecture.percentage.toFixed(1) + '%'}
                  />
                ))}
                {[90, 65, 80].map((width) => (
                  <Row key={width} className="attendance-preview-tail" pad={8} title={<Bar w={width} />} />
                ))}
              </div>
            </div>
          </Window>
        </div>

        <Card pad="medium" gap={0} lift className="attendance-preview-detail">
          <span className="attendance-preview-detail-label"><ShieldCheckIcon /> Safe skips</span>
          <div className="attendance-preview-result">
            <strong>{featuredSubject.safeSkips.lecture}</strong>
            <span>lectures</span>
          </div>
          <p>{featuredSubject.subjectName}</p>
        </Card>
      </div>
    </figure>
  );
}
