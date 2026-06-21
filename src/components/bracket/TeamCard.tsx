// ============================================================
// TeamCard — draggable team chip used inside bracket slots
// ============================================================

import { motion } from 'framer-motion';
import type { BracketTeam } from '@/types/bracket.types';

interface TeamCardProps {
  team: BracketTeam;
  /** When true the card sits in a slot that the user picked as the winner */
  isPredicted?: boolean;
  /** When true show green highlight (correct prediction post-reveal) */
  isCorrect?: boolean;
  /** When true show red highlight (wrong prediction post-reveal) */
  isWrong?: boolean;
  /** Whether the card is being dragged */
  isDragging?: boolean;
  /** Size variant */
  size?: 'sm' | 'md';
  /** Click handler */
  onClick?: () => void;
  /** If true, shows a drag cursor */
  draggable?: boolean;
  className?: string;
}

export function TeamCard({
  team,
  isPredicted = false,
  isCorrect = false,
  isWrong = false,
  isDragging = false,
  size = 'md',
  onClick,
  draggable = false,
  className = '',
}: TeamCardProps) {
  const isSmall = size === 'sm';

  const borderColor = isCorrect
    ? 'border-green-500/70'
    : isWrong
    ? 'border-red-500/70'
    : isPredicted
    ? 'border-[#FFB800]/60'
    : 'border-white/10';

  const bgColor = isCorrect
    ? 'bg-green-500/10'
    : isWrong
    ? 'bg-red-500/10'
    : isPredicted
    ? 'bg-[#FFB800]/8'
    : 'bg-white/4';

  const glowStyle = isCorrect
    ? { boxShadow: '0 0 12px rgba(34,197,94,0.25)' }
    : isWrong
    ? { boxShadow: '0 0 12px rgba(239,68,68,0.25)' }
    : isPredicted
    ? { boxShadow: '0 0 12px rgba(255,184,0,0.20)' }
    : {};

  return (
    <motion.div
      onClick={onClick}
      whileHover={onClick || draggable ? { scale: 1.03 } : {}}
      whileTap={onClick || draggable ? { scale: 0.97 } : {}}
      animate={{
        scale: isDragging ? 1.06 : 1,
        opacity: isDragging ? 0.85 : 1,
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      style={glowStyle}
      className={`
        flex items-center gap-2 rounded-lg border transition-all duration-200 select-none
        ${isSmall ? 'px-2 py-1' : 'px-2.5 py-1.5'}
        ${borderColor} ${bgColor}
        ${draggable ? 'cursor-grab active:cursor-grabbing' : onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {/* Flag / crest */}
      <span
        className={`leading-none ${isSmall ? 'text-base' : 'text-lg'}`}
        role="img"
        aria-label={team.name}
      >
        {team.crest}
      </span>

      {/* Name */}
      <span
        className={`font-semibold truncate ${isSmall ? 'text-[11px]' : 'text-xs'} ${
          isPredicted ? 'text-[#FFB800]' : isCorrect ? 'text-green-400' : isWrong ? 'text-red-400' : 'text-white/90'
        }`}
      >
        {team.shortName}
      </span>

      {/* State indicator */}
      {isCorrect && (
        <span className="ml-auto text-[10px] text-green-400">✓</span>
      )}
      {isWrong && (
        <span className="ml-auto text-[10px] text-red-400">✗</span>
      )}
    </motion.div>
  );
}

export default TeamCard;
