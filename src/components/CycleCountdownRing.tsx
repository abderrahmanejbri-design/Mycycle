import React from 'react';
import { motion } from 'motion/react';
import type { CyclePhase } from '../types';

interface CycleCountdownRingProps {
  currentCycleDay: number | null;
  effectiveCycleLength: number;
  daysRemaining: number | null;
  isCurrentlyInPeriod: boolean;
  currentPhase: CyclePhase;
  headlineText: string;
  cycleDaySublabel: string;
}

export const CycleCountdownRing: React.FC<CycleCountdownRingProps> = ({
  currentCycleDay,
  effectiveCycleLength,
  daysRemaining,
  isCurrentlyInPeriod,
  currentPhase,
  headlineText,
  cycleDaySublabel,
}) => {
  const size = 256;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progressRatio =
    currentCycleDay && effectiveCycleLength > 0
      ? Math.min(1, Math.max(0.04, currentCycleDay / effectiveCycleLength))
      : 0.1;

  const targetOffset = circumference * (1 - progressRatio);

  const ringStrokeColor = isCurrentlyInPeriod
    ? '#E11D48'
    : currentPhase === 'ovulation'
      ? '#7E57C2'
      : currentPhase === 'follicular'
        ? '#D9467A'
        : '#9333EA';

  const bigNumber =
    daysRemaining === null
      ? '--'
      : daysRemaining >= 0
        ? String(daysRemaining)
        : `+${Math.abs(daysRemaining)}`;

  return (
    <div className="relative mx-auto flex w-full max-w-[268px] flex-col items-center justify-center">
      <div className="relative flex h-[256px] w-[256px] items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mycycleRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isCurrentlyInPeriod ? '#FB7185' : '#D9467A'} />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>

          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EFE6F2"
            strokeWidth={strokeWidth}
          />

          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#mycycleRingGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-gradient-to-b from-white to-[#FDF7FA] px-5 text-center shadow-inner">
          <span
            className="text-4xl font-bold tracking-tight tabular-nums"
            style={{ color: ringStrokeColor }}
          >
            {bigNumber}
          </span>
          <p className="mt-1.5 text-sm font-semibold leading-snug text-[#2A1F2D] text-balance">
            {headlineText}
          </p>
          <span className="mt-2 text-xs font-medium text-[#6B5A72] tabular-nums">
            {cycleDaySublabel}
          </span>
        </div>
      </div>
    </div>
  );
};
