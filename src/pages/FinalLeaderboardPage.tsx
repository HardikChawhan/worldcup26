import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTournamentStore } from '@/stores/tournament.store';
import { getLeaderboard } from '@/services/leaderboard.service';
import { LeaderboardEntry } from '@/types/tournament.types';
import { formatCurrencyFull } from '@/utils/currency';
import { Spinner } from '@/components/ui/Spinner';
import { Trophy, Star, Medal } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';

export const FinalLeaderboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isUnlocked = useTournamentStore((s) => s.isLeaderboardUnlocked());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isUnlocked) {
      navigate('/reveal');
      return;
    }

    async function fetch() {
      try {
        const data = await getLeaderboard();
        setLeaderboard(data ? data.entries : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [isUnlocked, navigate]);

  if (loading) return <div className="flex justify-center p-12"><Spinner size="lg" /></div>;

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="flex flex-col gap-8 pb-12 px-4 max-w-6xl mx-auto">
      <div className="text-center mt-8">
        <h1 className="font-bebas text-6xl text-gold mb-2 tracking-wider">FINAL STANDINGS</h1>
        <p className="text-text-secondary">The World Cup Oracle has decided.</p>
      </div>

      {/* Podium */}
      {top3.length > 0 && (
        <div className="flex flex-col md:flex-row justify-center items-end gap-4 md:gap-8 mt-12 mb-16 h-64">
          {/* 2nd Place */}
          {top3[1] && (
            <div className="flex flex-col items-center w-32 order-2 md:order-1">
              <div className="relative mb-4">
                {top3[1].photoURL ? (
                  <img src={top3[1].photoURL} className="w-20 h-20 rounded-full border-4 border-[#C0C0C0]" alt="" />
                ) : (
                  <div className="w-20 h-20 rounded-full border-4 border-[#C0C0C0] bg-navy-panel flex items-center justify-center text-2xl font-bold">{top3[1].displayName[0]}</div>
                )}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#C0C0C0] text-black font-bold px-2 rounded-full text-sm">#2</div>
              </div>
              <div className="text-center font-semibold truncate w-full">{top3[1].displayName}</div>
              <div className="text-gold font-bebas text-xl">{formatCurrencyFull(top3[1].finalBalance)}</div>
              <div className="w-full h-24 bg-gradient-to-t from-[#C0C0C0]/20 to-[#C0C0C0]/5 rounded-t-lg mt-4 border-t-2 border-[#C0C0C0]" />
            </div>
          )}

          {/* 1st Place */}
          {top3[0] && (
            <div className="flex flex-col items-center w-40 order-1 md:order-2 z-10">
              <Trophy className="w-12 h-12 text-gold mb-2 drop-shadow-[0_0_15px_rgba(255,184,0,0.5)]" />
              <div className="relative mb-4">
                {top3[0].photoURL ? (
                  <img src={top3[0].photoURL} className="w-28 h-28 rounded-full border-4 border-gold" alt="" />
                ) : (
                  <div className="w-28 h-28 rounded-full border-4 border-gold bg-navy-panel flex items-center justify-center text-4xl font-bold">{top3[0].displayName[0]}</div>
                )}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gold text-black font-bold px-3 py-0.5 rounded-full text-sm">#1</div>
              </div>
              <div className="text-center font-bold text-lg truncate w-full">{top3[0].displayName}</div>
              <div className="text-gold font-bebas text-3xl">{formatCurrencyFull(top3[0].finalBalance)}</div>
              <div className="w-full h-32 bg-gradient-to-t from-gold/30 to-gold/10 rounded-t-lg mt-4 border-t-2 border-gold" />
            </div>
          )}

          {/* 3rd Place */}
          {top3[2] && (
            <div className="flex flex-col items-center w-32 order-3">
              <div className="relative mb-4">
                {top3[2].photoURL ? (
                  <img src={top3[2].photoURL} className="w-20 h-20 rounded-full border-4 border-[#CD7F32]" alt="" />
                ) : (
                  <div className="w-20 h-20 rounded-full border-4 border-[#CD7F32] bg-navy-panel flex items-center justify-center text-2xl font-bold">{top3[2].displayName[0]}</div>
                )}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#CD7F32] text-black font-bold px-2 rounded-full text-sm">#3</div>
              </div>
              <div className="text-center font-semibold truncate w-full">{top3[2].displayName}</div>
              <div className="text-gold font-bebas text-xl">{formatCurrencyFull(top3[2].finalBalance)}</div>
              <div className="w-full h-20 bg-gradient-to-t from-[#CD7F32]/20 to-[#CD7F32]/5 rounded-t-lg mt-4 border-t-2 border-[#CD7F32]" />
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-navy-panel rounded-xl overflow-hidden border border-border-glass">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-navy-deep text-text-muted text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Rank</th>
                <th className="px-6 py-4">Player</th>
                <th className="px-6 py-4">Final Balance</th>
                <th className="px-6 py-4">Win Rate</th>
                <th className="px-6 py-4">Bracket Points</th>
                <th className="px-6 py-4">Achievements</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-glass">
              {leaderboard.map((entry) => (
                <tr key={entry.userId} className={`hover:bg-glass ${entry.userId === user?.uid ? 'bg-gold/5' : ''}`}>
                  <td className="px-6 py-4 font-bebas text-xl text-text-secondary">#{entry.rank}</td>
                  <td className="px-6 py-4 font-semibold flex items-center gap-3">
                    {entry.photoURL ? (
                      <img src={entry.photoURL} className="w-8 h-8 rounded-full" alt="" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-navy-deep flex items-center justify-center text-xs">{entry.displayName[0]}</div>
                    )}
                    {entry.displayName}
                    {entry.userId === user?.uid && <span className="text-xs text-gold ml-2">(You)</span>}
                  </td>
                  <td className="px-6 py-4 font-bebas text-xl text-gold">
                    {formatCurrencyFull(entry.finalBalance)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {entry.totalPredictions > 0 ? Math.round((entry.correctPredictions / entry.totalPredictions) * 100) : 0}%
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {entry.bracketPoints} pts
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    {entry.isChampionPredictor && <Trophy className="w-5 h-5 text-gold" />}
                    {entry.isPerfectBracket && <Star className="w-5 h-5 text-warning" />}
                    {entry.exactScores >= 5 && <Medal className="w-5 h-5 text-info" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
