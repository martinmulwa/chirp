// Developed by MULWA
/**
 * Pure acoustic modeling helpers for a 10-hole Richter-tuned C diatonic free-reed harmonica.
 * Decoupled from Web Audio so tuning, register voicing, and harmonic tables are unit-testable.
 */
import { getNoteDetails } from '../data/harmonicaData';
import type { BreathDirection } from '../types';

export type ReedRegister = 'low' | 'mid' | 'high';
export type ReedWaveMode = 'blow' | 'draw' | 'lowGrowl';

export interface HarmonicaVoiceProfile {
  hole: number;
  direction: BreathDirection;
  note: string;
  freq: number;
  register: ReedRegister;
  attackSec: number;
  releaseSec: number;
  peakGain: number;
  sustainGain: number;
  /** Initial pitch droop in cents (negative = starts flat and settles up into pitch). */
  scoopCents: number;
  scoopTimeSec: number;
  /** Primary vocal-tract / cupped-hand formant resonance. */
  throatFormantHz: number;
  throatQ: number;
  throatGainDb: number;
  /** Stamped metal cover-plate upper shimmer resonance. */
  coverFormantHz: number;
  coverQ: number;
  coverGainDb: number;
  /** Smooth upper-harmonic ceiling to prevent digital buzz or whistling screech. */
  lowpassHz: number;
  /** Delayed organic breath vibrato. */
  vibratoHz: number;
  vibratoCents: number;
  vibratoDelaySec: number;
  /** Breath-air chiff noise tuning. */
  chiffFreqHz: number;
  chiffGain: number;
  sustainAirGain: number;
  /** Subtle detuned reed sympathy level for realistic metallic warmth. */
  sympathyGain: number;
  sympathyDetuneCents: number;
  waveMode: ReedWaveMode;
}

/**
 * Generates Fourier coefficients modeling an asymmetric brass free-reed pulse moving
 * through a tight rectangular air slot. Zero external samples required.
 */
export function buildFreeReedHarmonics(
  mode: ReedWaveMode,
  harmonicCount = 28,
): { real: Float32Array; imag: Float32Array } {
  const real = new Float32Array(harmonicCount + 1);
  const imag = new Float32Array(harmonicCount + 1);

  // Duty cycle of the reed slot aperture pulse: tighter on draw/low for richer bite
  const duty = mode === 'blow' ? 0.39 : mode === 'draw' ? 0.31 : 0.28;
  const rolloffExp = mode === 'blow' ? 1.48 : mode === 'draw' ? 1.32 : 1.18;
  const evenBoost = mode === 'blow' ? 0.86 : mode === 'draw' ? 1.06 : 1.14;

  for (let n = 1; n <= harmonicCount; n++) {
    // Rectangular free-reed air burst envelope: sinc(n * duty)
    const sinc = Math.sin(Math.PI * n * duty) / (Math.PI * n * duty);
    const decay = 1 / Math.pow(n, rolloffExp);
    const parity = n % 2 === 0 ? evenBoost : 1.0;

    // Slight resonant reed-tip hump around harmonics 3–6 (authentic reedy "honk")
    const reedHump =
      mode === 'lowGrowl'
        ? 1 + 0.45 * Math.exp(-Math.pow((n - 4.2) / 2.2, 2))
        : mode === 'draw'
          ? 1 + 0.32 * Math.exp(-Math.pow((n - 3.6) / 2.0, 2))
          : 1 + 0.16 * Math.exp(-Math.pow((n - 2.8) / 1.8, 2));

    // Gentle comb dip near harmonic 10+ so high notes stay sweet instead of edgy
    const highSoften = n > 10 ? Math.exp(-(n - 10) * 0.11) : 1.0;

    const amp = Math.abs(sinc) * decay * parity * reedHump * highSoften;
    imag[n] = n === 1 ? Math.max(0.85, amp * 1.35) : amp * 1.35;
    real[n] = 0;
  }

  return { real, imag };
}

/**
 * Returns register-aware physical voice parameters for any hole (1–10) and breath direction.
 */
