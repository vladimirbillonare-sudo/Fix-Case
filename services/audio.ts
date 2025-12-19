
import { Rarity } from '../types';

class AudioService {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private spinOscillators: OscillatorNode[] = [];
  private spinGain: GainNode | null = null;
  private activeNodes: AudioNode[] = []; // Track active nodes to stop them if needed

  constructor() {
    this.isMuted = localStorage.getItem('fix_tea_muted') === 'true';
  }

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMute(mute: boolean) {
    this.isMuted = mute;
    localStorage.setItem('fix_tea_muted', String(mute));
    if (mute) {
      this.stopSpinSound();
      this.stopAllSounds();
    }
  }

  public toggleMute() {
    this.setMute(!this.isMuted);
    return this.isMuted;
  }

  public getMuted() {
    return this.isMuted;
  }

  private stopAllSounds() {
    this.activeNodes.forEach(node => {
        try { 
            if (node instanceof OscillatorNode || node instanceof AudioBufferSourceNode) {
                node.stop();
            }
            node.disconnect();
        } catch(e) {}
    });
    this.activeNodes = [];
  }

  // --- HELPERS ---

  private createNoiseBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds of noise
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private playNoiseBurst(t: number, duration: number, type: 'white' | 'pink' = 'white') {
     if (!this.ctx) return;
     const buffer = this.createNoiseBuffer();
     if (!buffer) return;

     const source = this.ctx.createBufferSource();
     source.buffer = buffer;
     const filter = this.ctx.createBiquadFilter();
     filter.type = type === 'white' ? 'highpass' : 'lowpass';
     filter.frequency.value = type === 'white' ? 1000 : 500;
     
     const gain = this.ctx.createGain();
     gain.gain.setValueAtTime(0.3, t);
     gain.gain.exponentialRampToValueAtTime(0.01, t + duration);

     source.connect(filter);
     filter.connect(gain);
     gain.connect(this.ctx.destination);
     
     source.start(t);
     source.stop(t + duration);
     this.activeNodes.push(source);
  }

  // --- GAME SOUNDS ---

