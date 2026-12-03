export default function AboutHeroRobot() {
  return (
    <div className="about-hero-robot" aria-hidden="true">
      <svg viewBox="0 0 220 260" focusable="false">
        <g className="about-robot-shell">
          <path className="about-robot-upper-body" d="M44 260v-30c0-29 23-52 52-52h35c29 0 52 23 52 52v30" />
          <path className="about-robot-shoulder-accent" d="M58 232c20-13 84-13 105 0" />
          <path className="about-robot-left-arm" d="M54 202c-14 9-21 25-18 40" />
          <g className="about-robot-arm">
            <path className="about-robot-right-arm" d="M169 201c21 1 34 17 33 35" />
            <path className="about-robot-hand" d="M201 233l7 7m-12-4-4 7m10-6 7 2" />
          </g>
          <path className="about-robot-neck" d="M95 177v-16h31v16" />
          <g className="about-robot-head">
            <path className="about-robot-head-case" d="M47 72c0-23 18-41 41-41h44c23 0 41 18 41 41v55c0 22-18 40-40 40H87c-22 0-40-18-40-40V72Z" />
            <path className="about-robot-face" d="M63 77c0-16 13-29 29-29h36c16 0 29 13 29 29v42c0 16-13 29-29 29H92c-16 0-29-13-29-29V77Z" />
            <path className="about-robot-eye-line" d="M82 99h20m17 0h20" />
            <path className="about-robot-sensor" d="M110 31V18" />
            <circle className="about-robot-sensor-tip" cx="110" cy="14" r="4" />
          </g>
        </g>
      </svg>
    </div>
  );
}
