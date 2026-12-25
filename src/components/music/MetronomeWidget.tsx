import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { harmonicaSynth } from '../../audio/harmonicaSynth';

/**
 * Interactive Metronome & Tempo Trainer inspired by Dalcroze steady-beat pedagogy.
 * Credit: Developed by MULWA.
 */
interface MetronomeWidgetProps {
  initialBpm?: number;
  compact?: boolean;
}

function getTempoName(bpm: number): string {
  if (bpm < 64) return 'Slow & Dreamy';
  if (bpm < 84) return 'Easy Walk';
  if (bpm < 104) return 'Steady March';
  if (bpm < 122) return 'Happy Skip';
  return 'Zooming Train!';
}

export function MetronomeWidget({ initialBpm = 80, compact = false }: MetronomeWidgetProps) {
  const [bpm, setBpm] = useState(initialBpm);
  const [meter, setMeter] = useState<3 | 4>(4);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (!running) return;
    const ms = Math.round(60000 / bpm);
    let current = 0;
    harmonicaSynth.playBeatTick(true);
    setBeat(1);

    const id = window.setInterval(() => {
      current = (current + 1) % meter;
      harmonicaSynth.playBeatTick(current === 0);
      setBeat(current + 1);
    }, ms);

    return () => window.clearInterval(id);
  }, [running, bpm, meter]);

  return (
    <div className="hw-panel space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-[var(--hw-ink)]">
            Steady-Beat Metronome
          </h3>
          <p className="text-sm text-[var(--hw-ink-muted)]">
            {getTempoName(bpm)} · Feel beat 1 stronger, then count evenly.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className={`hw-btn min-h-[44px] px-5 text-base ${
            running ? 'hw-btn-draw' : 'hw-btn-mint'
          }`}
        >
          {running ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Stop Beat</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Start Beat</span>
            </>
          )}
        </button>
      </div>

      {/* Visual beat indicator squares */}
      <div
        className={`grid gap-3 ${meter === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}
        aria-live="off"
      >
        {Array.from({ length: meter }, (_, idx) => {
          const num = idx + 1;
          const active = running && beat === num;
          const isAccent = num === 1;
          return (
            <div
              key={num}
              className="flex min-h-[54px] items-center justify-center border-2 border-[var(--hw-ink-outline)] font-mono-num text-xl font-bold transition-colors"
              style={{
                borderRadius: '12px',
                backgroundColor: active
                  ? isAccent
                    ? 'var(--hw-sun)'
                    : 'var(--hw-blow)'
                  : 'var(--hw-surface-alt)',
                color: active
                  ? isAccent
                    ? '#1e2340'
                    : '#ffffff'
                  : 'var(--hw-ink-muted)',
              }}
            >
              {num}
            </div>
          );
        })}
      </div>

      <div className={`grid gap-4 ${compact ? '' : 'sm:grid-cols-2'} sm:items-center`}>
        <label className="flex flex-col gap-1.5 text-sm font-bold text-[var(--hw-ink)]">
          <div className="flex items-center justify-between">
            <span>Speed (BPM)</span>
            <span className="font-mono-num text-base">{bpm} BPM</span>
          </div>
          <input
            type="range"
            min={44}
            max={140}
            step={2}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="min-h-[32px] w-full accent-[var(--hw-sun)]"
            aria-label="Metronome tempo in beats per minute"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[var(--hw-ink-muted)]">Meter:</span>
          <button
            type="button"
            onClick={() => setMeter(4)}
            aria-pressed={meter === 4}
            className={`hw-btn min-h-[40px] px-3.5 text-sm ${
              meter === 4 ? 'hw-btn-sun' : 'hw-btn-surface'
            }`}
          >
            4/4 March
          </button>
          <button
            type="button"
            onClick={() => setMeter(3)}
            aria-pressed={meter === 3}
            className={`hw-btn min-h-[40px] px-3.5 text-sm ${
              meter === 3 ? 'hw-btn-sun' : 'hw-btn-surface'
            }`}
          >
            3/4 Sway
          </button>
        </div>
      </div>
    </div>
  );
}
