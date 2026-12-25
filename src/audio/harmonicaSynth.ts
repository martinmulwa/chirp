// Developed by MULWA
import type { BreathDirection } from '../types';
import {
  buildFreeReedHarmonics,
  buildRoomImpulseData,
  getReedVoiceProfile,
  type ReedWaveMode,
} from './reedProfile';

/**
 * Pure Web Audio API free-reed diatonic harmonica synthesizer.
 * Features custom asymmetric Fourier free-reed PeriodicWaves, register-aware voicing
 * (rich low brass growl, warm singing mids, crisp sweet highs), subtle draw-reed pitch scoop,
 * dual hand-cupped resonant formants, gentle stereo room impulse reverb, pink breath-air chiff,
 * warm soft-clip waveshaping, and click-free envelopes. Zero external audio files.
 */
class HarmonicaSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private waves: Record<ReedWaveMode, PeriodicWave> | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private volume = 0.78;
  private sfxEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Soft warm saturation waveshaper mimics wood comb / brass chamber natural compression
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * 2 - 1;
        curve[i] = Math.tanh(x * 1.35) / Math.tanh(1.35);
      }
      shaper.curve = curve;
      shaper.oversample = '2x';

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -13;
      compressor.knee.value = 20;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.16;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.44;

      this.dryBus = ctx.createGain();
      this.dryBus.gain.value = 0.92;

      // Subtle procedural wooden room ambience (zero external IR fetch)
      this.reverbSend = ctx.createGain();
      this.reverbSend.gain.value = 0.16;
      const convolver = ctx.createConvolver();
      const irData = buildRoomImpulseData(ctx.sampleRate, 0.58);
      const irBuffer = ctx.createBuffer(2, irData.left.length, ctx.sampleRate);
      irBuffer.getChannelData(0).set(irData.left);
      irBuffer.getChannelData(1).set(irData.right);
      convolver.buffer = irBuffer;

      const reverbTone = ctx.createBiquadFilter();
      reverbTone.type = 'lowpass';
      reverbTone.frequency.value = 3100;

      this.dryBus.connect(shaper);
      this.reverbSend.connect(convolver);
      convolver.connect(reverbTone);
      reverbTone.connect(shaper);

      shaper.connect(this.masterGain);
      this.masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      // Build asymmetric free-reed PeriodicWaves once
      const blowSpec = buildFreeReedHarmonics('blow', 28);
      const drawSpec = buildFreeReedHarmonics('draw', 28);
      const growlSpec = buildFreeReedHarmonics('lowGrowl', 32);
      this.waves = {
        blow: ctx.createPeriodicWave(blowSpec.real, blowSpec.imag, { disableNormalization: false }),
        draw: ctx.createPeriodicWave(drawSpec.real, drawSpec.imag, { disableNormalization: false }),
        lowGrowl: ctx.createPeriodicWave(growlSpec.real, growlSpec.imag, { disableNormalization: false }),
      };

      // Build reusable soft pink-filtered breath-air buffer (Paul Kellet 3-pole approximation)
      const length = Math.floor(ctx.sampleRate * 1.1);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.14) * 1.4;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        /* ignore autoplay rejection until gesture */
      });
    }
    return this.ctx;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.44, this.ctx.currentTime, 0.02);
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public playNote(hole: number, direction: BreathDirection, durationSec = 0.62): void {
    if (!this.sfxEnabled || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.reverbSend || !this.waves) return;

    const profile = getReedVoiceProfile(hole, direction);
    const now = ctx.currentTime;
    const dur = Math.max(0.18, durationSec);
    const freq = profile.freq;
    const startFreq = freq * Math.pow(2, profile.scoopCents / 1200);

    // Expressive amplitude envelope scaled by reed mass/register
    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(profile.peakGain, now + profile.attackSec);
    noteGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, profile.sustainGain),
      now + profile.attackSec + 0.075,
    );
    const releaseStart = Math.max(now + profile.attackSec + 0.08, now + dur - profile.releaseSec);
    noteGain.gain.setValueAtTime(Math.max(0.001, profile.sustainGain), releaseStart);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, releaseStart + profile.releaseSec);

    // Smooth upper-harmonic ceiling + dual hand-cupped resonant formants
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    const maxCutoff = Math.min(ctx.sampleRate * 0.42, profile.lowpassHz);
    lowpass.frequency.setValueAtTime(Math.min(maxCutoff, freq * 2.2 + 700), now);
    lowpass.frequency.exponentialRampToValueAtTime(maxCutoff, now + profile.attackSec * 1.4);
    lowpass.Q.setValueAtTime(0.95, now);

    const throatFormant = ctx.createBiquadFilter();
    throatFormant.type = 'peaking';
    throatFormant.frequency.setValueAtTime(profile.throatFormantHz, now);
    throatFormant.Q.setValueAtTime(profile.throatQ, now);
    throatFormant.gain.setValueAtTime(profile.throatGainDb, now);

    const coverFormant = ctx.createBiquadFilter();
    coverFormant.type = 'peaking';
    coverFormant.frequency.setValueAtTime(profile.coverFormantHz, now);
    coverFormant.Q.setValueAtTime(profile.coverQ, now);
    coverFormant.gain.setValueAtTime(profile.coverGainDb, now);

    // Primary free-reed oscillator with authentic attack scoop
    const mainOsc = ctx.createOscillator();
    mainOsc.setPeriodicWave(this.waves[profile.waveMode]);
    mainOsc.frequency.setValueAtTime(startFreq, now);
    mainOsc.frequency.exponentialRampToValueAtTime(freq, now + profile.scoopTimeSec);

    // Secondary very quiet sympathetic reed shimmer (neighboring reed resonance)
    const sympOsc = ctx.createOscillator();
    sympOsc.setPeriodicWave(this.waves.blow);
    sympOsc.frequency.setValueAtTime(
      startFreq * Math.pow(2, profile.sympathyDetuneCents / 1200),
      now,
    );
    sympOsc.frequency.exponentialRampToValueAtTime(
      freq * Math.pow(2, profile.sympathyDetuneCents / 1200),
      now + profile.scoopTimeSec * 1.15,
    );

    const mainMix = ctx.createGain();
    mainMix.gain.value = 0.88;
    const sympMix = ctx.createGain();
    sympMix.gain.value = profile.sympathyGain;

    // Gentle delayed organic breath vibrato (both pitch and subtle amplitude tremolo)
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(profile.vibratoHz, now);
    const lfoPitchGain = ctx.createGain();
    lfoPitchGain.gain.setValueAtTime(0, now);
    lfoPitchGain.gain.linearRampToValueAtTime(
      freq * (Math.pow(2, profile.vibratoCents / 1200) - 1),
      now + profile.vibratoDelaySec + 0.14,
    );
    lfo.connect(lfoPitchGain);
    lfoPitchGain.connect(mainOsc.frequency);
    lfoPitchGain.connect(sympOsc.frequency);

    // Shaped wind-powered breath chiff + whisper sustain air
    let noiseNode: AudioBufferSourceNode | null = null;
    if (this.noiseBuffer) {
      noiseNode = ctx.createBufferSource();
      noiseNode.buffer = this.noiseBuffer;
      noiseNode.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(profile.chiffFreqHz, now);
      bp.Q.setValueAtTime(1.5, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(profile.chiffGain, now + 0.016);
      nGain.gain.exponentialRampToValueAtTime(profile.sustainAirGain, now + 0.09);
      nGain.gain.setValueAtTime(profile.sustainAirGain, releaseStart);
      nGain.gain.exponentialRampToValueAtTime(0.0001, releaseStart + profile.releaseSec);

      noiseNode.connect(bp);
      bp.connect(nGain);
      nGain.connect(noteGain);
      noiseNode.start(now);
    }

    mainOsc.connect(mainMix);
    sympOsc.connect(sympMix);
    mainMix.connect(lowpass);
    sympMix.connect(lowpass);
    lowpass.connect(throatFormant);
    throatFormant.connect(coverFormant);
    coverFormant.connect(noteGain);

    noteGain.connect(this.dryBus);
    noteGain.connect(this.reverbSend);

    const stopAt = releaseStart + profile.releaseSec + 0.04;
    mainOsc.start(now);
    sympOsc.start(now);
    lfo.start(now);
    mainOsc.stop(stopAt);
    sympOsc.stop(stopAt);
    lfo.stop(stopAt);
    noiseNode?.stop(stopAt);
  }

  public playFreq(
    freq: number,
    durationSec = 0.56,
    brightness: 'blow' | 'draw' = 'blow',
    gainScale = 1,
  ): void {
    if (!this.sfxEnabled || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.reverbSend || !this.waves) return;

    const now = ctx.currentTime;
    const isBlow = brightness === 'blow';
    const dur = Math.max(0.16, durationSec);
    const wave = isBlow ? this.waves.blow : this.waves.draw;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.32 * gainScale, now + 0.028);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(
      Math.min(ctx.sampleRate * 0.42, Math.max(1900, freq * (isBlow ? 4.8 : 4.2))),
      now,
    );

    const formant = ctx.createBiquadFilter();
    formant.type = 'peaking';
    formant.frequency.setValueAtTime(isBlow ? 1200 : 960, now);
    formant.Q.setValueAtTime(1.4, now);
    formant.gain.setValueAtTime(3.2, now);

    const oscA = ctx.createOscillator();
    oscA.setPeriodicWave(wave);
    oscA.frequency.setValueAtTime(freq, now);

    const oscB = ctx.createOscillator();
    oscB.setPeriodicWave(this.waves.blow);
    oscB.frequency.setValueAtTime(freq * 1.0022, now);

    const gA = ctx.createGain();
    gA.gain.value = 0.82;
    const gB = ctx.createGain();
    gB.gain.value = 0.14;

    oscA.connect(gA);
    oscB.connect(gB);
    gA.connect(lowpass);
    gB.connect(lowpass);
    lowpass.connect(formant);
    formant.connect(noteGain);
    noteGain.connect(this.dryBus);
    noteGain.connect(this.reverbSend);

    const stopAt = now + dur + 0.04;
    oscA.start(now);
    oscB.start(now);
    oscA.stop(stopAt);
    oscB.stop(stopAt);
  }

  public playChord(freqs: number[], durationSec = 0.96): void {
    if (!this.sfxEnabled || this.volume <= 0.001) return;
    const scale = Math.min(1, 0.92 / Math.sqrt(Math.max(1, freqs.length)));
    freqs.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playFreq(f, durationSec, idx % 2 === 0 ? 'blow' : 'draw', scale);
      }, idx * 18);
    });
  }

  public playSuccess(): void {
    if (!this.sfxEnabled || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.reverbSend) return;
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.24, now + idx * 0.065 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.28);
      osc.connect(gain);
      gain.connect(this.dryBus!);
      gain.connect(this.reverbSend!);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.3);
    });
  }

  public playTryAgain(): void {
    if (!this.sfxEnabled || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.16);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.dryBus);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playBeatTick(accent = false): void {
    if (!this.sfxEnabled || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 880 : 580, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 320 : 220, now + 0.045);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.3 : 0.19, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.dryBus);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public setBackgroundMusic(enabled: boolean): void {
    if (!enabled) {
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      return;
    }
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63];
    this.musicTimer = window.setInterval(() => {
      if (this.volume <= 0.001) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.dryBus || !this.reverbSend || ctx.state !== 'running') return;
      const freq = pentatonic[this.musicStep % pentatonic.length];
      this.musicStep += 1;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.052, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      osc.connect(gain);
      gain.connect(this.dryBus);
      gain.connect(this.reverbSend);
      osc.start(now);
      osc.stop(now + 0.62);
    }, 640);
  }
}

export const harmonicaSynth = new HarmonicaSynth();
