export default function MealSpinnerLogo({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer ring with shadow */}
      <circle cx="24" cy="24" r="22" fill="url(#outerGradient)" />
      <circle cx="24" cy="24" r="19" fill="url(#innerGradient)" />
      
      {/* Three segments for protein, veggie, carb */}
      {/* Protein segment (top) - coral */}
      <path
        d="M 24 5 A 19 19 0 0 1 40.85 17 L 24 24 Z"
        fill="url(#proteinGradient)"
      />
      
      {/* Veggie segment (bottom left) - mint green */}
      <path
        d="M 24 24 L 40.85 17 A 19 19 0 0 1 7.15 31 L 24 24 Z"
        fill="url(#veggieGradient)"
      />
      
      {/* Carb segment (bottom right) - peach */}
      <path
        d="M 24 24 L 7.15 31 A 19 19 0 0 1 24 5 Z"
        fill="url(#carbGradient)"
      />
      
      {/* Center circle with spinning dial indicator */}
      <circle cx="24" cy="24" r="6" fill="url(#centerGradient)" />
      <circle cx="24" cy="24" r="4" fill="#ffffff" opacity="0.9" />
      
      {/* Small food icons in each segment */}
      {/* Protein icon (meat/chicken) */}
      <ellipse cx="29" cy="13" rx="3" ry="2" fill="#ff6b6b" opacity="0.8" />
      <ellipse cx="28" cy="11" rx="2.5" ry="1.5" fill="#ff5252" opacity="0.9" />
      
      {/* Veggie icon (broccoli) */}
      <circle cx="34" cy="28" r="2.5" fill="#4caf50" opacity="0.8" />
      <rect x="33.5" y="30" width="1" height="3" fill="#66bb6a" opacity="0.8" />
      <circle cx="32" cy="26" r="1.5" fill="#4caf50" opacity="0.6" />
      <circle cx="36" cy="26" r="1.5" fill="#4caf50" opacity="0.6" />
      
      {/* Carb icon (rice bowl) */}
      <ellipse cx="14" cy="28" rx="3" ry="2" fill="#ffab40" opacity="0.8" />
      <ellipse cx="14" cy="27" rx="2.5" ry="1.5" fill="#fff3e0" opacity="0.9" />
      
      {/* Subtle highlight on outer edge */}
      <circle cx="24" cy="24" r="22" fill="none" stroke="url(#highlightGradient)" strokeWidth="1" opacity="0.3" />
      
      <defs>
        <linearGradient id="outerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff8a65" />
          <stop offset="100%" stopColor="#ff7043" />
        </linearGradient>
        
        <linearGradient id="innerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff8e1" />
          <stop offset="100%" stopColor="#f3e5ab" />
        </linearGradient>
        
        <linearGradient id="proteinGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff8a80" />
          <stop offset="100%" stopColor="#ff5722" />
        </linearGradient>
        
        <linearGradient id="veggieGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a5d6a7" />
          <stop offset="100%" stopColor="#66bb6a" />
        </linearGradient>
        
        <linearGradient id="carbGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffcc80" />
          <stop offset="100%" stopColor="#ffab40" />
        </linearGradient>
        
        <radialGradient id="centerGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f5f5f5" />
        </radialGradient>
        
        <linearGradient id="highlightGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>
    </svg>
  );
}