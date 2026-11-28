import { useCallback, useEffect, useRef, useState } from 'react';
import type { ViewName } from '../types';

interface AmbientPreset {
  chords: [number[], number[]];
  chordCycleMs: number;
  padCutoff: number;
  padVolume: number;
  melodyScale: number[];
  phraseIntervalMs: [number, number];
  motifStyle: 'felt_piano' | 'music_box' | 'warm_rhodes' | 'starlight_harp';
  noiseType: 'breeze' | 'rain' | 'ocean' | 'cosmos';
  noiseCutoff: number;
  noiseGain: number;
  swellHz: number;
}

const AMBIENT_PRESETS: Record<ViewName, AmbientPreset> = {
  front: {
    chords: [
      [174.61, 261.63, 329.63, 392, 440],
      [146.83, 220, 293.66, 329.63, 349.23],
    ],
    chordCycleMs: 12000,
    padCutoff: 420,
    padVolume: 0.036,
    melodyScale: [349.23, 392, 440, 523.25, 587.33, 659.25, 783.99],
    phraseIntervalMs: [3400, 5600],
    motifStyle: 'felt_piano',
    noiseType: 'breeze',
    noiseCutoff: 360,
    noiseGain: 0.022,
    swellHz: 0.075,
  },
  kamal: {
    chords: [
      [146.83, 220, 277.18, 329.63, 369.99],
      [196, 246.94, 293.66, 369.99, 440],
    ],
    chordCycleMs: 11500,
    padCutoff: 400,
    padVolume: 0.034,
    melodyScale: [440, 493.88, 554.37, 659.25, 739.99, 880],
    phraseIntervalMs: [3100, 5200],
    motifStyle: 'music_box',
    noiseType: 'rain',
    noiseCutoff: 880,
    noiseGain: 0.044,
    swellHz: 0.095,
  },
  emanuel: {
    chords: [
      [155.56, 233.08, 293.66, 349.23, 392],
      [130.81, 196, 233.08, 293.66, 349.23],
    ],
    chordCycleMs: 13000,
    padCutoff: 390,
    padVolume: 0.036,
    melodyScale: [311.13, 349.23, 392, 466.16, 523.25, 587.33],
    phraseIntervalMs: [3600, 6000],
    motifStyle: 'warm_rhodes',
    noiseType: 'ocean',
    noiseCutoff: 460,
    noiseGain: 0.056,
    swellHz: 0.1,
  },
  constellation: {
    chords: [
      [110, 164.81, 220, 246.94, 277.18],
      [92.5, 138.59, 185, 220, 246.94],
    ],
    chordCycleMs: 14500,
    padCutoff: 360,
    padVolume: 0.034,
    melodyScale: [440, 493.88, 554.37, 659.25, 830.61, 880, 987.77],
    phraseIntervalMs: [3000, 5100],
    motifStyle: 'starlight_harp',
    noiseType: 'cosmos',
    noiseCutoff: 240,
    noiseGain: 0.02,
    swellHz: 0.055,
  },
  wishes: {
    chords: [
      [130.81, 196, 246.94, 293.66, 329.63],
      [110, 164.81, 220, 261.63, 329.63],
    ],
    chordCycleMs: 15000,
    padCutoff: 380,
    padVolume: 0.032,
    melodyScale: [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5],
    phraseIntervalMs: [2800, 4800],
    motifStyle: 'starlight_harp',
    noiseType: 'cosmos',
    noiseCutoff: 260,
    noiseGain: 0.018,
    swellHz: 0.05,
  },
};

export const AMBIENT_LABELS: Record<ViewName, string> = {
  front: 'Twilight felt piano & breeze',
  kamal: 'Velvet rain & music box',
  emanuel: 'Midnight ocean & warm Rhodes',
  constellation: 'Celestial bowls & starlight harp',
  wishes: 'Shooting starlight & night chimes',
};

function createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = ctx.sampleRate * 5;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.075;
      b6 = white * 0.115926;
      data[i] = Math.max(-1, Math.min(1, sample));
    }
    const fade = Math.min(1024, Math.floor(length / 8));
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      data[i] *= k;
      data[length - 1 - i] *= k;
    }
  }
  return buffer;
}

