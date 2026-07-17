/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Synthesized Horror Sound Engine using Web Audio API
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterVolume: GainNode | null = null;
  
  // Oscillators and nodes for persistent sounds
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  
  private windNoise: AudioWorkletNode | ScriptProcessorNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private windLfo: OscillatorNode | null = null;
  
  private heartbeatTimer: any = null;
  private heartbeatBpm = 62;
  private isHeartbeatPlaying = false;
  
  public isInitialized = false;

  constructor() {}

  public init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      
      // Master volume node
      this.masterVolume = this.ctx.createGain();
      this.masterVolume.gain.setValueAtTime(0.35, this.ctx.currentTime); // Safe default level
      this.masterVolume.connect(this.ctx.destination);
      
      this.isInitialized = true;
      console.log("Horror Audio Engine initialized successfully.");
    } catch (e) {
      console.error("Web Audio API is not supported in this browser:", e);
    }
  }

  public setVolume(volume: number) {
    if (!this.masterVolume || !this.ctx) return;
    this.masterVolume.gain.linearRampToValueAtTime(
      Math.max(0, Math.min(volume, 1)),
      this.ctx.currentTime + 0.1
    );
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Creepy dark low-frequency drone (hum)
  public startAmbientHum() {
    if (!this.ctx || !this.masterVolume) return;
    this.resume();
    
    // Stop existing drone if running
    this.stopAmbientHum();

    try {
      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.droneGain.gain.linearRampToValueAtTime(0.18, this.ctx.currentTime + 3.0); // Smooth fade-in
      
      // Drone 1: 55Hz (A1) sine wave
      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc1.type = 'sine';
      this.droneOsc1.frequency.setValueAtTime(55, this.ctx.currentTime);
      
      // Drone 2: 55.8Hz (detuned for spooky beating/interference)
      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = 'triangle';
      this.droneOsc2.frequency.setValueAtTime(55.8, this.ctx.currentTime);
      
      // Connect through a low pass filter to make it warmer/muffled
      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(120, this.ctx.currentTime);
      
      this.droneOsc1.connect(lowpass);
      this.droneOsc2.connect(lowpass);
      lowpass.connect(this.droneGain);
      this.droneGain.connect(this.masterVolume);
      
      this.droneOsc1.start();
      this.droneOsc2.start();
    } catch (e) {
      console.error("Failed to start ambient hum", e);
    }
  }

  public stopAmbientHum() {
    try {
      if (this.droneGain && this.ctx) {
        const prevGain = this.droneGain;
        prevGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
        setTimeout(() => {
          try {
            this.droneOsc1?.stop();
            this.droneOsc2?.stop();
          } catch (err) {}
        }, 550);
      }
    } catch (e) {}
  }

  // Synthesize creepy whispering wind sounds
  public startHauntingWind() {
    if (!this.ctx || !this.masterVolume) return;
    this.stopHauntingWind();

    try {
      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.windGain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 4.0);

      // Create white noise source using ScriptProcessor (widely compatible fallback)
      const bufferSize = 4096;
      this.windNoise = this.ctx.createScriptProcessor(bufferSize, 1, 1);
      this.windNoise.onaudioprocess = (e) => {
        const output = e.outputBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
      };

      // Spooky bandpass filter to give it a "whistling" windy/breathy feel
      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.Q.setValueAtTime(8, this.ctx.currentTime); // High resonance for whistle
      this.windFilter.frequency.setValueAtTime(600, this.ctx.currentTime);

      // LFO to sweep the filter frequency up and down like natural gusts
      this.windLfo = this.ctx.createOscillator();
      this.windLfo.type = 'sine';
      this.windLfo.frequency.setValueAtTime(0.12, this.ctx.currentTime); // Ultra slow sweep
      
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(280, this.ctx.currentTime); // Sweep range (600 +/- 280Hz)

      this.windLfo.connect(lfoGain);
      lfoGain.connect(this.windFilter.frequency);
      
      // Connect noise -> filter -> gain -> master
      this.windNoise.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.masterVolume);

      this.windLfo.start();
    } catch (err) {
      console.warn("ScriptProcessor fallback failed or wind synthesis error", err);
    }
  }

  public stopHauntingWind() {
    try {
      if (this.windGain && this.ctx) {
        this.windGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.0);
        setTimeout(() => {
          try {
            this.windLfo?.stop();
            this.windNoise?.disconnect();
          } catch (e) {}
        }, 1100);
      }
    } catch (e) {}
  }

  // Simulates a heartbeat (thump-thump)
  public startHeartbeat(bpm: number = 65) {
    this.heartbeatBpm = bpm;
    if (this.isHeartbeatPlaying) return;
    this.isHeartbeatPlaying = true;
    this.triggerHeartbeatCycle();
  }

  public updateHeartbeatBpm(bpm: number) {
    this.heartbeatBpm = bpm;
  }

  private triggerHeartbeatCycle() {
    if (!this.isHeartbeatPlaying || !this.ctx || !this.masterVolume) return;

    // Trigger double thump
    this.playHeartbeatThump(0.12); // First thump (stronger)
    setTimeout(() => {
      this.playHeartbeatThump(0.08); // Second thump (softer, shortly after)
    }, 280);

    // Schedule next thump-thump
    const intervalMs = (60 / this.heartbeatBpm) * 1000;
    this.heartbeatTimer = setTimeout(() => {
      this.triggerHeartbeatCycle();
    }, intervalMs);
  }

  private playHeartbeatThump(intensity: number) {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const now = this.ctx.currentTime;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      // Pitch sweeps down to sound organic (thump)
      osc.frequency.setValueAtTime(65, now);
      osc.frequency.exponentialRampToValueAtTime(25, now + 0.15);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(80, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(intensity * 0.9, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  }

  public stopHeartbeat() {
    this.isHeartbeatPlaying = false;
    if (this.heartbeatTimer) {
      clearTimeout(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // Chilling horror high frequency tinnitus ring (panic response)
  public playTinnitusRing(durationSeconds: number, targetVolume: number = 0.08) {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(9500, now); // Super high thin ringing pitch
      
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(targetVolume, now + 0.8);
      gain.gain.setValueAtTime(targetVolume, now + durationSeconds - 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSeconds);

      osc.connect(gain);
      gain.connect(this.masterVolume);

      osc.start(now);
      osc.stop(now + durationSeconds);
    } catch (e) {}
  }

  // Terror scream / glitch hit
  public playJumpScream() {
    if (!this.ctx || !this.masterVolume) return;
    this.resume();

    try {
      const now = this.ctx.currentTime;
      const duration = 1.8;

      // Base screech node
      const screamGain = this.ctx.createGain();
      screamGain.gain.setValueAtTime(0.32, now);
      screamGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      // Distorted high sine sweep
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(150, now);
      osc1.frequency.linearRampToValueAtTime(900, now + 0.1);
      osc1.frequency.exponentialRampToValueAtTime(50, now + duration);

      // Ringing frequency sweep
      const osc2 = this.ctx.createOscillator();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(666, now);
      osc2.frequency.setValueAtTime(1000, now + 0.08);
      osc2.frequency.linearRampToValueAtTime(80, now + duration);

      // Harsh bandpass filter sweep
      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.Q.setValueAtTime(15, now);
      bandpass.frequency.setValueAtTime(2000, now);
      bandpass.frequency.linearRampToValueAtTime(200, now + duration);

      // Low rumble sub-shock
      const subOsc = this.ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(32, now);
      subOsc.frequency.exponentialRampToValueAtTime(10, now + 0.5);
      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.5, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc1.connect(bandpass);
      osc2.connect(bandpass);
      bandpass.connect(screamGain);
      screamGain.connect(this.masterVolume);

      subOsc.connect(subGain);
      subGain.connect(this.masterVolume);

      osc1.start(now);
      osc2.start(now);
      subOsc.start(now);

      osc1.stop(now + duration);
      osc2.stop(now + duration);
      subOsc.stop(now + 1.0);

      // Add a quick static sound burst for maximum shock
      this.playStaticGlitch(0.35);
    } catch (e) {
      console.error("Jump scream audio failed", e);
    }
  }

  // Synthesizes a cold, spine-chilling whisper wind sweeps
  public playWhisperAnanya() {
    if (!this.ctx || !this.masterVolume) return;
    this.resume();

    try {
      const now = this.ctx.currentTime;
      const duration = 1.4;

      const whisperGain = this.ctx.createGain();
      whisperGain.gain.setValueAtTime(0, now);
      whisperGain.gain.linearRampToValueAtTime(0.15, now + 0.2);
      whisperGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      // White noise base
      const bufferSize = 2048;
      const noise = this.ctx.createScriptProcessor(bufferSize, 1, 1);
      noise.onaudioprocess = (e) => {
        const output = e.outputBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
      };

      // Resonant bandpass filter that sweeps like voice sibilance
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(12, now);
      
      // Sweep mimicking "A-na-nya..." vowel transitions (high, lower, whispering off)
      filter.frequency.setValueAtTime(2200, now); // "Ah"
      filter.frequency.exponentialRampToValueAtTime(1300, now + 0.4); // "nah"
      filter.frequency.linearRampToValueAtTime(1800, now + 0.8); // "yah"
      filter.frequency.exponentialRampToValueAtTime(600, now + duration);

      noise.connect(filter);
      filter.connect(whisperGain);
      whisperGain.connect(this.masterVolume);

      setTimeout(() => {
        try {
          noise.disconnect();
        } catch (e) {}
      }, duration * 1000 + 200);

    } catch (e) {}
  }

  // Radio static glitch burst
  public playStaticGlitch(durationSeconds: number = 0.2) {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const now = this.ctx.currentTime;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSeconds);

      const bufferSize = 1024;
      const noiseNode = this.ctx.createScriptProcessor(bufferSize, 1, 1);
      noiseNode.onaudioprocess = (e) => {
        const output = e.outputBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
      };

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1000, now);

      noiseNode.connect(bp);
      bp.connect(gain);
      gain.connect(this.masterVolume);

      setTimeout(() => {
        try {
          noiseNode.disconnect();
        } catch (e) {}
      }, durationSeconds * 1000 + 100);
    } catch (e) {}
  }

  // Phone buzz sound
  public playPhoneVibration() {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const now = this.ctx.currentTime;
      const duration = 0.8;
      
      // Low frequency hum
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();

      osc.type = 'square';
      osc.frequency.setValueAtTime(70, now); // Buzzing frequency

      bp.type = 'lowpass';
      bp.frequency.setValueAtTime(150, now);

      // On-off pulsing vibration envelope
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.05);
      gain.gain.setValueAtTime(0.24, now + 0.25);
      gain.gain.linearRampToValueAtTime(0, now + 0.3);
      
      gain.gain.linearRampToValueAtTime(0.24, now + 0.4);
      gain.gain.setValueAtTime(0.24, now + 0.65);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(bp);
      bp.connect(gain);
      gain.connect(this.masterVolume);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    } catch (e) {}
  }

  // Stops all sounds
  public stopAll() {
    this.stopAmbientHum();
    this.stopHauntingWind();
    this.stopHeartbeat();
  }
}

export const horrorAudio = new AudioEngine();
