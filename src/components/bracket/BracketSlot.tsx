// ============================================================
// BracketSlot — a single matchup cell in the bracket tree
// Shows two teams (or TBD) and the user's predicted winner.
// ============================================================

import { useDroppable } from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import type { BracketTeam } from '@/types/bracket.types';
import { TeamCard } from './TeamCard';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SlotData {
  matchId: string;
  /** 0-indexed position in the round */
  matchIndex: number;
  homeTeam: BracketTeam | null;
  awayTeam: BracketTeam | null;
  predictedWinnerId: string | null;
  actualWinnerId: string | null;
  /** True once results are officially revealed */
  revealed: boolean;
  locked: boolean;
}

interface BracketSlotProps {
  slot: SlotData;
  /** Called when user clicks a team to advance them */
  onPickWinner: (matchId: string, teamId: string) => void;
  /** Whether to show the connecting line to the right */
  showConnector?: boolean;
  isCompact?: boolean;
}

// ─── Draggable team entry ─────────────────────────────────────────────────────

function DraggableTeam({
  team,
  matchId,
  isPredicted,
  isCorrect,
  isWrong,
  locked,
  onClick,
}: {
  team: BracketTeam;
  matchId: string;
  isPredicted: boolean;
  isCorrect: boolean;
  isWrong: boolean;
  locked: boolean;
  onClick: () => void;
}) {
  const draggableId = `${matchId}__${team.id}`;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: draggableId,
    disabled: locked,
    data: { teamId: team.id, matchId },
  });

  return (
    <div
      ref={setNodeRef}
      {...(locked ? {} : listeners)}
      {...(locked ? {} : attributes)}
      className="w-full"
    >
      <TeamCard
        team={team}
        isPredicted={isPredicted}
        isCorrect={isCorrect}
        isWrong={isWrong}
        isDragging={isDragging}
        draggable={!locked}
        onClick={locked ? undefined : onClick}
        className="w-full"
      />
    </div>
  );
}

// ─── Droppable winner zone ────────────────────────────────────────────────────

function WinnerDropZone({
  matchId,
  winner,
  isCorrect,
  isWrong,
  revealed,
  locked,
}: {
  matchId: string;
  winner: BracketTeam | null;
  isCorrect: boolean;
  isWrong: boolean;
  revealed: boolean;
  locked: boolean;
}) {
  const dropId = `winner__${matchId}`;
  const { isOver, setNodeRef } = useDroppable({ id: dropId, disabled: locked });

  if (!winner) return null;

  return (
    <div
      ref={setNodeRef}
      className={`
        mt-1 rounded-md border transition-all duration-200
        ${isOver ? 'border-[#FFB800]/60 bg-[#FFB800]/10 scale-[1.02]' : 'border-transparent'}
      `}
    >
      <TeamCard
        team={winner}
        isPredicted
        isCorrect={revealed && isCorrect}
        isWrong={revealed && isWrong}
        size="sm"
        className="w-full"
      />
    </div>
  );
}

// ─── Main BracketSlot ─────────────────────────────────────────────────────────

