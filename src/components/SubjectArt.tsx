interface SubjectArtProps {
  subject: 'Physics' | 'Chemistry' | 'Mathematics';
  className?: string;
}

export function SubjectArt({ subject, className = '' }: SubjectArtProps) {
  if (subject === 'Physics') {
    return (
      <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="240" fill="#EFF6FF" />
        {/* Subtle grid */}
        <g stroke="#DBEAFE" strokeWidth="1" opacity="0.6">
          {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
            <line key={`vx${x}`} x1={x} y1="0" x2={x} y2="240" />
          ))}
          {[40, 80, 120, 160, 200].map((y) => (
            <line key={`hy${y}`} x1="0" y1={y} x2="400" y2={y} />
          ))}
        </g>

        {/* Atom — clean line art */}
        <g transform="translate(280 120)">
          {/* Outer orbit (horizontal ellipse) */}
          <ellipse cx="0" cy="0" rx="108" ry="38" fill="none" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
          {/* Tilted orbit */}
          <ellipse cx="0" cy="0" rx="108" ry="38" fill="none" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" transform="rotate(-55)" />
          {/* Outer electron */}
          <circle cx="108" cy="0" r="9" fill="#3B82F6" />
          {/* Inner electron */}
          <circle cx="0" cy="-9" r="6" fill="#60A5FA" />
          {/* Nucleus */}
          <circle cx="0" cy="0" r="17" fill="#3B82F6" />
          <circle cx="0" cy="0" r="7" fill="#FFFFFF" />
        </g>

        {/* Decorative lines (motion streaks) */}
        <g stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" opacity="0.5">
          <line x1="40" y1="60" x2="100" y2="60" />
          <line x1="40" y1="75" x2="80" y2="75" />
          <line x1="40" y1="90" x2="90" y2="90" />
        </g>
      </svg>
    );
  }

  if (subject === 'Chemistry') {
    return (
      <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="240" fill="#F5F3FF" />
        {/* Subtle dot grid */}
        <g fill="#DDD6FE" opacity="0.9">
          {Array.from({ length: 12 }, (_, i) =>
            Array.from({ length: 7 }, (_, j) => (
              <circle key={`d${i}-${j}`} cx={20 + i * 35} cy={20 + j * 35} r="1.5" />
            ))
          )}
        </g>

        {/* Benzene ring — clean line art */}
        <g transform="translate(280 120)">
          {/* Hexagon */}
          <polygon
            points="0,-64 55,-32 55,32 0,64 -55,32 -55,-32"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Inner double-bond lines */}
          <line x1="0" y1="-46" x2="38" y2="-24" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="38" y1="24" x2="0" y2="46" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="-38" y1="24" x2="-38" y2="-24" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" />

          {/* Substituent 1 (top) */}
          <line x1="0" y1="-64" x2="0" y2="-96" stroke="#8B5CF6" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="-104" r="14" fill="#8B5CF6" />
          <text x="0" y="-99" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="system-ui">O</text>

          {/* Substituent 2 (bottom right) */}
          <line x1="55" y1="32" x2="88" y2="52" stroke="#8B5CF6" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="96" cy="58" r="12" fill="#A78BFA" />
          <text x="96" y="63" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="system-ui">H</text>

          {/* Substituent 3 (bottom left) */}
          <line x1="-55" y1="32" x2="-88" y2="52" stroke="#8B5CF6" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="-96" cy="58" r="12" fill="#A78BFA" />
          <text x="-96" y="63" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="system-ui">H</text>
        </g>

        {/* Floating molecule fragment */}
        <g transform="translate(90 70)" stroke="#C4B5FD" strokeWidth="2.5" fill="none" strokeLinejoin="round">
          <polygon points="0,-18 16,-9 16,9 0,18 -16,9 -16,-9" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="240" fill="#FDF2F8" />
      {/* Subtle grid */}
      <g stroke="#FBCFE8" strokeWidth="1" opacity="0.6">
        {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
          <line key={`vx${x}`} x1={x} y1="0" x2={x} y2="240" />
        ))}
        {[40, 80, 120, 160, 200].map((y) => (
          <line key={`hy${y}`} x1="0" y1={y} x2="400" y2={y} />
        ))}
      </g>

      {/* Coordinate system — clean line art */}
      <g transform="translate(280 120)">
        {/* Axes */}
        <line x1="-130" y1="0" x2="130" y2="0" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="0" y1="-105" x2="0" y2="105" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" />

        {/* Axis arrows */}
        <polygon points="130,-5 130,5 138,0" fill="#EC4899" />
        <polygon points="-5,-105 5,-105 0,-113" fill="#EC4899" />

        {/* Parabola — main curve */}
        <path
          d="M -110 -90 Q 0 60 110 -90"
          fill="none"
          stroke="#EC4899"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Focus point on curve */}
        <circle cx="0" cy="35" r="9" fill="#EC4899" />
        <circle cx="0" cy="35" r="4" fill="#FFFFFF" />

        {/* Tick marks on x-axis */}
        {[-90, -60, -30, 30, 60, 90].map((x) => (
          <line key={x} x1={x} y1="-5" x2={x} y2="5" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
        ))}

        {/* Dashed asymptote */}
        <line x1="-130" y1="-60" x2="130" y2="-60" stroke="#F472B6" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.7" />
      </g>

      {/* Math symbols — faint background decoration */}
      <g fill="#F9A8D4" opacity="0.25" fontFamily="serif" fontSize="56" fontWeight="700">
        <text x="30" y="80">π</text>
        <text x="55" y="210">∑</text>
      </g>
    </svg>
  );
}
