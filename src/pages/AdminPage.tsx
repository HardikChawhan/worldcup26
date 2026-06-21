import React, { useState } from 'react';
import { useTournamentStore } from '@/stores/tournament.store';
import { useAuthStore } from '@/stores/auth.store';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useUIStore } from '@/stores/ui.store';
import { updateTournamentState } from '@/services/admin.service';
import { TournamentStage } from '@/types/tournament.types';

export const AdminPage: React.FC = () => {
  const { isAdmin } = useAuthStore();
  const tournamentState = useTournamentStore((s) => s.state);
  const addToast = useUIStore((s) => s.addToast);
  
  const [activeTab, setActiveTab] = useState<'GENERAL' | 'MATCHES' | 'USERS' | 'SIMULATION'>('GENERAL');
  const [saving, setSaving] = useState(false);

  if (!isAdmin) {
    return <div className="p-12 text-center text-error">Unauthorized Access</div>;
  }

  const handleStateUpdate = async (updates: any) => {
    setSaving(true);
    try {
      await updateTournamentState(updates);
      addToast({ type: 'success', title: 'Tournament State Updated' });
    } catch (e: any) {
      addToast({ type: 'error', title: 'Update Failed', message: e.message });
    } finally {
      setSaving(false);
    }
  };

  const isSimulationMode = import.meta.env.VITE_SIMULATION_MODE === 'true';

  return (
    <div className="flex flex-col gap-6 pb-12 px-4 max-w-6xl mx-auto">
      <div>
        <h1 className="font-bebas text-5xl text-error mb-2 tracking-wider">ADMIN CONTROL PANEL</h1>
        <p className="text-text-secondary">Manage tournament state, settle matches, and trigger reveal.</p>
      </div>

      <div className="flex border-b border-border-glass gap-4 mb-4">
        {['GENERAL', 'MATCHES', 'USERS', ...(isSimulationMode ? ['SIMULATION'] : [])].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`py-3 px-4 font-semibold transition-colors ${activeTab === tab ? 'text-gold border-b-2 border-gold' : 'text-text-muted hover:text-text-primary'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'GENERAL' && tournamentState && (
        <Card className="max-w-2xl">
          <h2 className="text-2xl font-bebas text-gold mb-6">Tournament State</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Current Stage</label>
              <select 
                className="w-full bg-navy-deep border border-border-glass rounded-lg py-2 px-3 text-text-primary"
                value={tournamentState.currentStage}
                onChange={(e) => handleStateUpdate({ currentStage: e.target.value as TournamentStage })}
                disabled={saving}
              >
                <option value="PRE_TOURNAMENT">Pre Tournament</option>
                <option value="GROUP_STAGE">Group Stage</option>
                <option value="POST_GROUP_STAGE">Post Group Stage</option>
                <option value="ROUND_OF_32">Round of 32</option>
                <option value="ROUND_OF_16">Round of 16</option>
                <option value="QUARTER_FINALS">Quarter Finals</option>
                <option value="SEMI_FINALS">Semi Finals</option>
                <option value="FINAL">Final</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-border-glass">
              <div>
                <div className="font-semibold text-text-primary">Bracket Submission Open</div>
                <div className="text-sm text-text-muted">Allow users to edit/submit brackets</div>
              </div>
              <input 
                type="checkbox" 
                checked={tournamentState.bracketSubmissionOpen}
                onChange={(e) => handleStateUpdate({ bracketSubmissionOpen: e.target.checked })}
                className="w-6 h-6 accent-gold"
                disabled={saving}
              />
            </div>

            <div className="flex items-center justify-between py-3 border-b border-border-glass">
              <div>
                <div className="font-semibold text-text-primary">Leaderboard Unlocked</div>
                <div className="text-sm text-text-muted">Users can view rankings</div>
              </div>
              <input 
                type="checkbox" 
                checked={tournamentState.leaderboardUnlocked}
                onChange={(e) => handleStateUpdate({ leaderboardUnlocked: e.target.checked })}
                className="w-6 h-6 accent-gold"
                disabled={saving}
              />
            </div>

            <div className="flex items-center justify-between py-3 border-b border-border-glass">
              <div>
                <div className="font-semibold text-text-primary">Reveal Unlocked</div>
                <div className="text-sm text-text-muted">Trigger the cinematic reveal experience</div>
              </div>
              <input 
                type="checkbox" 
                checked={tournamentState.revealUnlocked}
                onChange={(e) => handleStateUpdate({ revealUnlocked: e.target.checked })}
                className="w-6 h-6 accent-gold"
                disabled={saving}
              />
            </div>

            <Button variant="danger" className="w-full mt-4">
              EMERGENCY LOCKDOWN (Locks everything)
            </Button>
          </div>
        </Card>
      )}

      {activeTab === 'MATCHES' && (
        <Card>
          <h2 className="text-2xl font-bebas text-gold mb-6">Match Management</h2>
          <p className="text-text-muted mb-4">Select a match to enter final score and trigger settlement engine.</p>
          {/* Matches list UI would go here */}
          <div className="p-12 text-center border border-dashed border-border-glass rounded-lg text-text-muted">
            Matches Data Grid placeholder
          </div>
        </Card>
      )}

      {activeTab === 'SIMULATION' && isSimulationMode && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-warning/50">
            <h2 className="text-2xl font-bebas text-warning mb-2">Simulate Tournament</h2>
            <p className="text-sm text-text-secondary mb-6">Instantly generates random results for all matches and settles all predictions.</p>
            <Button variant="primary" className="w-full bg-warning text-black hover:bg-warning/80">
              SIMULATE ENTIRE WORLD CUP
            </Button>
          </Card>
          
          <Card className="border-error/50">
            <h2 className="text-2xl font-bebas text-error mb-2">Reset Data</h2>
            <p className="text-sm text-text-secondary mb-6">Wipes all matches, predictions, brackets, and resets balances to ₹100,000.</p>
            <Button variant="danger" className="w-full">
              RESET ALL TOURNAMENT DATA
            </Button>
          </Card>

          <Card className="md:col-span-2">
            <h2 className="text-2xl font-bebas text-gold mb-2">Generate Test Users</h2>
            <p className="text-sm text-text-secondary mb-4">Creates dummy accounts with random predictions for testing leaderboards.</p>
            <div className="flex gap-4">
              <Button variant="secondary">10 Users</Button>
              <Button variant="secondary">50 Users</Button>
              <Button variant="secondary">100 Users</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
