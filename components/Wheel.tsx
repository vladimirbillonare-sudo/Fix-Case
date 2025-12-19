
import React, { useState, useRef, useEffect } from 'react';
import { Rarity, TeaItem, PityState, SpinResult } from '../types';
import { COLORS } from '../constants';
import { spinWheel } from '../services/gameLogic';
import { audioService } from '../services/audio';

interface WheelProps {
  onComplete: (result: SpinResult) => void;
  isSpinning: boolean;
  setIsSpinning: (state: boolean) => void;
  onSpinAttempt: () => boolean;
  pityState: PityState;
  isDemo: boolean;
  caseType: 'STANDARD' | 'PREMIUM' | 'LEGENDARY';
}

const Wheel: React.FC<WheelProps> = ({ onComplete, isSpinning, setIsSpinning, onSpinAttempt, pityState, isDemo, caseType }) => {
  const [rotation, setRotation] = useState(0);
  const [debugRng, setDebugRng] = useState<number | null>(null);
  const [debugResult, setDebugResult] = useState<string>('');
  const wheelRef = useRef<HTMLDivElement>(null);

  // Spark effects state
  const [sparks, setSparks] = useState<number[]>([]);

  useEffect(() => {
    let interval: any;
    if (isSpinning) {
        // Generate sparks randomly while spinning
        interval = setInterval(() => {
            setSparks(prev => [...prev, Date.now()].slice(-10)); // Keep last 10
        }, 100);
    } else {
        setSparks([]);
    }
    return () => clearInterval(interval);
  }, [isSpinning]);

  const handleSpin = () => {
    if (isSpinning) return;
    
    // Check if we can spin (balance check)
    if (!onSpinAttempt()) return;

    setIsSpinning(true);
    setDebugRng(null);
    setDebugResult('');
    
    // Start Audio
    audioService.playSpinSound();

    // PASS CASE TYPE TO LOGIC
    const result = spinWheel(pityState, caseType);
    
    if (isDemo) {
        setDebugRng(result.rngValue);
        setDebugResult(result.item.rarity);
    }

    let targetSegmentCenter = 0;
    const jitter = Math.floor(Math.random() * 60) - 30;

    switch (result.item.rarity) {
      case Rarity.COMMON: targetSegmentCenter = 45; break;
      case Rarity.RARE: targetSegmentCenter = 135; break;
      case Rarity.EPIC: targetSegmentCenter = 225; break;
      case Rarity.LEGENDARY: targetSegmentCenter = 315; break;
    }

    const spins = 5;
    const baseRotation = 360 * spins;
    const landingAngle = (360 - targetSegmentCenter) + jitter;
    const newRotation = rotation + baseRotation + landingAngle;

    setRotation(newRotation);

    setTimeout(() => {
      audioService.stopSpinSound();
      onComplete(result);
    }, 3000);
  };

  // Complex CSS Backgrounds for Segments - Darker Theme
  const commonBg = {
    background: `linear-gradient(135deg, #374151 0%, #111827 100%)`,
    boxShadow: 'inset 0 0 20px #000'
  };

  const rareBg = {
    background: `linear-gradient(135deg, #00F0FF 0%, #004d52 100%)`,
    boxShadow: 'inset 0 0 20px rgba(0, 240, 255, 0.5)'
  };

  const epicBg = {
    background: `linear-gradient(135deg, #bd00ff 0%, #4a0063 100%)`,
    boxShadow: 'inset 0 0 20px rgba(189, 0, 255, 0.5)'
  };

  const legendaryBg = {
    background: `conic-gradient(from 0deg at 50% 50%, #FFD700 0deg, #B8860B 360deg)`,
    boxShadow: 'inset 0 0 20px rgba(255, 215, 0, 0.5)'
  };

  return (
    <div className="relative w-80 h-80 md:w-96 md:h-96 mx-auto my-8">
      {/* Demo Mode Info */}
      {isDemo && isSpinning && debugRng !== null && (
        <div className="absolute -top-12 left-0 w-full text-center">
            <div className="bg-black/90 border border-brand text-brand font-mono text-xs px-2 py-1">
                RNG: {debugRng.toFixed(2)} → {debugResult}
            </div>
        </div>
      )}

      {/* Pointer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20 text-brand drop-shadow-[0_0_10px_#00F0FF]">
        <i className="fas fa-caret-down text-5xl"></i>
      </div>

      {/* The Wheel Container with Glow */}
      <div 
        ref={wheelRef}
        className={`
            w-full h-full rounded-full border-4 border-gray-800 
            overflow-hidden relative transition-all duration-[3000ms] ease-out
            shadow-[0_0_30px_rgba(0,0,0,0.8)]
            ${isSpinning ? 'scale-105 shadow-[0_0_50px_rgba(0,240,255,0.3)]' : ''}
        `}
        style={{ 
          transform: `rotate(${rotation}deg)`,
        }}
      >
        {/* Segments - Positioned as quadrants */}
        <div className="w-full h-full relative">
            
            {/* Top Right: COMMON (0-90deg) */}
            <div className="absolute top-0 right-0 w-1/2 h-1/2" style={commonBg}>
                <div className="absolute top-[30%] right-[30%] text-gray-400 font-bold rotate-45 text-sm z-10 font-mono tracking-wider">COMMON</div>
                <div className="absolute inset-0 border-l border-b border-black/20"></div>
            </div>

            {/* Bottom Right: RARE (90-180deg) */}
            <div className="absolute bottom-0 right-0 w-1/2 h-1/2" style={rareBg}>
                <div className="absolute bottom-[30%] right-[30%] text-black font-bold rotate-[135deg] text-sm z-10 font-mono tracking-wider text-shadow-white">RARE</div>
                <div className="absolute inset-0 border-l border-t border-white/20"></div>
            </div>

            {/* Bottom Left: EPIC (180-270deg) */}
            <div className="absolute bottom-0 left-0 w-1/2 h-1/2" style={epicBg}>
                <div className="absolute bottom-[30%] left-[30%] text-white font-bold rotate-[225deg] text-sm z-10 font-mono tracking-wider drop-shadow-md">EPIC</div>
                <div className="absolute inset-0 border-r border-t border-white/20"></div>
            </div>

            {/* Top Left: LEGENDARY (270-360deg) */}
            <div className="absolute top-0 left-0 w-1/2 h-1/2" style={legendaryBg}>
                <div className="absolute top-[30%] left-[30%] text-black font-bold rotate-[315deg] text-sm z-10 font-display uppercase tracking-widest">LEGEND</div>
                <div className="absolute inset-0 border-r border-b border-white/20 animate-pulse"></div>
            </div>

        </div>
      </div>

      {/* Sparks FX */}
      {isSpinning && sparks.map((id, i) => (
          <div 
            key={id}
            className="spark"
            style={{
                top: '50%',
                left: '50%',
                transform: `rotate(${Math.random() * 360}deg) translate(${150 + Math.random() * 40}px, 0)`,
                animationDelay: `${Math.random() * 0.2}s`
            }}
          />
      ))}

      {/* Center Button - Styled like FIX branding */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
        <button
          onClick={handleSpin}
          disabled={isSpinning}
          className={`
            w-24 h-24 rounded-full font-display text-sm tracking-widest shadow-[0_0_20px_#000] border-4
            transition-all duration-200 transform hover:scale-105 active:scale-95 z-20 flex items-center justify-center flex-col
            ${isSpinning 
              ? 'bg-yellow-500 border-yellow-300 text-black animate-pulse' 
              : 'bg-black border-brand text-brand hover:bg-brand hover:text-black hover:shadow-[0_0_30px_#00F0FF]'}
          `}
        >
          {isSpinning ? <i className="fas fa-bolt text-3xl"></i> : (
              <>
                <span className="text-2xl mb-1"><i className="fas fa-power-off"></i></span>
                <span>START</span>
              </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Wheel;
