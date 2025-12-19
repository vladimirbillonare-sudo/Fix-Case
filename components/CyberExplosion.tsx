import React from 'react';
import { Rarity } from '../types';
import { COLORS } from '../constants';

interface CyberExplosionProps {
  rarity: Rarity;
}

const CyberExplosion: React.FC<CyberExplosionProps> = ({ rarity }) => {
  const color = COLORS[rarity];
  const isHighTier = rarity === Rarity.EPIC || rarity === Rarity.LEGENDARY;

  // CSS for dynamic keyframes injected directly
  const styleSheet = `
    @keyframes gridMove {
      0% { transform: perspective(500px) rotateX(60deg) translateY(0) translateZ(0); }
      100% { transform: perspective(500px) rotateX(60deg) translateY(100px) translateZ(0); }
    }
    @keyframes beamExpand {
      0% { transform: scaleX(0); opacity: 0; }
      50% { transform: scaleX(1); opacity: 1; }
      100% { transform: scaleX(2); opacity: 0; }
    }
    @keyframes glitch {
      0% { clip-path: inset(50% 0 30% 0); transform: translate(-5px,0); }
      20% { clip-path: inset(10% 0 60% 0); transform: translate(5px,0); }
      40% { clip-path: inset(80% 0 5% 0); transform: translate(-5px,0); }
      60% { clip-path: inset(10% 0 40% 0); transform: translate(5px,0); }
      80% { clip-path: inset(40% 0 20% 0); transform: translate(-5px,0); }
      100% { clip-path: inset(50% 0 30% 0); transform: translate(0,0); }
    }
  `;

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden bg-black/90">
      <style>{styleSheet}</style>
      
      {/* 1. FLASH OVERLAY */}
      <div 
        className="absolute inset-0 bg-white z-10 animate-flash" 
        style={{ animationDuration: '0.3s', animationFillMode: 'forwards' }}
      ></div>

      {/* 2. AMBIENT GLOW BACKDROP - INCREASED OPACITY */}
      <div 
        className="absolute inset-0 opacity-80 z-0"
        style={{
            background: `radial-gradient(circle at center, ${color} 0%, rgba(0,0,0,0.95) 70%)`,
            filter: 'blur(30px)'
        }}
      ></div>

      {/* 3. CYBER GRID (FLOOR) - ALWAYS VISIBLE BUT STRONGER FOR HIGH TIER */}
      <div 
          className="absolute bottom-[-50%] left-[-50%] right-[-50%] h-[200%] z-0"
          style={{
              opacity: isHighTier ? 0.5 : 0.2,
              backgroundImage: `
                  linear-gradient(transparent 95%, ${color} 95%),
                  linear-gradient(90deg, transparent 95%, ${color} 95%)
              `,
              backgroundSize: '50px 50px',
              animation: 'gridMove 4s linear infinite',
              filter: `drop-shadow(0 0 5px ${color})`
          }}
      ></div>

      {/* 4. ENERGY BEAMS (Horizontal) */}
      <div className="absolute top-1/2 left-0 w-full h-1 bg-white z-10" style={{ boxShadow: `0 0 20px ${color}, 0 0 40px ${color}`, animation: 'beamExpand 0.5s ease-out forwards' }}></div>
      <div className="absolute top-1/2 left-0 w-full h-40 z-10" style={{ background: `linear-gradient(to bottom, transparent, ${color}, transparent)`, opacity: 0.4, animation: 'beamExpand 0.8s ease-out forwards' }}></div>

      {/* 5. PARTICLES / DATA RAIN */}
      {Array.from({ length: 60 }).map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 2;
        const speed = 0.5 + Math.random();
        
        return (
            <div 
                key={i}
                className="absolute top-0 w-0.5 h-20 bg-gradient-to-b from-transparent to-white z-1"
                style={{
                    left: `${left}%`,
                    opacity: 0.7,
                    backgroundColor: i % 3 === 0 ? '#fff' : color,
                    boxShadow: `0 0 8px ${color}`,
                    animation: `fall ${speed}s linear infinite`,
                    animationDelay: `${delay}s`
                }}
            />
        );
      })}

      {/* 6. GLITCH OVERLAY (For Legendary) */}
      {rarity === Rarity.LEGENDARY && (
        <div 
            className="absolute inset-0 bg-transparent z-20 opacity-30 mix-blend-overlay"
            style={{
                backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, ${color} 2px, ${color} 4px)`,
                backgroundSize: '100% 4px',
                animation: 'pulse 0.1s infinite'
            }}
        ></div>
      )}

    </div>
  );
};

export default CyberExplosion;