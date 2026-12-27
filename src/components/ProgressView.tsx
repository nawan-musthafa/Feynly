import React from 'react';
import type { UserState } from '../types/feynly';
import { getTier, getTierProgress, subjectLabel } from '../utils/elo';
import { ArrowLeft, Flame, Award } from 'lucide-react';

interface ProgressViewProps {
  state: UserState;
  onBack: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ state, onBack }) => {
  const tier = getTier(state.elo).name;
  const prog = getTierProgress(state.elo);
  const provisional = state.placementMatches < 10;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-14 pt-6 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate hover:text-obsidian"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Lobby
      </button>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-brass-deep">
            Ladder Telemetry
          </span>
          <h1 className="font-editorial text-2xl font-bold text-obsidian sm:text-3xl">
            Ranks & History
          </h1>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-brass/40 bg-brass-soft px-3 py-1 font-mono text-xs font-bold text-brass-deep">
          <Award className="h-3.5 w-3.5" />
          Rating: {state.elo} ELO ({provisional ? 'Prov' : tier})
        </div>
      </div>

      {/* Streak Fire Sequence — Image 4 */}
      <section className="mb-5 rounded-2xl border border-obsidian/10 bg-white p-4 shadow-tactile">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-crimson text-white">
              <Flame className="h-4 w-4 fill-white" />
            </span>
            <div>
              <div className="text-xs font-extrabold text-obsidian">
                Brain on Fire: Day {state.streak.current}
              </div>
              <div className="text-[11px] text-slate">
                Play one ranked duel daily to keep the fire burning
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-crimson">
            {state.streak.current} DAYS
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[12, 13, 14, 15, 16, 17, 18].map((dayNum, idx) => {
            const lit = idx <= Math.min(6, state.streak.current % 7 || 1);
            return (
              <span
                key={dayNum}
                className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-extrabold ${
                  lit
                    ? 'bg-crimson text-white'
                    : 'border border-obsidian/15 bg-chalk text-slate-muted'
                }`}
              >
                {dayNum}
              </span>
            );
          })}
        </div>
      </section>

      {/* Overall Elo Ladder */}
      <div className="tactile-card mb-6 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-extrabold text-obsidian">Overall rating</span>
          <span className="font-mono text-xs font-bold text-brass-deep">{state.elo} ELO</span>
        </div>
        <div className="mt-1 text-xs text-slate">
          {provisional ? `Placement ${state.placementMatches}/10` : `Tier: ${tier}`}
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-chalk border border-obsidian/10">
          <div className="h-full rounded-full bg-brass" style={{ width: `${prog.pct}%` }} />
        </div>
        {prog.next && (
          <div className="mt-2 text-right font-mono text-[10px] text-slate">
            {prog.toNext} to {prog.next.name}
          </div>
        )}
      </div>

      {/* Duel History Table */}
      <section>
        <h2 className="mb-2 font-editorial text-lg font-bold text-obsidian">Full Duel Log</h2>
        {state.matchHistory.length === 0 ? (
          <div className="rounded-2xl border border-obsidian/10 bg-white p-6 text-center text-sm text-slate">
            No duels completed yet.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-obsidian/10 bg-white shadow-tactile">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-obsidian/10 bg-white-alt/70 font-mono text-[10px] font-bold uppercase tracking-wider text-slate">
                  <th className="px-4 py-2.5">Opponent</th>
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Marks</th>
                  <th className="px-4 py-2.5">Outcome</th>
                  <th className="px-4 py-2.5 text-right">ELO Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian/5">
                {state.matchHistory.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5 font-bold text-obsidian">{m.opponent}</td>
                    <td className="px-4 py-2.5 text-slate">{subjectLabel(m.subject)}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">
                      {m.playerMarks} – {m.opponentMarks}
                    </td>
                    <td className="px-4 py-2.5 uppercase font-mono font-bold">
                      {m.outcome}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono font-bold tabular-nums ${
                        m.eloDelta > 0
                          ? 'text-emerald'
                          : m.eloDelta < 0
                          ? 'text-crimson'
                          : 'text-slate'
                      }`}
                    >
                      {m.eloDelta > 0 ? `+${m.eloDelta}` : m.eloDelta}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};