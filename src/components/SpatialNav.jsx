import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const STEPS = [
  { path: '/bai-tap-1/demo', label: 'Demo 1', short: 'Demo 1' },
  { path: '/bai-tap-1', label: 'Report 1', short: 'R1' },
  { path: '/', label: 'Home', short: 'Home' },
  { path: '/bai-tap-2', label: 'Report 2', short: 'R2' },
  { path: '/bai-tap-2/demo', label: 'Demo 2', short: 'Demo 2' },
  { path: '/bai-tap-3', label: 'Project 3', short: 'P3' },
];

export default function SpatialNav({
  currentPath,
  leftTarget,
  leftLabel,
  rightTarget,
  rightLabel,
}) {
  const nav = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'ArrowLeft' && leftTarget) {
        e.preventDefault();
        nav(leftTarget);
      } else if (e.key === 'ArrowRight' && rightTarget) {
        e.preventDefault();
        nav(rightTarget);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nav, leftTarget, rightTarget]);

  return (
    <nav className="spatial-nav" aria-label="Spatial navigation">
      {/* Left button */}
      <div className="spatial-nav-col spatial-col-left">
        {leftTarget ? (
          <Link to={leftTarget} className="spatial-btn btn-left" title={`Go to: ${leftLabel} (Key ←)`}>
            <span className="spatial-arrow">←</span>
            <div className="spatial-btn-content">
              <span className="spatial-btn-label">{leftLabel}</span>
              <span className="key-hint">Key ←</span>
            </div>
          </Link>
        ) : (
          <span className="spatial-btn-placeholder" />
        )}
      </div>

      {/* Center Roadmap Breadcrumb */}
      <div className="spatial-nav-center">
        <div className="spatial-breadcrumbs">
          {STEPS.map((s, idx) => {
            const isActive = s.path === currentPath;
            return (
              <div key={s.path} className="crumb-wrap">
                <Link
                  to={s.path}
                  className={`crumb-node ${isActive ? 'active' : ''}`}
                  title={s.label}
                >
                  <span className="crumb-dot" />
                  <span className="crumb-text">{s.label}</span>
                </Link>
                {idx < STEPS.length - 1 && <span className="crumb-separator">─</span>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right button */}
      <div className="spatial-nav-col spatial-col-right">
        {rightTarget ? (
          <Link to={rightTarget} className="spatial-btn btn-right" title={`Go to: ${rightLabel} (Key →)`}>
            <div className="spatial-btn-content">
              <span className="spatial-btn-label">{rightLabel}</span>
              <span className="key-hint">Key →</span>
            </div>
            <span className="spatial-arrow">→</span>
          </Link>
        ) : (
          <span className="spatial-btn-placeholder" />
        )}
      </div>
    </nav>
  );
}