export function getReedVoiceProfile(
  hole: number,
  direction: BreathDirection,
): HarmonicaVoiceProfile {
  const clampedHole = Math.max(1, Math.min(10, Math.round(hole)));
  const info = getNoteDetails(clampedHole, direction);
  const isBlow = direction === 'blow';
  const freq = info.freq;
  const register: ReedRegister =
    clampedHole <= 3 ? 'low' : clampedHole <= 7 ? 'mid' : 'high';

  // Normalized position from bass (0) to treble (1)
  const t = (clampedHole - 1) / 9;

  // Low heavy brass reeds take noticeably longer to spin up than tiny high reeds
  const attackSec = (isBlow ? 0.044 : 0.05) * (1 - t) + (isBlow ? 0.017 : 0.02) * t;
  const releaseSec = 0.155 * (1 - t) + 0.088 * t;

  // Draw reeds sag slightly flat on initial breath pressure and settle smoothly into pitch
  const scoopCents = isBlow
    ? -(1.5 + (1 - t) * 2.5)
    : -(4.0 + (1 - t) * 9.5);
  const scoopTimeSec = (isBlow ? 0.04 : 0.072) * (1 - t * 0.45);

  // Subtle level balancing so high whistle holes never pierce and low holes stay warm
  const peakGain = isBlow ? 0.44 - t * 0.07 : 0.41 - t * 0.06;
  const sustainGain = peakGain * 0.84;

  // Hand-cupped vocal tract formant + cover plate acoustic shimmer
  const throatFormantHz = isBlow ? 1050 + t * 280 : 880 + t * 240;
  const throatQ = isBlow ? 1.25 : 1.7;
  const throatGainDb = isBlow ? 3.2 : 4.8;

  const coverFormantHz = isBlow ? 2350 + t * 380 : 2100 + t * 320;
  const coverQ = 1.6;
  const coverGainDb = isBlow ? 2.0 : 2.6;

  // Lowpass ceiling tracks pitch closely on high holes to eliminate aliasing/screech
  const rawCeiling = freq * (isBlow ? 5.6 : 5.0) * (1 - t * 0.32) + 850;
  const lowpassHz = Math.max(1850, Math.min(6800, rawCeiling));

  // Gentle delayed organic breath vibrato
  const vibratoHz = isBlow ? 4.85 : 5.35;
  const vibratoCents = register === 'low' ? 6.5 : register === 'mid' ? 8.0 : 5.0;
  const vibratoDelaySec = 0.14;

  // Breath air chiff tracks blow vs draw warmth
  const chiffFreqHz = isBlow ? 2150 + t * 650 : 1480 + t * 520;
  const chiffGain = isBlow ? 0.11 : 0.095;
  const sustainAirGain = isBlow ? 0.024 : 0.02;

  const sympathyGain = register === 'low' ? 0.16 : register === 'mid' ? 0.13 : 0.09;
  const sympathyDetuneCents = isBlow ? 4.5 : -5.5;

  const waveMode: ReedWaveMode =
    !isBlow && register === 'low' ? 'lowGrowl' : isBlow ? 'blow' : 'draw';

  return {
    hole: clampedHole,
    direction,
    note: info.note,
    freq,
    register,
    attackSec,
    releaseSec,
    peakGain,
    sustainGain,
    scoopCents,
    scoopTimeSec,
    throatFormantHz,
    throatQ,
    throatGainDb,
    coverFormantHz,
    coverQ,
    coverGainDb,
    lowpassHz,
    vibratoHz,
    vibratoCents,
    vibratoDelaySec,
    chiffFreqHz,
    chiffGain,
    sustainAirGain,
    sympathyGain,
    sympathyDetuneCents,
    waveMode,
  };
}

/**
 * Generates a lightweight stereo wooden-room impulse response array pair for ConvolverNode reverb.
 */
export function buildRoomImpulseData(
  sampleRate: number,
  durationSec = 0.58,
): { left: Float32Array; right: Float32Array } {
  const length = Math.max(256, Math.floor(sampleRate * durationSec));
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  const preDelaySamples = Math.floor(sampleRate * 0.0085);

  // Deterministic pseudo-random generator so room timbre is consistent every load
  let seed = 0x51a7c3d9;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < length; i++) {
    if (i < preDelaySamples) {
      left[i] = 0;
      right[i] = 0;
      continue;
    }
    const u = (i - preDelaySamples) / Math.max(1, length - preDelaySamples);
    // Warm smooth exponential room decay with quick onset
    const env = Math.pow(1 - u, 3.1) * Math.min(1, (i - preDelaySamples) / (sampleRate * 0.006));
    // One-pole lowpass darkening as reflections bounce off wood surfaces
    const alpha = 0.34 - u * 0.19;
    lpL = lpL + alpha * (rand() - lpL);
    lpR = lpR + alpha * (rand() - lpR);
    left[i] = lpL * env * 0.9;
    right[i] = lpR * env * 0.9;
  }

  // Distinct gentle early reflection taps (small warm room feel)
  const taps: [number, number, number][] = [
    [0.014, 0.24, 0.16],
    [0.023, 0.14, 0.22],
    [0.037, 0.12, 0.11],
  ];
  for (const [sec, gl, gr] of taps) {
    const idx = Math.floor(sec * sampleRate);
    if (idx < length) {
      left[idx] += gl;
      right[idx] += gr;
    }
  }

  return { left, right };
}
