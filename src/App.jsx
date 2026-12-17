import { useEffect, useRef, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Ex1Intro from './pages/Ex1Intro.jsx';
import Ex1Demo from './pages/Ex1Demo.jsx';
import Ex2Intro from './pages/Ex2Intro.jsx';
import Ex2Demo from './pages/Ex2Demo.jsx';
import Ex3 from './pages/Ex3.jsx';

const ROUTE_POSITIONS = {
  '/bai-tap-1/demo': -2,
  '/bai-tap-1': -1,
  '/': 0,
  '/bai-tap-2': 1,
  '/bai-tap-2/demo': 2,
};

export default function App() {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const [animClass, setAnimClass] = useState('page-enter-fade');

  useEffect(() => {
    const prevPath = prevPathRef.current;
    const currPath = location.pathname;

    if (currPath === '/bai-tap-3' && prevPath !== '/bai-tap-3') {
      setAnimClass('page-slide-from-bottom');
    } else if (prevPath === '/bai-tap-3' && currPath === '/') {
      setAnimClass('page-slide-from-top');
    } else {
      const prevPos = ROUTE_POSITIONS[prevPath] ?? 0;
      const currPos = ROUTE_POSITIONS[currPath] ?? 0;

      if (currPos > prevPos) {
        setAnimClass('page-slide-from-right');
      } else if (currPos < prevPos) {
        setAnimClass('page-slide-from-left');
      } else {
        setAnimClass('page-enter-fade');
      }
    }

    prevPathRef.current = currPath;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div
      className={`spatial-viewport ${animClass}`}
      key={location.pathname}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setAnimClass('');
      }}
    >
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/bai-tap-1" element={<Ex1Intro />} />
        <Route path="/bai-tap-1/demo" element={<Ex1Demo />} />
        <Route path="/bai-tap-2" element={<Ex2Intro />} />
        <Route path="/bai-tap-2/demo" element={<Ex2Demo />} />
        <Route path="/bai-tap-3" element={<Ex3 />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
