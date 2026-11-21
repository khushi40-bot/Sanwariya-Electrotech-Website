import React, { useEffect, useRef, useState } from 'react';
import '../styles/ConstructionPreloader.css';

const LOAD_DURATION = 3000;
const EXIT_DURATION = 880;
const PHASES = ['DESIGN', 'STRUCTURE', 'BUILD', 'HANDOVER'];

function ConstructionScene() {
  return (
    <svg
      className="construction-preloader__scene"
      viewBox="0 0 540 320"
      role="img"
      aria-label="A building frame being assembled beside a construction crane"
    >
      <defs>
        <linearGradient id="preloaderBeam" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#d8bd91" />
          <stop offset="1" stopColor="#a77e4f" />
        </linearGradient>
      </defs>
      <path className="construction-preloader__ground" d="M48 281H495" />
      <g className="construction-preloader__building">
        <path className="construction-preloader__foundation" d="M128 278H363M143 278V264H348V278" />
        <path className="construction-preloader__column" d="M158 263V128M215 263V128M276 263V128M333 263V128" />
        <path className="construction-preloader__slab construction-preloader__slab--one" d="M143 250H348" />
        <path className="construction-preloader__slab construction-preloader__slab--two" d="M143 211H348" />
        <path className="construction-preloader__slab construction-preloader__slab--three" d="M143 172H348" />
        <path className="construction-preloader__slab construction-preloader__slab--four" d="M143 133H348" />
        <path className="construction-preloader__roof" d="M132 126H359" />
        <path className="construction-preloader__window" d="M174 229V213H199V229M231 190V174H260V190M290 151V135H317V151M174 249V229M231 211V190M290 172V151" />
        <path className="construction-preloader__detail" d="M143 261H348M158 128L170 116H333L348 128" />
      </g>
      <g className="construction-preloader__crane">
        <path className="construction-preloader__mast" d="M403 278V68H420V278M394 278H430M403 104H420M403 140H420M403 176H420M403 212H420M403 68L420 104M420 68L403 104M403 104L420 140M420 104L403 140M403 140L420 176M420 140L403 176M403 176L420 212M420 176L403 212M403 212L420 248M420 212L403 248" />
        <path className="construction-preloader__jib" d="M91 68H486M91 68L119 51H385L403 68M420 68L447 51H486V68M119 51V68M385 51V68M447 51V68" />
        <path className="construction-preloader__cable" d="M467 68V166" />
        <g className="construction-preloader__load">
          <path d="M453 167H481V190H453Z" fill="url(#preloaderBeam)" />
          <path d="M467 190V201Q467 210 457 210" />
        </g>
        <path className="construction-preloader__light" d="M91 68H486" />
      </g>
      <g className="construction-preloader__materials">
        <path d="M75 278V260H112V278M80 260V249H106V260M84 249V239H101V249" />
      </g>
    </svg>
  );
}

export default function ConstructionPreloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [activePhase, setActivePhase] = useState(0);
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const progressTimerRef = useRef(null);
  const finishTimerRef = useRef(null);
  const removeTimerRef = useRef(null);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reducedMotion ? 700 : LOAD_DURATION;
    const startedAt = performance.now();

    const complete = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      setProgress(100);
      setActivePhase(PHASES.length - 1);
      finishTimerRef.current = window.setTimeout(() => {
        setExiting(true);
        removeTimerRef.current = window.setTimeout(() => onCompleteRef.current?.(), reducedMotion ? 180 : EXIT_DURATION);
      }, reducedMotion ? 0 : 220);
    };

    progressTimerRef.current = window.setInterval(() => {
      const ratio = Math.min((performance.now() - startedAt) / duration, 1);
      const nextProgress = Math.floor(ratio * 100);
      setProgress(nextProgress);
      setActivePhase(Math.min(PHASES.length - 1, Math.floor(ratio * PHASES.length)));
      if (ratio >= 1) {
        window.clearInterval(progressTimerRef.current);
        complete();
      }
    }, 32);

    return () => {
      window.clearInterval(progressTimerRef.current);
      window.clearTimeout(finishTimerRef.current);
      window.clearTimeout(removeTimerRef.current);
    };
  }, []);

  const skip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    window.clearInterval(progressTimerRef.current);
    window.clearTimeout(finishTimerRef.current);
    setProgress(100);
    setExiting(true);
    removeTimerRef.current = window.setTimeout(() => onCompleteRef.current?.(), EXIT_DURATION);
  };

  return (
    <div className={`construction-preloader${exiting ? ' is-exiting' : ''}`} role="status" aria-label="Loading Achyutam Builder">
      <div className="construction-preloader__grid" aria-hidden="true" />
      <div className="construction-preloader__content">
        <ConstructionScene />
        <div className="construction-preloader__identity">
          <img src="/achyutam-logo.svg" alt="" />
          <div>
            <strong>ACHYUTAM BUILDER</strong>
            <span>DESIGN · ENGINEERING · CONSTRUCTION</span>
          </div>
        </div>
        <div className="construction-preloader__progress-row">
          <div className="construction-preloader__progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100" aria-label="Site loading progress">
            <span style={{ width: `${progress}%` }} />
          </div>
          <span className="construction-preloader__percentage">{progress}%</span>
        </div>
      </div>
      <div className="construction-preloader__footer">
        <div className="construction-preloader__location">
          <strong>ACHYUTAM BUILDER</strong>
          <span>SIKAR · RAJASTHAN</span>
        </div>
        <div className="construction-preloader__phases" aria-label={`Loading phase: ${PHASES[activePhase]}`}>
          {PHASES.map((phase, index) => (
            <span className={index === activePhase ? 'is-active' : index < activePhase ? 'is-complete' : ''} key={phase}>{phase}</span>
          ))}
        </div>
        <button className="construction-preloader__skip" onClick={skip} type="button">
          SKIP <span aria-hidden="true">&#8594;</span>
        </button>
      </div>
    </div>
  );
}