function createImpulseResponse(ctx: AudioContext, seconds = 3.2): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const attack = Math.min(1, i / (ctx.sampleRate * 0.045));
      const decay = Math.pow(1 - t, 2.7);
      const raw = (Math.random() * 2 - 1) * attack * decay;
      const alpha = 0.22 - t * 0.14;
      lp += alpha * (raw - lp);
      data[i] = lp * 0.85;
    }
  }
  return buffer;
}

interface ActiveLayer {
  stop: (fadeSec?: number) => void;
}

export function useAmbientSound({
  view,
  unlocked,
  ducked = false,
}: {
  view: ViewName;
  unlocked: boolean;
  ducked?: boolean;
}) {
  const [enabled, setEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const reverbSendRef = useRef<GainNode | null>(null);
  const delaySendRef = useRef<GainNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const activeLayerRef = useRef<ActiveLayer | null>(null);
  const currentViewRef = useRef<ViewName | null>(null);

  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const viewRef = useRef(view);
  viewRef.current = view;
  const duckedRef = useRef(ducked);
  duckedRef.current = ducked;

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2600;
      filter.Q.value = 0.5;
      master.connect(filter);
      filter.connect(ctx.destination);

      const reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.72;
      const convolver = ctx.createConvolver();
      convolver.buffer = createImpulseResponse(ctx, 3.2);
      const reverbReturn = ctx.createGain();
      reverbReturn.gain.value = 0.58;
      reverbSend.connect(convolver);
      convolver.connect(reverbReturn);
      reverbReturn.connect(master);

      const delaySend = ctx.createGain();
      delaySend.gain.value = 0.36;
      const delayL = ctx.createDelay(2);
      delayL.delayTime.value = 0.42;
      const delayR = ctx.createDelay(2);
      delayR.delayTime.value = 0.63;
      const lpL = ctx.createBiquadFilter();
      lpL.type = 'lowpass';
      lpL.frequency.value = 1200;
      const lpR = ctx.createBiquadFilter();
      lpR.type = 'lowpass';
      lpR.frequency.value = 1050;
      const fbL = ctx.createGain();
      fbL.gain.value = 0.28;
      const fbR = ctx.createGain();
      fbR.gain.value = 0.26;
      const panL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const panR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panL) panL.pan.value = -0.55;
      if (panR) panR.pan.value = 0.55;

      delaySend.connect(delayL);
      delayL.connect(lpL);
      lpL.connect(fbL);
      fbL.connect(delayR);
      if (panL) {
        lpL.connect(panL);
        panL.connect(reverbSend);
      } else {
        lpL.connect(reverbSend);
      }
      delayR.connect(lpR);
      lpR.connect(fbR);
      fbR.connect(delayL);
      if (panR) {
        lpR.connect(panR);
        panR.connect(reverbSend);
      } else {
        lpR.connect(reverbSend);
      }

      ctxRef.current = ctx;
      masterGainRef.current = master;
      reverbSendRef.current = reverbSend;
      delaySendRef.current = delaySend;
      noiseBufferRef.current = createPinkNoiseBuffer(ctx);
    }

    return ctxRef.current;
  }, []);

  const stopActiveLayer = useCallback((fadeSec = 1.1) => {
    if (activeLayerRef.current) {
      activeLayerRef.current.stop(fadeSec);
      activeLayerRef.current = null;
      currentViewRef.current = null;
    }
  }, []);

  const startScene = useCallback(
    (targetView: ViewName) => {
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      const reverbSend = reverbSendRef.current;
      const delaySend = delaySendRef.current;
      const noiseBuf = noiseBufferRef.current;
      if (!ctx || !master || !reverbSend || !delaySend || !noiseBuf) return;
      if (currentViewRef.current === targetView && activeLayerRef.current) return;

      stopActiveLayer(1.4);

      const preset = AMBIENT_PRESETS[targetView];
      const now = ctx.currentTime;

      const sceneGain = ctx.createGain();
      sceneGain.gain.setValueAtTime(0.0001, now);
      sceneGain.gain.linearRampToValueAtTime(1, now + 1.8);
      sceneGain.connect(master);
      sceneGain.connect(reverbSend);

      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = preset.padCutoff;
      padFilter.Q.value = 0.55;
      padFilter.connect(sceneGain);

      const cleanups: Array<() => void> = [];
      let stopped = false;

      const chordGains = [ctx.createGain(), ctx.createGain()];
      chordGains[0].gain.setValueAtTime(1, now);
      chordGains[1].gain.setValueAtTime(0.0001, now);
      chordGains[0].connect(padFilter);
      chordGains[1].connect(padFilter);

      preset.chords.forEach((chord, chordIdx) => {
        const dest = chordGains[chordIdx];
        chord.forEach((freq, noteIdx) => {
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          osc1.type = 'sine';
          osc2.type = 'sine';
          osc1.frequency.value = freq;
          osc2.frequency.value = freq * 1.0022;

          const vib = ctx.createOscillator();
          const vibGain = ctx.createGain();
          vib.frequency.value = 0.11 + noteIdx * 0.023;
          vibGain.gain.value = freq * 0.0014;
          vib.connect(vibGain);
          vibGain.connect(osc1.frequency);

          const noteGain = ctx.createGain();
          const vol = preset.padVolume / Math.sqrt(chord.length);
          noteGain.gain.value = vol;

          const trem = ctx.createOscillator();
          const tremGain = ctx.createGain();
          trem.frequency.value = 0.045 + noteIdx * 0.015;
          tremGain.gain.value = vol * 0.34;
          trem.connect(tremGain);
          tremGain.connect(noteGain.gain);

          osc1.connect(noteGain);
          osc2.connect(noteGain);

          const pan = (noteIdx / Math.max(1, chord.length - 1) - 0.5) * 0.65;
          if (ctx.createStereoPanner) {
            const panner = ctx.createStereoPanner();
            panner.pan.value = pan;
            noteGain.connect(panner);
            panner.connect(dest);
            cleanups.push(() => {
              try {
                panner.disconnect();
              } catch {
                // ignore
              }
            });
          } else {
            noteGain.connect(dest);
          }

          osc1.start(now);
          osc2.start(now);
          vib.start(now);
          trem.start(now);

          cleanups.push(() => {
            try {
              osc1.stop();
              osc2.stop();
              vib.stop();
              trem.stop();
              osc1.disconnect();
              osc2.disconnect();
              vib.disconnect();
              vibGain.disconnect();
              trem.disconnect();
              tremGain.disconnect();
              noteGain.disconnect();
            } catch {
              // ignore
            }
          });
        });
      });

      let activeChord = 0;
      const chordTimer = window.setInterval(() => {
        if (stopped || ctx.state !== 'running') return;
        const t = ctx.currentTime;
        const nextChord = activeChord === 0 ? 1 : 0;
        chordGains[activeChord].gain.cancelScheduledValues(t);
        chordGains[activeChord].gain.setValueAtTime(
          Math.max(0.0001, chordGains[activeChord].gain.value),
          t,
        );
        chordGains[activeChord].gain.linearRampToValueAtTime(0.0001, t + 4.2);

        chordGains[nextChord].gain.cancelScheduledValues(t);
        chordGains[nextChord].gain.setValueAtTime(
          Math.max(0.0001, chordGains[nextChord].gain.value),
          t,
        );
        chordGains[nextChord].gain.linearRampToValueAtTime(1, t + 4.2);
        activeChord = nextChord;
      }, preset.chordCycleMs);

      // Ambient texture noise
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = preset.noiseType === 'breeze' ? 'bandpass' : 'lowpass';
      noiseFilter.frequency.value = preset.noiseCutoff;
      noiseFilter.Q.value = preset.noiseType === 'breeze' ? 0.75 : 0.55;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = preset.noiseGain;

      const swellOsc = ctx.createOscillator();
      const swellGain = ctx.createGain();
      swellOsc.frequency.value = preset.swellHz;
      swellGain.gain.value = preset.noiseGain * (preset.noiseType === 'ocean' ? 0.55 : 0.35);
      swellOsc.connect(swellGain);
      swellGain.connect(noiseGain.gain);

      const swellFilterGain = ctx.createGain();
      swellFilterGain.gain.value = preset.noiseType === 'ocean' ? 190 : 90;
      swellOsc.connect(swellFilterGain);
      swellFilterGain.connect(noiseFilter.frequency);

      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(sceneGain);

      noiseSrc.start(now);
      swellOsc.start(now);

      cleanups.push(() => {
        try {
          noiseSrc.stop();
          swellOsc.stop();
          noiseSrc.disconnect();
          noiseFilter.disconnect();
          noiseGain.disconnect();
          swellOsc.disconnect();
          swellGain.disconnect();
          swellFilterGain.disconnect();
        } catch {
          // ignore
        }
      });

      // Sparse melodic motifs
      let motifTimer: number | null = null;
      const playNote = (freq: number, delaySec: number, durSec: number, vel: number) => {
        if (stopped || ctx.state !== 'running') return;
        const t = ctx.currentTime + delaySec;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        osc.type = preset.motifStyle === 'warm_rhodes' ? 'triangle' : 'sine';
        overtone.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        overtone.frequency.setValueAtTime(freq * 2, t);

        const g1 = ctx.createGain();
        g1.gain.setValueAtTime(0.0001, t);
        g1.gain.linearRampToValueAtTime(vel, t + 0.025);
        g1.gain.exponentialRampToValueAtTime(0.0001, t + durSec);

        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.linearRampToValueAtTime(vel * 0.2, t + 0.015);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + durSec * 0.45);

        osc.connect(g1);
        overtone.connect(g2);
        g1.connect(delaySend);
        g1.connect(sceneGain);
        g2.connect(delaySend);

        osc.start(t);
        overtone.start(t);
        osc.stop(t + durSec + 0.05);
        overtone.stop(t + durSec * 0.5 + 0.05);
      };

      const schedulePhrase = () => {
        if (stopped) return;
        const scale = preset.melodyScale;
        const count = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < count; i++) {
          const f = scale[Math.floor(Math.random() * scale.length)];
          playNote(f, i * 0.45, 2.2, 0.026);
        }
        const [minMs, maxMs] = preset.phraseIntervalMs;
        motifTimer = window.setTimeout(
          schedulePhrase,
          minMs + Math.random() * (maxMs - minMs),
        );
      };
      motifTimer = window.setTimeout(schedulePhrase, 1200);

      activeLayerRef.current = {
        stop: (fadeSec = 1.1) => {
          if (stopped) return;
          stopped = true;
          window.clearInterval(chordTimer);
          if (motifTimer !== null) window.clearTimeout(motifTimer);
          const t = ctx.currentTime;
          sceneGain.gain.cancelScheduledValues(t);
          sceneGain.gain.setValueAtTime(Math.max(0.0001, sceneGain.gain.value), t);
          sceneGain.gain.linearRampToValueAtTime(0.0001, t + fadeSec);
          window.setTimeout(() => {
            cleanups.forEach((fn) => fn());
            try {
              chordGains[0].disconnect();
              chordGains[1].disconnect();
              padFilter.disconnect();
              sceneGain.disconnect();
            } catch {
              // ignore
            }
          }, fadeSec * 1000 + 80);
        },
      };
      currentViewRef.current = targetView;
    },
    [stopActiveLayer],
  );

  const startSound = useCallback(async () => {
    const ctx = ensureContext();
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }
    startScene(viewRef.current);
    const t = ctx.currentTime;
    const targetVol = duckedRef.current ? 0.08 : 0.72;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
    master.gain.linearRampToValueAtTime(targetVol, t + 0.9);
    setIsPlaying(true);
  }, [ensureContext, startScene]);

  const stopSound = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) {
      setIsPlaying(false);
      return;
    }
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
    master.gain.linearRampToValueAtTime(0.0001, t + 0.45);
    stopActiveLayer(0.45);
    setIsPlaying(false);
  }, [stopActiveLayer]);

  const toggleSound = useCallback(() => {
    if (enabledRef.current && isPlaying) {
      setEnabled(false);
      stopSound();
    } else {
      setEnabled(true);
      void startSound();
    }
  }, [isPlaying, startSound, stopSound]);

  useEffect(() => {
    if (!unlocked || !enabled) return;
    if (isPlaying) {
      startScene(view);
    }
  }, [view, unlocked, enabled, isPlaying, startScene]);

  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || !isPlaying) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
    master.gain.linearRampToValueAtTime(ducked ? 0.08 : 0.72, t + 0.5);
  }, [ducked, isPlaying]);

  useEffect(() => {
    return () => {
      stopActiveLayer(0.2);
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, [stopActiveLayer]);

  return { isPlaying, toggleSound, startSound, stopSound };
}
