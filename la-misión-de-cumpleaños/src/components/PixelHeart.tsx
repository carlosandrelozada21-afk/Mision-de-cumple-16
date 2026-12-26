interface PixelHeartProps {
  filled: boolean;
  className?: string;
}

export function PixelHeart({ filled, className = 'w-6 h-6' }: PixelHeartProps) {
  return (
    <svg
      viewBox="0 0 11 10"
      className={`pixelated shrink-0 ${className}`}
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {/* Crisp outer border */}
      <path
        d="M2 0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1V0z"
        fill="#050814"
      />
      {filled ? (
        <>
          <path
            d="M2 1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V2h1V1z"
            fill="#ff3b5c"
          />
          <rect x="2" y="2" width="1" height="1" fill="#ff9eb0" />
          <rect x="2" y="3" width="1" height="1" fill="#ff9eb0" />
          <rect x="3" y="2" width="1" height="1" fill="#ffd6de" />
          <rect x="6" y="7" width="1" height="1" fill="#b81432" />
          <rect x="7" y="6" width="1" height="1" fill="#b81432" />
          <rect x="8" y="5" width="1" height="1" fill="#b81432" />
          <rect x="9" y="4" width="1" height="1" fill="#b81432" />
        </>
      ) : (
        <path
          d="M2 1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V2h1V1z"
          fill="#263154"
        />
      )}
    </svg>
  );
}