  public playSelectSound() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2000, t);
    osc.frequency.exponentialRampToValueAtTime(100, t + 0.1); // Quick drop

    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.1);
  }

  public playSpinSound() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    this.stopSpinSound();

    const t = this.ctx.currentTime;
    this.spinGain = this.ctx.createGain();
    this.spinGain.gain.setValueAtTime(0, t);
    this.spinGain.gain.linearRampToValueAtTime(0.15, t + 0.5);

    // Layer 1: The "Whine"
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(50, t);
    osc1.frequency.linearRampToValueAtTime(800, t + 3);

    // Layer 2: The "Rumble"
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(30, t);
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, t);
    filter.frequency.linearRampToValueAtTime(2000, t + 3);
    filter.Q.value = 5;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(this.spinGain);
    this.spinGain.connect(this.ctx.destination);

    osc1.start(t);
    osc2.start(t);

    this.spinOscillators = [osc1, osc2];
  }

  public stopSpinSound() {
    if (this.spinGain) {
      const t = this.ctx?.currentTime || 0;
      this.spinGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      
      this.spinOscillators.forEach(osc => {
        try { osc.stop(t + 0.3); } catch (e) {}
      });
      this.spinOscillators = [];
      this.spinGain = null;
    }
  }

  // --- COMPLEX WIN SEQUENCES ---

  private playEpicWin(t: number) {
    if (!this.ctx) return;
    
    // 1. The Swell (Mystery build up) - 3 seconds
    const swellOsc = this.ctx.createOscillator();
    const swellGain = this.ctx.createGain();
    const swellFilter = this.ctx.createBiquadFilter();
    
    swellOsc.type = 'sawtooth';
    // Detuned sawtooths for "Reese Bass" feel
    swellOsc.frequency.setValueAtTime(55, t); // A1
    
    swellFilter.type = 'lowpass';
    swellFilter.frequency.setValueAtTime(100, t);
    swellFilter.frequency.exponentialRampToValueAtTime(3000, t + 2); // Open up filter
    
    swellGain.gain.setValueAtTime(0, t);
    swellGain.gain.linearRampToValueAtTime(0.3, t + 1.5);
    swellGain.gain.exponentialRampToValueAtTime(0.01, t + 3);

    swellOsc.connect(swellFilter);
    swellFilter.connect(swellGain);
    swellGain.connect(this.ctx.destination);
    
    swellOsc.start(t);
    swellOsc.stop(t + 3);
    this.activeNodes.push(swellOsc);

    // 2. The Impact (Heavy bass drop) at t+0.5
    const kickOsc = this.ctx.createOscillator();
    const kickGain = this.ctx.createGain();
    kickOsc.frequency.setValueAtTime(150, t + 0.5);
    kickOsc.frequency.exponentialRampToValueAtTime(0.01, t + 1.0);
    kickGain.gain.setValueAtTime(0.5, t + 0.5);
    kickGain.gain.exponentialRampToValueAtTime(0.01, t + 1.0);
    
    kickOsc.connect(kickGain);
    kickGain.connect(this.ctx.destination);
    kickOsc.start(t + 0.5);
    kickOsc.stop(t + 1.0);
    this.activeNodes.push(kickOsc);

    // 3. Cyber Melodic Arp (A Minor)
    const notes = [440, 523.25, 659.25, 880, 659.25, 523.25]; // A, C, E, A...
    notes.forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const start = t + 0.5 + (i * 0.15); // Staggered
        
        osc.type = 'triangle';
        osc.frequency.value = freq;
        
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.15, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, start + 0.8); // Long decay (reverb-ish)

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.start(start);
        osc.stop(start + 1);
        this.activeNodes.push(osc);
    });

    // 4. Finishing "Breath" noise
    this.playNoiseBurst(t + 2, 1.5, 'pink');
  }

  private playLegendaryWin(t: number) {
     if (!this.ctx) return;

     // 1. The "Power Up" Laser (0s - 1s)
     const laserOsc = this.ctx.createOscillator();
     const laserGain = this.ctx.createGain();
     laserOsc.type = 'square';
     laserOsc.frequency.setValueAtTime(100, t);
     laserOsc.frequency.exponentialRampToValueAtTime(2000, t + 0.8);
     
     // Add LFO for "dirdirdir" effect
     const lfo = this.ctx.createOscillator();
     lfo.frequency.value = 30; // 30Hz flutter
     const lfoGain = this.ctx.createGain();
     lfoGain.gain.value = 500;
     lfo.connect(lfoGain);
     lfoGain.connect(laserOsc.frequency);
     
     laserGain.gain.setValueAtTime(0.1, t);
     laserGain.gain.linearRampToValueAtTime(0.3, t + 0.8);
     laserGain.gain.setValueAtTime(0, t + 0.9);

     laserOsc.connect(laserGain);
     laserGain.connect(this.ctx.destination);
     laserOsc.start(t);
     lfo.start(t);
     laserOsc.stop(t + 0.9);
     lfo.stop(t + 0.9);
     this.activeNodes.push(laserOsc, lfo);

     // 2. The DROP (Massive explosion at 0.9s)
     setTimeout(() => this.playNoiseBurst(t, 2.0, 'white'), 900);
     
     const bassOsc = this.ctx.createOscillator();
     const bassGain = this.ctx.createGain();
     bassOsc.frequency.setValueAtTime(80, t + 0.9);
     bassOsc.frequency.linearRampToValueAtTime(30, t + 4); // Long slow drop
     bassOsc.type = 'sawtooth';
     
     bassGain.gain.setValueAtTime(0.6, t + 0.9);
     bassGain.gain.exponentialRampToValueAtTime(0.01, t + 4);
     
     // Lowpass filter for the bass
     const bassFilter = this.ctx.createBiquadFilter();
     bassFilter.type = 'lowpass';
     bassFilter.frequency.value = 150;

     bassOsc.connect(bassFilter);
     bassFilter.connect(bassGain);
     bassGain.connect(this.ctx.destination);
     bassOsc.start(t + 0.9);
     bassOsc.stop(t + 4.5);
     this.activeNodes.push(bassOsc);

     // 3. The "Jackpot" Fanfare (Gold Chords)
     // C Major 7th arpeggio, very fast, high pitch
     const chord = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51, 1567.98, 2093.00];
     
     chord.forEach((freq, i) => {
         // Play rapid sequence twice
         [0, 1].forEach(round => {
             const osc = this.ctx!.createOscillator();
             const gain = this.ctx!.createGain();
             // Start after the drop, speed up
             const startTime = t + 1.2 + (i * 0.08) + (round * 0.6); 
             
             osc.type = 'sawtooth'; // Sharp sound
             osc.frequency.value = freq;
             
             gain.gain.setValueAtTime(0, startTime);
             gain.gain.linearRampToValueAtTime(0.1, startTime + 0.02);
             gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);

             osc.connect(gain);
             gain.connect(this.ctx!.destination);
             osc.start(startTime);
             osc.stop(startTime + 0.4);
             this.activeNodes.push(osc);
         });
     });

     // 4. Shimmering Highs (Magical dust)
     const shimmerOsc = this.ctx.createOscillator();
     const shimmerGain = this.ctx.createGain();
     shimmerOsc.type = 'sine';
     shimmerOsc.frequency.setValueAtTime(2000, t + 1);
     shimmerOsc.frequency.linearRampToValueAtTime(4000, t + 5); // Rising sparkle
     
     shimmerGain.gain.setValueAtTime(0, t + 1);
     shimmerGain.gain.linearRampToValueAtTime(0.05, t + 2);
     shimmerGain.gain.linearRampToValueAtTime(0, t + 5);
     
     shimmerOsc.connect(shimmerGain);
     shimmerGain.connect(this.ctx.destination);
     shimmerOsc.start(t + 1);
     shimmerOsc.stop(t + 5);
     this.activeNodes.push(shimmerOsc);
  }

  public playWinSound(rarity: Rarity) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    this.stopSpinSound();
    const t = this.ctx.currentTime;

    switch (rarity) {
      case Rarity.COMMON:
        // Simple Tech Chime
        const oscC = this.ctx.createOscillator();
        const gainC = this.ctx.createGain();
        oscC.type = 'sine';
        oscC.frequency.setValueAtTime(440, t);
        oscC.frequency.setValueAtTime(554, t + 0.1);
        gainC.gain.setValueAtTime(0.1, t);
        gainC.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
        oscC.connect(gainC);
        gainC.connect(this.ctx.destination);
        oscC.start(t);
        oscC.stop(t + 0.5);
        break;
      
      case Rarity.RARE:
        // Digital Success
        [440, 554, 659, 880].forEach((f, i) => {
            const osc = this.ctx!.createOscillator();
            const gain = this.ctx!.createGain();
            osc.type = 'triangle';
            osc.frequency.value = f;
            gain.gain.setValueAtTime(0.1, t + i*0.08);
            gain.gain.exponentialRampToValueAtTime(0.01, t + i*0.08 + 0.3);
            osc.connect(gain);
            gain.connect(this.ctx!.destination);
            osc.start(t + i*0.08);
            osc.stop(t + i*0.08 + 0.3);
        });
        break;

      case Rarity.EPIC:
        this.playEpicWin(t);
        break;

      case Rarity.LEGENDARY:
        this.playLegendaryWin(t);
        break;
    }
  }
}

export const audioService = new AudioService();
