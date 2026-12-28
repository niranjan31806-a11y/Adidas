export default function AdidasLogo({ className = 'h-6 w-auto', inverted = false }) {
  const fill = inverted ? '#FFFFFF' : '#000000';
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="adidas"
    >
      {/* Clean geometric three-bar mountain mark */}
      <polygon points="10,40 20,40 13,26 3,31" fill={fill} />
      <polygon points="24,40 35,40 23,14 13,19" fill={fill} />
      <polygon points="39,40 50,40 33,4 23,9" fill={fill} />
    </svg>
  );
}
