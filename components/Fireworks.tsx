import React, { useEffect, useState } from 'react';
import { Rarity } from '../types';
import { COLORS } from '../constants';

interface FireworksProps {
  rarity: Rarity;
}

const Fireworks: React.FC<FireworksProps> = ({ rarity }) => {
  const [particles, setParticles] = useState<Array<{
    id: number;
    left: string;
    bg: string;
    delay: string;
    rotation: number;
  }>>([]);

  useEffect(() => {
    const count = rarity === Rarity.LEGENDARY ? 100 : rarity === Rarity.EPIC ? 60 : 30;
    const newParticles = [];
    
    // Primary color based on rarity, but mix in some others
    const baseColor = COLORS[rarity];
    const palette = [baseColor, '#FFFFFF', '#FFD700'];

    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: i,
        left: `${Math.random() * 100}%`,
        bg: palette[Math.floor(Math.random() * palette.length)],
        delay: `${Math.random() * 0.5}s`,
        rotation: Math.random() * 360
      });
    }
    setParticles(newParticles);
  }, [rarity]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map(p => (
        <div
          key={p.id}
          className="confetti rounded-sm"
          style={{
            left: p.left,
            backgroundColor: p.bg,
            top: '-20px',
            animationDelay: p.delay,
            transform: `rotate(${p.rotation}deg)`
          }}
        />
      ))}
    </div>
  );
};

export default Fireworks;