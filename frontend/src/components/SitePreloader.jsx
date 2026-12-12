import React, { useEffect, useState } from 'react';
import logoImg from '../assets/orianaa-club-logo.png';

export const PRELOAD_DISPLAY_DURATION_MS = 2500;
export const PRELOAD_EXIT_DURATION_MS = 500;

export default function SitePreloader({
  displayDurationMs = PRELOAD_DISPLAY_DURATION_MS,
  exitDurationMs = PRELOAD_EXIT_DURATION_MS,
}) {
  const [isVisible, setIsVisible] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!isVisible) return undefined;

    let unmountTimer;
    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
      unmountTimer = window.setTimeout(() => {
        setIsVisible(false);
      }, exitDurationMs);
    }, displayDurationMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [isVisible, displayDurationMs, exitDurationMs]);

  if (!isVisible) return null;

  return (
    <div
      className={`site-preloader${isExiting ? ' site-preloader--exiting' : ''}`}
      role="status"
      aria-label="Saptagiri Resorts and Orianaa Prestige Club are loading"
    >
      <div className="site-preloader__content">
        <img
          className="site-preloader__emblem"
          src={logoImg}
          alt="Orianaa Prestige Club"
        />
        <p className="site-preloader__tagline">A private world, distinctly yours</p>
        <span className="site-preloader__rule" />
      </div>
    </div>
  );
}
