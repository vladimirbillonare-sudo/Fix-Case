
import React, { useState, useEffect } from 'react';
import { CASES, INITIAL_BALANCE, COLORS, PITY_LIMITS } from './constants';
import { GameView, Statistics, InventoryItem, Withdrawal, Rarity, Case, PityState, SpinResult, DemoStats } from './types';
import Inventory from './components/Inventory';
import Wheel from './components/Wheel';
import CyberExplosion from './components/CyberExplosion';
import TeaBag from './components/TeaBag';
import { audioService } from './services/audio';

// LocalStorage Keys
const STORE_BALANCE = 'fix_tea_balance';
const STORE_INVENTORY = 'fix_tea_current_items'; 
const STORE_WITHDRAWALS = 'fix_tea_withdrawals'; 
const STORE_STATS = 'fix_tea_stats';
const STORE_PITY = 'fix_tea_pity';

const App: React.FC = () => {
  // State
  const [balance, setBalance] = useState<number>(INITIAL_BALANCE);
  
  // Current items in the "Bag" (waiting to be withdrawn)
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  
  // History of withdrawn items
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);

  const [stats, setStats] = useState<Statistics>({
    totalSpent: 0,
    totalWon: 0,
    itemsOpened: 0,
    rarityCounts: {
      [Rarity.COMMON]: 0,
      [Rarity.RARE]: 0,
      [Rarity.EPIC]: 0,
      [Rarity.LEGENDARY]: 0,
    }
  });
  const [pityState, setPityState] = useState<PityState>({
    sinceEpic: 0,
    sinceLegendary: 0
  });
  
  // UI State
  const [view, setView] = useState<GameView>('HOME');
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [wonResult, setWonResult] = useState<SpinResult | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isLegendaryFlash, setIsLegendaryFlash] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  
  // Settings & Modes
  const [isMuted, setIsMuted] = useState(audioService.getMuted());
  const [isDemo, setIsDemo] = useState(false);
  const [demoStats, setDemoStats] = useState<DemoStats>({ sessionOpened: 0, sessionProfit: 0 });

  // Initialize
  useEffect(() => {
    const savedBalance = localStorage.getItem(STORE_BALANCE);
    const savedInventory = localStorage.getItem(STORE_INVENTORY);
    const savedWithdrawals = localStorage.getItem(STORE_WITHDRAWALS);
    const savedStats = localStorage.getItem(STORE_STATS);
    const savedPity = localStorage.getItem(STORE_PITY);

    if (savedBalance) setBalance(Number(savedBalance));
    if (savedInventory) setInventoryItems(JSON.parse(savedInventory));
    if (savedWithdrawals) setWithdrawals(JSON.parse(savedWithdrawals));
    if (savedStats) setStats(JSON.parse(savedStats));
    if (savedPity) setPityState(JSON.parse(savedPity));
  }, []);

  // Persistence (Only in normal mode)
  useEffect(() => {
    if (!isDemo) {
      localStorage.setItem(STORE_BALANCE, balance.toString());
      localStorage.setItem(STORE_INVENTORY, JSON.stringify(inventoryItems));
      localStorage.setItem(STORE_WITHDRAWALS, JSON.stringify(withdrawals));
      localStorage.setItem(STORE_STATS, JSON.stringify(stats));
      localStorage.setItem(STORE_PITY, JSON.stringify(pityState));
    }
  }, [balance, inventoryItems, withdrawals, stats, pityState, isDemo]);

  // Actions
  const toggleMute = () => {
    setIsMuted(audioService.toggleMute());
  };

  const toggleDemo = () => {
    if (isDemo) {
      // Exit demo
      setIsDemo(false);
      resetToHome();
      const savedBalance = localStorage.getItem(STORE_BALANCE);
      if (savedBalance) setBalance(Number(savedBalance));
    } else {
      // Enter demo
      setIsDemo(true);
      setDemoStats({ sessionOpened: 0, sessionProfit: 0 });
      resetToHome();
    }
  };

  const openDepositModal = () => {
    audioService.playSelectSound();
    setShowDepositModal(true);
  };

  const handleDeposit = () => {
    setBalance(prev => prev + 1000);
    audioService.playWinSound(Rarity.COMMON); // Simple sound for deposit
    setShowDepositModal(false);
  };

  // Select case, but DO NOT pay yet. Pay on spin.
  const openCase = (caseType: Case) => {
    audioService.playSelectSound(); 
    setSelectedCase(caseType);
    setView('WHEEL');
  };

  // Called by Wheel when user clicks "START"
  const handleSpinAttempt = (): boolean => {
    if (!selectedCase) return false;

    // Demo Mode Logic
    if (isDemo) {
        setDemoStats(prev => ({ ...prev, sessionProfit: prev.sessionProfit - selectedCase.price }));
        return true;
    }

    // Real Mode Logic
    if (balance < selectedCase.price) {
        openDepositModal();
        return false;
    }

    // Deduct Funds
    setBalance(prev => prev - selectedCase.price);
    setStats(prev => ({ ...prev, totalSpent: prev.totalSpent + selectedCase.price }));
    return true;
  };

  const handleWin = (result: SpinResult) => {
    setWonResult(result);
    setIsSpinning(false);
    audioService.playWinSound(result.item.rarity);

    if (result.item.rarity === Rarity.LEGENDARY) {
        setIsLegendaryFlash(true);
        setTimeout(() => setIsLegendaryFlash(false), 1000);
    }

    // Update Stats & Pity
    if (!isDemo) {
        // Pity Logic
        setPityState(prev => {
            if (result.item.rarity === Rarity.LEGENDARY) {
                return { sinceEpic: prev.sinceEpic + 1, sinceLegendary: 0 };
            } else if (result.item.rarity === Rarity.EPIC) {
                return { sinceEpic: 0, sinceLegendary: prev.sinceLegendary + 1 };
            } else {
                return { sinceEpic: prev.sinceEpic + 1, sinceLegendary: prev.sinceLegendary + 1 };
            }
        });

        // Stats
        setStats(prev => ({
            ...prev,
            totalWon: prev.totalWon + result.item.value,
            itemsOpened: prev.itemsOpened + 1,
            rarityCounts: {
                ...prev.rarityCounts,
                [result.item.rarity]: prev.rarityCounts[result.item.rarity] + 1
            }
        }));
    } else {
        // Demo stats
        setDemoStats(prev => ({
            sessionOpened: prev.sessionOpened + 1,
            sessionProfit: prev.sessionProfit + result.item.value
        }));
    }

    setView('RESULT');
  };

  const addToInventory = () => {
    if (!wonResult) return;
    audioService.playSelectSound();

    const newItem: InventoryItem = {
        ...wonResult.item,
        instanceId: Date.now().toString() + Math.random().toString().slice(2),
        wonAt: Date.now()
    };

    setInventoryItems(prev => [newItem, ...prev]);
    resetToHome();
  };

  const sellItem = () => {
    if (!wonResult) return;
    audioService.playSelectSound();
    
    const sellPrice = Math.floor(wonResult.item.value * 0.3);

    if (!isDemo) {
        setBalance(prev => prev + sellPrice);
    }
    
    // RETURN TO WHEEL
    setWonResult(null);
    setView('WHEEL');
  };

  const handleWithdraw = () => {
    if (inventoryItems.length === 0) return;
    audioService.playSelectSound();

    const totalValue = inventoryItems.reduce((sum, item) => sum + item.value, 0);
    const newWithdrawal: Withdrawal = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        items: [...inventoryItems],
        totalValue
    };

    setWithdrawals(prev => [newWithdrawal, ...prev]);
    setInventoryItems([]); // Clear inventory
  };

  const resetToHome = () => {
    audioService.playSelectSound();
    setWonResult(null);
    setSelectedCase(null);
    setView('HOME');
  };

  // Pity Bars
  const epicProgress = Math.min((pityState.sinceEpic / PITY_LIMITS.EPIC) * 100, 100);
  const legProgress = Math.min((pityState.sinceLegendary / PITY_LIMITS.LEGENDARY) * 100, 100);

  const getRarityName = (r: string) => {
    switch(r) {
        case Rarity.COMMON: return 'Обычный';
        case Rarity.RARE: return 'Редкий';
        case Rarity.EPIC: return 'Эпический';
        case Rarity.LEGENDARY: return 'Легендарный';
        default: return r;
    }
  };

  const sellPrice = wonResult ? Math.floor(wonResult.item.value * 0.3) : 0;

  return (
    <div className={`min-h-screen relative flex flex-col ${isLegendaryFlash ? 'animate-flash' : ''}`}>
      
      {/* DEPOSIT MODAL */}
      {showDepositModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-[#0f0f0f] border border-brand p-8 max-w-sm w-full relative shadow-[0_0_50px_rgba(0,240,255,0.2)]">
                <button 
                    onClick={() => setShowDepositModal(false)}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white"
                >
                    <i className="fas fa-times text-xl"></i>
                </button>
                
                <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto bg-brand/10 rounded-full flex items-center justify-center mb-4 border border-brand/50 text-brand">
                        <i className="fas fa-wallet text-2xl"></i>
                    </div>
                    <h3 className="text-2xl font-display text-white uppercase mb-2">Недостаточно средств</h3>
                    <p className="text-gray-400 text-sm font-mono">Ваш баланс слишком низок для этого действия.</p>
                </div>

                <div className="space-y-3">
                    <button 
                        onClick={handleDeposit}
                        className="w-full py-4 bg-brand text-black font-bold uppercase tracking-widest hover:bg-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]"
                    >
                        Пополнить +1000 ₽
                    </button>
                    <button 
                        onClick={() => setShowDepositModal(false)}
                        className="w-full py-3 border border-white/10 text-gray-400 font-bold uppercase tracking-widest hover:text-white hover:border-white/30 transition-all"
                    >
                        Отмена
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* HEADER / HUD */}
      <header className="sticky top-0 z-40 glass-panel border-b border-brand/20 px-6 py-3 mb-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-4">
             {/* Logo / Brand Block */}
             <div className="relative group cursor-pointer" onClick={resetToHome}>
                 <div className="absolute inset-0 bg-brand/20 blur-xl rounded-full group-hover:bg-brand/40 transition-all"></div>
                 <div className="w-12 h-12 border-2 border-brand bg-black relative flex items-center justify-center transform rotate-45 shadow-[0_0_15px_rgba(0,240,255,0.4)]">
                    <div className="transform -rotate-45 text-brand text-2xl drop-shadow-[0_0_5px_rgba(0,240,255,1)]">
                        <i className="fas fa-leaf"></i>
                    </div>
                 </div>
             </div>
             
             <div className="flex flex-col">
               <h1 className="text-3xl font-display italic tracking-widest text-white flex items-center gap-2 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
                 FIX
                 <span className="text-brand drop-shadow-[0_0_10px_rgba(0,240,255,0.8)]"><i className="fas fa-bolt text-xl"></i></span>
               </h1>
               <p className="text-[10px] text-brand font-bold tracking-[0.2em] uppercase glow-text">Получи свою дозу</p>
             </div>
          </div>

          <div className="flex items-center gap-6">
            {!isDemo && (
              <div className="hidden md:flex gap-6">
                 <div className="flex flex-col items-end">
                    <span className="text-[9px] text-brand/70 font-mono uppercase tracking-widest mb-1">Epic Charge</span>
                    <div className="w-20 h-1 bg-gray-900 border border-gray-800">
                       <div className="h-full bg-epic transition-all duration-500 shadow-[0_0_8px_#bd00ff]" style={{width: `${epicProgress}%`}}></div>
                    </div>
                 </div>
                 <div className="flex flex-col items-end">
                    <span className="text-[9px] text-brand/70 font-mono uppercase tracking-widest mb-1">Legend Charge</span>
                    <div className="w-20 h-1 bg-gray-900 border border-gray-800">
                       <div className="h-full bg-legendary transition-all duration-500 shadow-[0_0_8px_#ffcc00]" style={{width: `${legProgress}%`}}></div>
                    </div>
                 </div>
              </div>
            )}

            <div className="h-8 w-px bg-brand/20 hidden md:block"></div>

            <div className="flex items-center gap-4">
                <div className="text-right">
                    <p className="text-[9px] text-gray-400 font-mono uppercase tracking-widest mb-0.5">Баланс</p>
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-display text-white tracking-wide text-glow-blue">
                             {isDemo ? '∞' : balance.toLocaleString()}
                        </span>
                        <span className="text-xs font-bold text-brand">RUB</span>
                        {!isDemo && (
                            <button 
                                onClick={openDepositModal}
                                className="ml-2 w-6 h-6 border border-brand/50 text-brand flex items-center justify-center hover:bg-brand hover:text-black transition-all"
                                title="Пополнить"
                            >
                                <i className="fas fa-plus text-[10px]"></i>
                            </button>
                        )}
                    </div>
                </div>
                
                <div className="flex gap-2">
                   <button onClick={toggleMute} className="w-10 h-10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-brand hover:border-brand transition-colors bg-black/50">
                      <i className={`fas ${isMuted ? 'fa-volume-mute' : 'fa-volume-up'}`}></i>
                   </button>
                   <button onClick={toggleDemo} className={`px-4 h-10 text-xs font-bold uppercase tracking-wider border transition-all ${isDemo ? 'bg-red-500/10 border-red-500 text-red-500 hover:bg-red-500 hover:text-black' : 'border-white/20 text-gray-400 hover:text-white hover:border-white'}`}>
                      {isDemo ? 'ВЫХОД' : 'ДЕМО'}
                   </button>
                </div>
            </div>
          </div>
        </div>
      </header>
      
      <div className="flex-1 max-w-7xl mx-auto w-full p-4 md:px-6 flex flex-col lg:flex-row gap-6">
        
        {/* LEFT COLUMN: GAMEPLAY */}
        <main className="flex-1 flex flex-col">
          
          {/* Demo Stats Banner */}
          {isDemo && (
            <div className="bg-red-900/10 border border-red-500/50 p-4 mb-6 flex justify-between items-center">
              <div className="flex items-center gap-3">
                 <i className="fas fa-exclamation-triangle text-red-500"></i>
                 <div>
                    <p className="text-sm font-bold text-red-400 uppercase tracking-wide">Демо Режим Активен</p>
                 </div>
              </div>
              <div className="text-right font-mono text-xs text-red-300">
                  <span className="mr-4">ОТКРЫТО: {demoStats.sessionOpened}</span>
                  <span>ПРОФИТ: {demoStats.sessionProfit} ₽</span>
              </div>
            </div>
          )}

          {/* MAIN CONTAINER */}
          <div className={`flex-1 relative overflow-hidden flex flex-col min-h-[600px] transition-all duration-500 shadow-[0_0_50px_rgba(0,0,0,0.5)] ${view === 'RESULT' ? 'bg-black/40 border border-brand/50' : 'glass-panel'}`}>
             
             {view !== 'RESULT' && (
                 <>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full blur-[80px]"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-epic/5 rounded-full blur-[80px]"></div>
                    <div className="absolute top-10 left-0 w-full h-px bg-gradient-to-r from-transparent via-brand/20 to-transparent"></div>
                    <div className="absolute bottom-10 left-0 w-full h-px bg-gradient-to-r from-transparent via-brand/20 to-transparent"></div>
                 </>
             )}

             {/* VIEW: HOME */}
             {view === 'HOME' && (
               <div className="flex-1 p-8 flex flex-col justify-center animate-fadeIn relative z-10">
                  <div className="text-center mb-16">
                     <h2 className="text-4xl font-display text-white mb-2 uppercase tracking-wide">Выберите <span className="text-brand text-glow-blue">Кейс</span></h2>
                     <div className="h-1 w-24 bg-brand mx-auto mb-4 shadow-[0_0_10px_#00F0FF]"></div>
                     <p className="text-gray-400 font-mono text-xs tracking-widest uppercase">Система готова // Ожидание ввода</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {CASES.map((c, i) => (
                      <button
                        key={c.id}
                        onClick={() => openCase(c)}
                        className="fix-box-card group text-left h-full"
                      >
                         <div className="p-6 flex flex-col h-full relative z-10">
                             {/* Corner Accents */}
                             <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-brand/50 group-hover:border-brand transition-colors"></div>
                             <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-brand/50 group-hover:border-brand transition-colors"></div>
                             <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-brand/50 group-hover:border-brand transition-colors"></div>
                             <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-brand/50 group-hover:border-brand transition-colors"></div>

                             <div className="flex justify-between items-start mb-6">
                                <span className={`text-[10px] font-bold uppercase px-2 py-1 bg-black border ${c.type === 'STANDARD' ? 'border-green-500 text-green-500' : c.type === 'PREMIUM' ? 'border-yellow-500 text-yellow-500' : 'border-brand text-brand'}`}>
                                    L-{i + 1}
                                </span>
                                <i className="fas fa-microchip text-white/10 group-hover:text-white/30 transition-colors"></i>
                             </div>

                             {/* Box Illustration */}
                             <div className="flex-1 flex items-center justify-center mb-6">
                                <div className={`
                                    w-28 h-28 border-2 border-dashed flex items-center justify-center relative
                                    ${c.type === 'STANDARD' ? 'border-green-500/30 text-green-500' : c.type === 'PREMIUM' ? 'border-yellow-500/30 text-yellow-500' : 'border-purple-500/30 text-purple-500'}
                                    group-hover:scale-110 transition-transform duration-300
                                `}>
                                    <div className="absolute inset-0 bg-current opacity-10 blur-xl"></div>
                                    <i className="fas fa-box-open text-5xl drop-shadow-lg"></i>
                                    {c.type === 'LEGENDARY' && <i className="fas fa-bolt absolute -top-2 -right-2 text-brand animate-pulse"></i>}
                                </div>
                             </div>

                             <h3 className="text-xl font-display text-white mb-1 uppercase tracking-wider">{c.name}</h3>
                             <div className="text-2xl font-mono text-brand mb-6 flex items-baseline gap-1">
                                {c.price} <span className="text-xs">RUB</span>
                             </div>

                             <div className="w-full mt-auto">
                                <div className="flex justify-between text-[10px] font-mono text-gray-500 mb-1 uppercase">
                                   <span>Шанс Легенды</span>
                                   <span className="text-legendary">3%</span>
                                </div>
                                <div className="w-full h-1 bg-gray-900">
                                   <div className="h-full bg-legendary w-[3%] shadow-[0_0_5px_#ffcc00]"></div>
                                </div>
                             </div>
                             
                             <div className="mt-4 w-full py-3 bg-white/5 hover:bg-brand hover:text-black text-gray-300 font-bold uppercase text-xs tracking-widest text-center transition-all">
                                Открыть
                             </div>
                         </div>
                      </button>
                    ))}
                  </div>
               </div>
             )}

             {/* VIEW: WHEEL */}
             {view === 'WHEEL' && selectedCase && (
                <div className="flex-1 flex flex-col items-center justify-center p-8 animate-fadeIn relative z-10">
                   <button 
                      onClick={resetToHome}
                      className="absolute top-6 left-6 text-brand hover:text-white transition-colors flex items-center gap-2 text-xs uppercase tracking-widest font-bold"
                   >
                      <i className="fas fa-chevron-left"></i> Назад
                   </button>
                   
                   <div className="text-center mb-8">
                      <div className="inline-block px-4 py-1 border border-brand/50 text-xs text-brand font-display uppercase tracking-widest mb-2 shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                         Система активна
                      </div>
                      <h2 className="text-4xl font-display text-white">{selectedCase.name}</h2>
                   </div>

                   <div className="relative">
                      {/* Decorative Tech Rings */}
                      <div className="absolute inset-0 rounded-full border border-dashed border-brand/30 scale-150 animate-spin-slow"></div>
                      <div className="absolute inset-0 rounded-full border-2 border-brand/10 scale-[1.2]"></div>
                      <Wheel 
                        onComplete={handleWin}
                        isSpinning={isSpinning}
                        setIsSpinning={setIsSpinning}
                        onSpinAttempt={handleSpinAttempt}
                        pityState={pityState}
                        isDemo={isDemo}
                        caseType={selectedCase.type}
                      />
                   </div>
                </div>
             )}

             {/* VIEW: RESULT */}
             {view === 'RESULT' && wonResult && (
                <div className="flex-1 w-full h-full absolute inset-0 flex flex-col items-center justify-center p-8 animate-scaleIn">
                    {/* NEW CYBER EXPLOSION EFFECT - FILLING CONTAINER */}
                    <div className="absolute inset-0 z-0">
                         <CyberExplosion rarity={wonResult.item.rarity} />
                    </div>
                    
                    <div className="max-w-md w-full bg-black/80 backdrop-blur-xl border border-brand/30 p-1 relative overflow-hidden text-center shadow-[0_0_50px_rgba(0,240,255,0.2)] z-10">
                        {/* Inner Border */}
                        <div className="border border-white/10 p-8 relative">

                            {/* Glow effect based on rarity */}
                            <div 
                            className="absolute top-0 left-0 w-full h-1"
                            style={{ backgroundColor: COLORS[wonResult.item.rarity], boxShadow: `0 0 20px ${COLORS[wonResult.item.rarity]}` }}
                            ></div>

                            {wonResult.isPity && (
                            <div className="absolute top-4 right-4 bg-yellow-500/10 border border-yellow-500 text-yellow-500 text-[9px] font-bold px-2 py-1 uppercase tracking-widest animate-pulse">
                                Гарант System
                            </div>
                            )}

                            <p className="text-brand/50 text-[10px] font-mono uppercase tracking-[0.3em] mb-8">Предмет идентифицирован</p>
                            
                            {/* TEA BAG COMPONENT */}
                            <div className="relative mb-10 z-20">
                                <TeaBag item={wonResult.item} />
                            </div>

                            <h2 
                                className="text-3xl font-display uppercase mb-2"
                                style={{ color: COLORS[wonResult.item.rarity], textShadow: `0 0 15px ${COLORS[wonResult.item.rarity]}` }}
                            >
                                {wonResult.item.name}
                            </h2>
                            
                            <div className="flex items-center justify-center gap-4 mb-8">
                                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: COLORS[wonResult.item.rarity] }}>{getRarityName(wonResult.item.rarity)}</span>
                                <span className="text-gray-600">|</span>
                                <span className="text-xl font-mono font-bold text-white">{wonResult.item.value} ₽</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <button 
                                    onClick={addToInventory}
                                    className="py-4 bg-brand text-black hover:bg-white transition-colors font-bold text-xs uppercase tracking-widest shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                                >
                                    Забрать себе
                                </button>
                                <button 
                                    onClick={sellItem}
                                    className="border border-white/20 text-white hover:border-brand hover:text-brand transition-colors py-4 text-xs font-bold uppercase tracking-widest"
                                >
                                    <i className="fas fa-coins mr-2"></i> ПРОДАТЬ ЗА {sellPrice} ₽
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
             )}

          </div>
        </main>

        {/* RIGHT COLUMN: INVENTORY */}
        <aside className="w-full lg:w-96 flex-shrink-0">
          <Inventory 
            inventory={inventoryItems} 
            withdrawals={withdrawals}
            onWithdraw={handleWithdraw}
          />
        </aside>

      </div>
    </div>
  );
};

export default App;
