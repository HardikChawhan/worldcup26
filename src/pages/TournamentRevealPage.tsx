import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTournamentStore } from '@/stores/tournament.store';
import { Button } from '@/components/ui/Button';
import { Trophy } from 'lucide-react';

export const TournamentRevealPage: React.FC = () => {
  const navigate = useNavigate();
  const isUnlocked = useTournamentStore((s) => s.isRevealUnlocked());
  const [phase, setPhase] = useState(0);

  if (!isUnlocked) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
        <div className="bg-navy-panel p-8 rounded-2xl border border-border-glass max-w-md">
          <Trophy className="w-16 h-16 text-text-muted mx-auto mb-6 opacity-50" />
          <h1 className="font-bebas text-4xl text-text-primary mb-4">LEADERBOARD LOCKED</h1>
          <p className="text-text-secondary mb-6">
            The final standings will be revealed after the World Cup Final. Check back later!
          </p>
          <Button variant="secondary" onClick={() => navigate('/')}>Back to Home</Button>
        </div>
      </div>
    );
  }

  // Cinematic sequence
  const nextPhase = () => setPhase(p => p + 1);

  return (
    <div className="fixed inset-0 z-50 bg-navy-deep flex flex-col items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        {phase === 0 && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -50 }}
            className="text-center cursor-pointer"
            onClick={nextPhase}
          >
            <motion.div 
              animate={{ rotateY: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="inline-block"
            >
              <Trophy className="w-32 h-32 text-gold drop-shadow-[0_0_30px_rgba(255,184,0,0.5)] mb-8" />
            </motion.div>
            <h1 className="font-bebas text-6xl md:text-8xl text-gold tracking-widest drop-shadow-lg">THE ORACLE HAS SPOKEN</h1>
            <p className="text-xl text-text-secondary mt-6 animate-pulse">Click to reveal final standings</p>
          </motion.div>
        )}

        {phase === 1 && (
          <motion.div 
            key="standings"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <h1 className="font-bebas text-5xl text-gold mb-8">FINAL STANDINGS</h1>
            <p className="text-text-primary text-xl mb-8">Ready to see who won?</p>
            <Button size="lg" onClick={() => navigate('/leaderboard')}>
              VIEW FULL LEADERBOARD
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