export function BracketSlot({ slot, onPickWinner, isCompact = false }: BracketSlotProps) {
  const { matchId, homeTeam, awayTeam, predictedWinnerId, actualWinnerId, revealed, locked } = slot;

  const predictedTeam = predictedWinnerId
    ? (homeTeam?.id === predictedWinnerId ? homeTeam : awayTeam)
    : null;

  const isCorrect = revealed && !!actualWinnerId && predictedWinnerId === actualWinnerId;
  const isWrong   = revealed && !!actualWinnerId && predictedWinnerId !== null && predictedWinnerId !== actualWinnerId;

  const dropId = `winner__${matchId}`;
  const { isOver, setNodeRef: setDropRef } = useDroppable({
    id: dropId,
    disabled: locked,
  });

  const showTBDHome = !homeTeam;
  const showTBDaway = !awayTeam;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`
        relative flex flex-col rounded-xl border transition-all duration-200
        ${isCorrect ? 'border-green-500/40 bg-green-500/5' :
          isWrong   ? 'border-red-500/40 bg-red-500/5'   :
          predictedWinnerId ? 'border-[#FFB800]/35 bg-[#FFB800]/4' :
          'border-white/8 bg-white/3'
        }
        ${isCompact ? 'p-1.5 gap-0.5 min-w-[130px]' : 'p-2 gap-1 min-w-[150px]'}
      `}
    >
      {/* Match ID label */}
      <span className="text-[9px] font-bold uppercase tracking-widest text-white/20 mb-0.5 leading-none">
        {matchId.replace('_', ' ')}
      </span>

      {/* Home team */}
      {homeTeam ? (
        <DraggableTeam
          team={homeTeam}
          matchId={matchId}
          isPredicted={predictedWinnerId === homeTeam.id}
          isCorrect={revealed && actualWinnerId === homeTeam.id && predictedWinnerId === homeTeam.id}
          isWrong={revealed && actualWinnerId !== null && actualWinnerId !== homeTeam.id && predictedWinnerId === homeTeam.id}
          locked={locked}
          onClick={() => onPickWinner(matchId, homeTeam.id)}
        />
      ) : (
        <TBDChip slot={showTBDHome ? 'TBD' : ''} />
      )}

      {/* VS divider */}
      <div className="flex items-center gap-1 py-0.5">
        <div className="flex-1 h-px bg-white/8" />
        <span className="text-[9px] text-white/25 font-semibold">VS</span>
        <div className="flex-1 h-px bg-white/8" />
      </div>

      {/* Away team */}
      {awayTeam ? (
        <DraggableTeam
          team={awayTeam}
          matchId={matchId}
          isPredicted={predictedWinnerId === awayTeam.id}
          isCorrect={revealed && actualWinnerId === awayTeam.id && predictedWinnerId === awayTeam.id}
          isWrong={revealed && actualWinnerId !== null && actualWinnerId !== awayTeam.id && predictedWinnerId === awayTeam.id}
          locked={locked}
          onClick={() => onPickWinner(matchId, awayTeam.id)}
        />
      ) : (
        <TBDChip slot={showTBDaway ? 'TBD' : ''} />
      )}

      {/* Predicted winner banner */}
      <AnimatePresence>
        {predictedTeam && (
          <motion.div
            ref={setDropRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className={`
              mt-1 overflow-hidden rounded-md border transition-colors duration-200
              ${isOver && !locked ? 'border-[#FFB800]/70 scale-[1.02]' : 'border-transparent'}
            `}
          >
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#FFB800]/10 border border-[#FFB800]/30">
              <span className="text-[9px] text-[#FFB800]/70 font-semibold uppercase tracking-wider">
                Pick
              </span>
              <span className="text-base leading-none">{predictedTeam.crest}</span>
              <span className="text-[11px] font-bold text-[#FFB800]">{predictedTeam.shortName}</span>
              {isCorrect && <span className="ml-auto text-[10px] text-green-400">✓</span>}
              {isWrong   && <span className="ml-auto text-[10px] text-red-400">✗</span>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drop target overlay when no winner picked yet */}
      {!predictedTeam && !locked && (
        <div
          ref={setDropRef}
          className={`
            mt-1 h-6 rounded-md border border-dashed transition-all duration-200 flex items-center justify-center
            ${isOver ? 'border-[#FFB800]/70 bg-[#FFB800]/10' : 'border-white/10'}
          `}
        >
          {isOver && (
            <span className="text-[10px] text-[#FFB800] font-semibold">Drop to advance</span>
          )}
        </div>
      )}
    </motion.div>
  );
}

function TBDChip({ slot }: { slot: string }) {
  return (
    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-white/6 bg-white/2">
      <div className="w-5 h-5 rounded bg-white/10 flex items-center justify-center">
        <span className="text-[9px] text-white/30">?</span>
      </div>
      <span className="text-[11px] text-white/25 font-medium">{slot || 'TBD'}</span>
    </div>
  );
}

export default BracketSlot;
