import React from 'react';

const INK = '#0B1B2B';
const CYAN = '#00D9F5';

export const FeynlyWordmark: React.FC<{ height?: number; className?: string }> = ({
  height = 24,
  className = '',
}) => {
  const width = (height * 190) / 52;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 190 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Feynly"
    >
      <text
        x="0"
        y="38"
        style={{
          fontFamily: '"Plus Jakarta Sans Variable", system-ui, sans-serif',
          fontWeight: 800,
          fontSize: '46px',
          letterSpacing: '-2.2px',
        }}
      >
        <tspan fill={INK}>Feyn</tspan>
        <tspan fill={CYAN}>ly.</tspan>
      </text>
    </svg>
  );
};

export const FeynlyLogo: React.FC<{
  width?: number;
  variant?: 'dark' | 'light';
  className?: string;
}> = ({ width = 260, variant = 'dark', className = '' }) => {
  const ink = variant === 'dark' ? INK : '#FAF7F2';
  const height = (width * 320) / 400;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 400 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Feynly"
    >
      <path
        d="M 100.2 83.4 A 120 120 0 0 1 299.8 83.4"
        stroke={CYAN}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx="299.8" cy="83.4" r="14" fill={CYAN} />
      <text
        x="200"
        y="175"
        textAnchor="middle"
        fill={ink}
        style={{
          fontFamily: '"Plus Jakarta Sans Variable", system-ui, sans-serif',
          fontWeight: 800,
          fontSize: '80px',
          letterSpacing: '-4px',
        }}
      >
        Feyn<tspan fill={CYAN}>ly.</tspan>
      </text>
      <circle cx="101.1" cy="218" r="14" fill={CYAN} />
      <path
        d="M 101.1 218 A 120 120 0 0 0 298.9 218"
        stroke={CYAN}
        strokeWidth="12"
        strokeLinecap="round"
      />
    </svg>
  );
};
