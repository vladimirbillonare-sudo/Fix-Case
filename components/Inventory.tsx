
import React, { useState } from 'react';
import { COLORS } from '../constants';
import { InventoryItem, Withdrawal, Rarity } from '../types';
import TeaBag from './TeaBag';

interface InventoryProps {
  inventory: InventoryItem[];
  withdrawals: Withdrawal[];
  onWithdraw: () => void;
}

const Inventory: React.FC<InventoryProps> = ({ inventory, withdrawals, onWithdraw }) => {
  const [tab, setTab] = useState<'CURRENT' | 'HISTORY'>('CURRENT');

  const totalValue = inventory.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="glass-panel h-full p-0 flex flex-col border-l border-brand/20">
      
      {/* TABS */}
      <div className="flex border-b border-brand/10">
         <button 
            onClick={() => setTab('CURRENT')}
            className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-colors ${tab === 'CURRENT' ? 'bg-brand/10 text-brand border-b-2 border-brand' : 'text-gray-500 hover:text-white'}`}
         >
            Инвентарь ({inventory.length})
         </button>
         <button 
            onClick={() => setTab('HISTORY')}
            className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-colors ${tab === 'HISTORY' ? 'bg-brand/10 text-brand border-b-2 border-brand' : 'text-gray-500 hover:text-white'}`}
         >
            История
         </button>
      </div>

      {/* CONTENT: CURRENT INVENTORY */}
      {tab === 'CURRENT' && (
         <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                {inventory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-2 opacity-50">
                        <i className="fas fa-box-open text-4xl"></i>
                        <span className="text-xs uppercase font-mono">Пусто</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {inventory.map((item) => (
                            <div key={item.instanceId} className="relative bg-white/5 border border-white/10 rounded-sm p-2 flex flex-col items-center group overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 z-10 pointer-events-none"></div>
                                
                                {/* Scaled down TeaBag visual */}
                                <div className="transform scale-[0.4] origin-top h-32 w-full flex justify-center -mb-8">
                                    <TeaBag item={item} />
                                </div>
                                
                                <div className="relative z-20 text-center w-full">
                                    <div className="text-[9px] font-bold text-white uppercase truncate w-full mb-1">{item.name}</div>
                                    <div className="text-[10px] font-mono" style={{ color: COLORS[item.rarity] }}>
                                        {item.value} ₽
                                    </div>
                                </div>
                                
                                {/* Rarity Indicator */}
                                <div className="absolute top-0 right-0 p-1">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[item.rarity], boxShadow: `0 0 5px ${COLORS[item.rarity]}` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* CHECKOUT ACTION */}
            <div className="p-4 bg-black/40 border-t border-brand/20">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-xs text-gray-400 uppercase tracking-wider">Сумма товаров:</span>
                    <span className="text-xl font-mono font-bold text-white">{totalValue.toLocaleString()} ₽</span>
                </div>
                <button 
                    onClick={onWithdraw}
                    disabled={inventory.length === 0}
                    className={`
                        w-full py-3 font-display uppercase tracking-widest text-sm
                        transition-all duration-300
                        ${inventory.length > 0 
                            ? 'bg-brand text-black hover:bg-white hover:shadow-[0_0_20px_rgba(0,240,255,0.5)]' 
                            : 'bg-gray-800 text-gray-500 cursor-not-allowed'}
                    `}
                >
                    <i className="fas fa-check-circle mr-2"></i> ЗАБРАТЬ ВСЁ
                </button>
            </div>
         </>
      )}

      {/* CONTENT: HISTORY */}
      {tab === 'HISTORY' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin">
             {withdrawals.length === 0 ? (
                 <div className="text-center text-gray-600 text-xs italic py-8 font-mono">История пуста...</div>
             ) : (
                 withdrawals.map((w) => (
                     <div key={w.id} className="bg-white/5 border border-white/5 p-3 flex flex-col gap-2">
                         <div className="flex justify-between items-center border-b border-white/5 pb-2">
                             <span className="text-[9px] text-gray-500 font-mono">
                                 {new Date(w.timestamp).toLocaleDateString()} <span className="opacity-50 mx-1">|</span> {new Date(w.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                             </span>
                             <span className="text-xs font-bold text-green-400 font-mono">
                                 +{w.totalValue} ₽
                             </span>
                         </div>
                         <div className="flex flex-col gap-1.5 mt-1">
                             {w.items.map((item, idx) => (
                                 <div 
                                    key={idx} 
                                    className="flex items-center justify-between bg-black/40 p-1.5 rounded border border-white/5 hover:border-white/10 transition-colors"
                                 >
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <div 
                                            className="w-1.5 h-1.5 rounded-full flex-shrink-0" 
                                            style={{ backgroundColor: COLORS[item.rarity], boxShadow: `0 0 4px ${COLORS[item.rarity]}` }}
                                        ></div>
                                        <span className="text-[10px] text-gray-300 truncate font-mono uppercase tracking-wide">
                                            {item.name}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-mono text-gray-500 ml-2 whitespace-nowrap">
                                        {item.value} ₽
                                    </span>
                                 </div>
                             ))}
                         </div>
                     </div>
                 ))
             )}
          </div>
      )}

    </div>
  );
};

export default Inventory;
