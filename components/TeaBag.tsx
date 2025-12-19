import React from 'react';
import { TeaItem, Rarity } from '../types';
import { COLORS } from '../constants';

interface TeaBagProps {
  item: TeaItem;
}

const TeaBag: React.FC<TeaBagProps> = ({ item }) => {
  const neonColor = COLORS[item.rarity];

  // Determine tea leaf color tint based on name
  const getTeaTint = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('зелёный') || n.includes('green') || n.includes('мята') || n.includes('mint')) return 'hue-rotate-90 brightness-110'; // Green
    if (n.includes('ягодный') || n.includes('berry') || n.includes('каркаде') || n.includes('hibiscus')) return 'hue-rotate-[300deg] brightness-75'; // Red/Pink
    if (n.includes('улун') || n.includes('oolong') || n.includes('пуэр')) return 'grayscale brightness-50 sepia'; // Dark Brown
    if (n.includes('ромашка') || n.includes('honey') || n.includes('лимон')) return 'hue-rotate-30 sepia brightness-110'; // Yellow/Gold
    if (n.includes('лаванда')) return 'hue-rotate-[240deg] brightness-90'; // Purple
    return 'grayscale brightness-[0.4] sepia'; // Default Black Tea
  };

  const tintClass = getTeaTint(item.name);

  return (
    <div className="relative w-64 h-80 mx-auto animate-float">
      {/* 1. BAG SHAPE & MATERIAL */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-[2px] rounded-lg border border-white/20 shadow-2xl overflow-hidden z-0 transform rotate-1">
        
        {/* Plastic Specular Highlights */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-50 pointer-events-none z-20"></div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 blur-xl rounded-full"></div>

        {/* Zip Lock Mechanism */}
        <div className="absolute top-4 left-0 w-full h-3 border-t border-b border-white/20 bg-white/5 backdrop-blur-md z-20 shadow-sm"></div>
        <div className="absolute top-4 right-2 text-[8px] font-mono text-white/50 z-20 flex items-center gap-1">
          <i className="fas fa-caret-left"></i> zip lock
        </div>

        {/* 2. TEA LEAVES TEXTURE (Procedural) */}
        <div className={`absolute inset-x-2 bottom-2 top-10 rounded-b-md overflow-hidden opacity-90 ${tintClass}`}>
            {/* Base Dark Leaves */}
            <div className="absolute inset-0 bg-[#1a1a1a]"></div>
            
            {/* Leaf Patterns using CSS Gradients */}
            <div 
              className="absolute inset-0 opacity-80"
              style={{
                backgroundImage: `
                  radial-gradient(ellipse at center, rgba(255,255,255,0.15) 0%, transparent 70%),
                  repeating-radial-gradient(circle at 50% 50%, #2a2a2a 0, #000 5px, transparent 10px)
                `,
                backgroundSize: '150% 150%, 20px 20px'
              }}
            ></div>
            
            {/* Random Scattered "Petals" or large leaves */}
            <div 
                className="absolute inset-0 mix-blend-overlay opacity-60"
                style={{
                    backgroundImage: `radial-gradient(circle at 30% 70%, #fff 0%, transparent 10%)`,
                    backgroundSize: '60px 60px'
                }}
            ></div>
        </div>

        {/* 3. LABEL */}
        <div 
            className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[85%] h-32 bg-black z-30 flex flex-col p-4 rounded-sm"
            style={{
                border: `2px solid ${neonColor}`,
                boxShadow: `0 0 15px ${neonColor}, inset 0 0 10px ${neonColor}40`
            }}
        >
            {/* Label Logo */}
            <div className="flex-1 relative">
                 <h2 
                    className="font-display text-4xl italic leading-none tracking-tighter"
                    style={{ 
                        color: 'transparent', 
                        WebkitTextStroke: `1px ${neonColor}`,
                        textShadow: `0 0 5px ${neonColor}` 
                    }}
                 >
                    FIX
                 </h2>
                 <div className="absolute top-1 right-0 text-[6px] text-white border rounded-full px-0.5 border-white/30">R</div>
            </div>

            {/* Label Slogans */}
            <div className="relative z-10">
                <p 
                    className="text-[10px] font-display uppercase tracking-wider mb-0.5 text-white"
                    style={{ textShadow: `0 0 5px ${neonColor}` }}
                >
                    ПОЛУЧИ СВОЮ ДОЗУ
                </p>
                <p className="text-[7px] font-mono text-gray-400 lowercase">
                    natural stimulant
                </p>
            </div>

            {/* Bottom Row: Icon & Weight */}
            <div className="absolute bottom-2 right-2 flex items-center gap-3">
                 <div className="w-5 h-5 rounded-full border border-white flex items-center justify-center">
                    <i className="fas fa-bolt text-[10px] text-white"></i>
                 </div>
                 <span className="text-[10px] font-mono font-bold text-white">8x2gr</span>
            </div>
            
            {/* Dynamic Item Name on Label */}
            <div className="absolute top-2 right-2 text-right">
                <div className="text-[8px] font-bold text-white uppercase opacity-80 max-w-[80px] leading-tight">
                    {item.name}
                </div>
            </div>
            
            {/* Glow overlay on label */}
            <div 
                className="absolute -inset-1 opacity-20 blur-md rounded-lg pointer-events-none"
                style={{ background: neonColor }}
            ></div>
        </div>

        {/* Reflections on top of bag */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10 pointer-events-none z-40"></div>
        <div className="absolute bottom-0 right-0 w-full h-1/3 bg-gradient-to-t from-purple-500/10 to-transparent mix-blend-screen pointer-events-none z-40"></div>
      
      </div>
    </div>
  );
};

export default TeaBag;