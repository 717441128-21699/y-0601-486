import { cn } from '@/lib/utils';

interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  subLabel?: string;
  showValue?: boolean;
  className?: string;
}

export default function ProgressRing({
  value,
  size = 120,
  strokeWidth = 8,
  color = '#1A73E8',
  label,
  subLabel,
  showValue = true,
  className,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  const getColor = () => {
    if (value >= 90) return '#E74C3C';
    if (value >= 75) return '#F39C12';
    if (value >= 60) return '#1A73E8';
    return '#2ECC71';
  };

  const actualColor = color === 'auto' ? getColor() : color;

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={actualColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 1s ease-in-out',
              filter: `drop-shadow(0 0 6px ${actualColor}40)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {showValue && (
            <span
              className="font-bold data-number"
              style={{ color: actualColor, fontSize: size * 0.22 }}
            >
              {value.toFixed(1)}%
            </span>
          )}
          {label && (
            <span className="text-dark-400 text-xs mt-1">{label}</span>
          )}
        </div>
      </div>
      {subLabel && (
        <p className="text-sm text-dark-300 mt-3 text-center">{subLabel}</p>
      )}
    </div>
  );
}
