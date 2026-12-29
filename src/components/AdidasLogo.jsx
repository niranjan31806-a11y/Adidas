export default function AdidasLogo({ className = 'h-7 w-auto', inverted = false }) {
  const fill = inverted ? '#FFFFFF' : '#111214';
  return (
    <svg
      viewBox="0 0 88 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="ATHLEX"
    >
      {/* Sharp angular ATHLEX A-slash emblem matching brand reference */}
      <polygon points="44,4 14,50 28,50 49,17 44,4" fill={fill} />
      <polygon points="48,26 59,50 74,50 56,22" fill={fill} />
      <polygon points="24,33 84,14 40,36" fill={fill} />
    </svg>
  );
}
