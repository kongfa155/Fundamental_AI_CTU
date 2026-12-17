import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const MEMBERS = [
  {
    name: 'Đào Công Pha',
    role: 'Team Leader',
    initials: 'CP',
    isLeader: true,
  },
  {
    name: 'Nguyễn Phúc Thuận Lợi',
    role: 'Member',
    initials: 'TL',
    isLeader: false,
  },
  {
    name: 'Trần Quốc Tuấn Duy',
    role: 'Member',
    initials: 'TD',
    isLeader: false,
  },
  {
    name: 'Ngô Hưng Thịnh',
    role: 'Member',
    initials: 'HT',
    isLeader: false,
  },
];

export default function Home() {
  const nav = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nav('/bai-tap-1');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nav('/bai-tap-2');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        nav('/bai-tap-3');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nav]);

  return (
    <div className="home-hub-page edge-layout">
      {/* Decorative ambient background lights */}
      <div className="ambient-glow glow-pink" />
      <div className="ambient-glow glow-cyan" />
      <div className="ambient-glow glow-blue" />

      {/* Central Content: Hero + About Us directly on the main page */}
      <div className="home-center-stage">
        <header className="graffiti-hero">
          <div className="graffiti-title-wrap">
            <h1 className="graffiti-title">
              <span className="graffiti-line-1">Welcome, everyone,</span>
              <span className="graffiti-line-2">to our group project report</span>
            </h1>
          </div>

          <p className="graffiti-subtitle">
            Foundations of Artificial Intelligence &bull; Research &amp; Experimental AI Implementation Report
          </p>

          <div className="graffiti-tags-ribbon">
            <span className="gtag gtag-magenta">Deep Learning</span>
            <span className="gtag gtag-blue">YOLO Fall Detection</span>
            <span className="gtag gtag-teal">Route Planning &amp; A*</span>
            <span className="gtag gtag-purple">CS221 Logic</span>
          </div>

          <div className="hub-guide-pill">
            <span>
              Use arrow keys <b>←</b> (Project 1), <b>→</b> (Project 2), <b>↓</b> (Project 3) or hover over the screen edges
            </span>
          </div>
        </header>

        {/* About Us displayed directly on Home */}
        <section className="home-about-section" aria-label="About Us">
          <div className="home-about-header">
            <span className="sheet-badge">ABOUT US</span>
            <h2 className="home-about-title">Project Team Members</h2>
          </div>

          <div className="sheet-members-grid home-members-grid">
            {MEMBERS.map((m, i) => (
              <div className={`sheet-member-card ${m.isLeader ? 'is-leader' : ''}`} key={i}>
                <div className="member-avatar-box">
                  <span>{m.initials}</span>
                </div>
                <div className="member-info-box">
                  <h3 className="sheet-member-name">{m.name}</h3>
                  <div className="sheet-role-wrap">
                    <span className={`sheet-role-badge ${m.isLeader ? 'role-lead' : 'role-mem'}`}>
                      {m.role}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* LEFT BUTTON: Project 1 */}
      <Link
        to="/bai-tap-1"
        className="edge-btn edge-btn-left"
        title="Project 1 Report (Press ←)"
      >
        <div className="edge-arrow-box arrow-left">
          <span className="arrow-glyph">←</span>
          <span className="edge-key-chip">Key ←</span>
        </div>
        <div className="edge-reveal-content">
          <div className="edge-meta">
            <span className="edge-tag edge-tag-blue">PROJECT 1</span>
            <span className="edge-subtag">Computer Vision</span>
          </div>
          <h2 className="edge-title">Project 1 Report</h2>
          <p className="edge-desc">
            Real-time fall detection with 7 YOLO &amp; RT-DETR models
          </p>
          <div className="edge-action-hint">
            <span>Read report &bull; Press ← again for live Demo</span>
          </div>
        </div>
      </Link>

      {/* RIGHT BUTTON: Project 2 */}
      <Link
        to="/bai-tap-2"
        className="edge-btn edge-btn-right"
        title="Project 2 Report (Press →)"
      >
        <div className="edge-reveal-content content-right">
          <div className="edge-meta meta-right">
            <span className="edge-subtag">Search &amp; Graph</span>
            <span className="edge-tag edge-tag-green">PROJECT 2</span>
          </div>
          <h2 className="edge-title">Project 2 Report</h2>
          <p className="edge-desc">
            Route planning with UCS &amp; A* search algorithms
          </p>
          <div className="edge-action-hint">
            <span>Read algorithms &bull; Press → again for Demo</span>
          </div>
        </div>
        <div className="edge-arrow-box arrow-right">
          <span className="arrow-glyph">→</span>
          <span className="edge-key-chip">Key →</span>
        </div>
      </Link>

      {/* BOTTOM BUTTON: Project 3 */}
      <Link
        to="/bai-tap-3"
        className="edge-btn edge-btn-bottom"
        title="Project 3 Report (Press ↓)"
      >
        <div className="edge-reveal-content content-bottom">
          <div className="edge-meta meta-center">
            <span className="edge-tag edge-tag-purple">PROJECT 3</span>
            <span className="edge-subtag">CS221 Logic</span>
          </div>
          <h3 className="edge-title">Project 3 Report</h3>
          <p className="edge-desc">
            Formal Logic — Knowledge representation &amp; automated reasoning (CS221)
          </p>
          <div className="edge-action-hint">
            <span>View Project 3 content (Key ↓)</span>
          </div>
        </div>
        <div className="edge-arrow-box arrow-down">
          <span className="arrow-glyph">↓</span>
          <span className="edge-key-chip">Key ↓</span>
        </div>
      </Link>
    </div>
  );
}
