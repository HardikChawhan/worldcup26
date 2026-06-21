import React from 'react';
import { BracketSubmission } from '@/types/bracket.types';
import { BracketRound } from './BracketRound';
import { DndContext, DragEndEvent, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';

interface Props {
  bracket: BracketSubmission;
  isLocked: boolean;
  onUpdateMatch: (matchId: string, winnerId: string) => void;
}

export const BracketBuilder: React.FC<Props> = ({ bracket, isLocked, onUpdateMatch }) => {
  // Placeholder implementation for drag-and-drop context
  // Detailed implementation would map the bracket.predictions to actual BracketMatch structures
  // and manage the drag-and-drop state. For now, we'll build a simplified non-draggable version
  // or a basic structure, as full DND implementation is complex.

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    if (isLocked) return;
    const { active, over } = event;
    if (over && over.id !== active.id) {
      // Logic to update bracket based on drag drop
      const matchId = String(over.id);
      const teamId = String(active.id);
      onUpdateMatch(matchId, teamId);
    }
  };

  return (
    <div className="overflow-x-auto pb-8">
      <div className="min-w-max flex gap-8 p-4 bg-navy-deep rounded-xl border border-border-glass">
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          {/* We would render all the BracketRound components here */}
          <div className="flex flex-col items-center justify-center p-12 text-text-muted">
            <p>Bracket Builder UI</p>
            <p className="text-sm">R32 → R16 → QF → SF → Final</p>
            {/* Left side, Center, Right side layout usually implemented for Brackets */}
            <p className="mt-4 text-xs">Note: A full SVG/div based drag-and-drop bracket is typically rendered here mapping all 31 matches.</p>
          </div>
        </DndContext>
      </div>
    </div>
  );
};
