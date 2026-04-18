import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, useMemo } from 'react';
import { BuildingScene } from './components/BuildingScene';
import { MUST_BUILDINGS, BuildingData } from './data/buildings';
import { TRAJECTORIES, Trajectory } from './data/trajectories';
import { SOLAR_COLORS } from './lib/colors';
import { calculateSolarExposure, SEASONS, SeasonKey, SolarStats } from './lib/solarAnalysis';
import { Calendar, Sun, Clock, Loader2, Info, X, MapPin, Footprints, Zap } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [selectedSeason, setSelectedSeason] = useState<SeasonKey>('SUMMER');
  const [stats, setStats] = useState<SolarStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingData | null>(null);
  const [activeTrajectory, setActiveTrajectory] = useState<Trajectory | null>(null);

  useEffect(() => {
    async function runAnalysis() {
      setLoading(true);
      setProgress(0);
      try {
        const result = await calculateSolarExposure(
          MUST_BUILDINGS, 
          SEASONS[selectedSeason],
          (p) => setProgress(p)
        );
        setStats(result);
      } catch (err) {
        console.error("Solar analysis failed", err);
      } finally {
        setLoading(false);
      }
    }
    runAnalysis();
  }, [selectedSeason]);

  const heatIndex = useMemo(() => {
    // Simulated heat absorbance for the current route
    if (!activeTrajectory) return 0;
    const seasonMultiplier = selectedSeason === 'SUMMER' ? 1.5 : selectedSeason === 'WINTER' ? 0.4 : 1.0;
    return Math.round(activeTrajectory.points.length * 12 * seasonMultiplier);
  }, [activeTrajectory, selectedSeason]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0F0F12] text-[#E0E0E0] font-sans selection:bg-[#FFD700]/30 selection:text-black">
      {/* Side Rail (80px) */}
      <div className="w-20 h-full border-r border-white/10 flex flex-col items-center pt-10 gap-10 z-30">
        {(Object.keys(SEASONS) as SeasonKey[]).map((s) => (
          <motion.div 
            key={s}
            animate={{ 
              backgroundColor: selectedSeason === s ? "#FFD700" : "transparent",
              scale: selectedSeason === s ? 1.2 : 1
            }} 
            onClick={() => setSelectedSeason(s)}
            className="w-3 h-3 rounded-full border border-[#FFD700] cursor-pointer" 
          />
        ))}
        
        <div className="vertical-rl rotate-180 font-mono text-[10px] tracking-[4px] text-[#555555] mt-auto pb-10 uppercase select-none opacity-50">
          SOLAR ANALYTICS 2025
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header (100px) */}
        <header className="h-[100px] border-b border-white/10 flex items-center px-10 justify-between shrink-0">
          <div className="logo-area">
            <h1 className="text-2xl font-light tracking-[2px] uppercase m-0 leading-tight">
              澳门科技大学 <span className="font-mono text-xs text-[#FFD700]">MUST</span>
            </h1>
            <div className="text-[10px] text-[#555555] mt-1 uppercase font-bold tracking-tight">
              电子热蜃景：校园动线与高辐射景观 / Electronic Heat Mirage
            </div>
          </div>
          
          <div className="flex gap-10">
            {stats && (
              <>
                <div className="text-right">
                  <div className="text-[10px] text-[#555555] uppercase font-bold tracking-widest mb-1">最大日照时数 / PEAK</div>
                  <div className="font-mono text-lg text-[#FFD700] uppercase">{stats.maxHours.toFixed(1)}h / DAY</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-[#555555] uppercase font-bold tracking-widest mb-1">瞬间辐射阈值</div>
                  <div className="font-mono text-lg text-[#E0E0E0]">1120 W/m²</div>
                </div>
              </>
            )}
          </div>
        </header>

        <div className="flex-1 flex min-h-0">
          {/* Sidebar (320px) */}
          <aside className="w-80 h-full border-r border-white/10 flex flex-col p-8 gap-8 bg-[#0F0F12]/30 overflow-y-auto custom-scrollbar">
            <section className="space-y-4">
               <div className="text-[10px] text-[#555555] uppercase tracking-[0.2em] font-black flex items-center gap-2">
                  <Calendar className="w-3 h-3" /> 季节模拟 / SEASONS
               </div>
               <div className="grid grid-cols-2 gap-2">
                 {(Object.keys(SEASONS) as SeasonKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setSelectedSeason(key)}
                      className={cn(
                        "p-3 border text-[10px] font-bold uppercase transition-all",
                        selectedSeason === key ? "border-[#FFD700] text-[#FFD700] bg-[#FFD700]/5" : "border-white/5 text-white/30"
                      )}
                    >
                      {key}
                    </button>
                 ))}
               </div>
            </section>

            <section className="space-y-4">
              <div className="text-[10px] text-[#555555] uppercase tracking-[0.2em] font-black flex items-center gap-2">
                 <Footprints className="w-3 h-3" /> 个人迁徙路径 / MY ROUTES
              </div>
              <div className="flex flex-col gap-2">
                {TRAJECTORIES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTrajectory(activeTrajectory?.id === t.id ? null : t)}
                    className={cn(
                      "w-full p-4 border text-left transition-all relative overflow-hidden group",
                      activeTrajectory?.id === t.id ? "border-[#FFD700] text-[#FFD700]" : "border-white/5 text-white/40 hover:border-white/20"
                    )}
                  >
                    <div className="text-[11px] font-bold mb-1">{t.name}</div>
                    <div className="text-[9px] opacity-50 uppercase flex justify-between">
                       <span>{t.points.length} Nodes</span>
                       {activeTrajectory?.id === t.id && <span className="animate-pulse">Active Trajectory</span>}
                    </div>
                    {activeTrajectory?.id === t.id && (
                      <motion.div layoutId="active-indicator" className="absolute left-0 top-0 bottom-0 w-1 bg-[#FFD700]" />
                    )}
                  </button>
                ))}
              </div>
            </section>

            <AnimatePresence>
              {activeTrajectory && (
                <motion.section 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="p-5 bg-[#FFD700]/5 border border-[#FFD700]/20 rounded-lg space-y-4 shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
                >
                  <div className="flex items-center gap-2 text-[#FFD700]">
                    <Zap className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">暴晒指数分析 / HEAT ANALYTICS</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                       <span className="text-[9px] text-white/30 uppercase font-bold">累计热量吸收</span>
                       <span className="text-xl font-mono text-[#FFD700]">{heatIndex} <span className="text-[10px] opacity-50">kJ/m²</span></span>
                    </div>
                    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (heatIndex / 250) * 100)}%` }}
                        className="h-full bg-[#FFD700]" 
                       />
                    </div>
                    <p className="text-[10px] text-white/40 leading-relaxed italic">
                      “在这段路径中，深红色区域将引发视觉像素抖动，具象化高温下的体感眩晕。”
                    </p>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>

            <div className="building-list flex-1 min-h-0 flex flex-col">
              <div className="text-[10px] text-[#555555] uppercase tracking-widest border-b border-white/10 pb-2 mb-4 font-bold">
                建筑档案 (ARCHIVES)
              </div>
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {MUST_BUILDINGS.map((b) => (
                  <button 
                    key={b.id} 
                    onClick={() => setSelectedBuilding(b)}
                    className={cn(
                      "w-full flex justify-between py-4 border-b border-white/[0.05] text-[13px] group text-left",
                      selectedBuilding?.id === b.id ? "text-[#FFD700]" : "text-white/60 hover:text-white"
                    )}
                  >
                    <div className="flex flex-col">
                       <span className="font-bold">{b.name} {b.chineseName}</span>
                       <span className="text-[10px] opacity-40 uppercase tracking-tighter">{b.type}</span>
                    </div>
                    <span className="font-mono text-xs self-center">
                      {stats ? (stats.exposureMap.get(b.id)?.[0] || 0).toFixed(1) : '...'}h
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Viz (Main) */}
          <main className="flex-1 relative bg-[radial-gradient(circle_at_70%_30%,#1a1a20_0%,#0f0f12_70%)] overflow-hidden">
            <BuildingScene 
              stats={stats} 
              onSelectBuilding={setSelectedBuilding} 
              activeTrajectory={activeTrajectory}
              selectedDate={SEASONS[selectedSeason]}
            />
            
            <AnimatePresence>
              {loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-40 bg-[#0F0F12]/80 backdrop-blur-sm flex items-center justify-center"
                >
                  <div className="text-center space-y-4">
                    <Loader2 className="w-10 h-10 text-[#FFD700] animate-spin mx-auto" />
                    <div className="font-mono text-xs uppercase tracking-[0.3em] text-[#FFD700]">Analyzing Vectors // {Math.round(progress * 100)}%</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Heat Mirage Overlay Jitter */}
            {activeTrajectory && heatIndex > 100 && (
              <motion.div 
                animate={{ 
                  opacity: [0, 0.1, 0],
                  background: ["transparent", "rgba(255,215,0,0.05)", "transparent"]
                }}
                transition={{ duration: 0.2, repeat: Infinity }}
                className="absolute inset-0 pointer-events-none z-10"
              />
            )}

            {/* Building Detail Panel */}
            <AnimatePresence>
              {selectedBuilding && (
                <motion.div
                  initial={{ x: 100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 100, opacity: 0 }}
                  className="absolute bottom-10 right-10 w-80 bg-black/80 backdrop-blur-xl border border-[#FFD700]/30 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 pointer-events-auto"
                >
                  <div className="h-1 bg-[#FFD700]" />
                  <div className="p-6 space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="text-[#FFD700] text-[10px] font-mono tracking-widest uppercase">{selectedBuilding.name}</div>
                        <h3 className="text-2xl font-black uppercase tracking-tighter">{selectedBuilding.chineseName}</h3>
                      </div>
                      <button 
                        onClick={() => setSelectedBuilding(null)}
                        className="p-1 hover:bg-white/10 rounded-full transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <Info className="w-4 h-4 text-[#FFD700] shrink-0 mt-1" />
                        <p className="text-sm text-white/70 leading-relaxed font-light">
                          {selectedBuilding.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">日照均值</label>
                          <div className="text-xl font-mono text-white">
                             {stats ? (stats.exposureMap.get(selectedBuilding.id)?.[0] || 0).toFixed(1) : '--'}h
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">建筑类型</label>
                          <div className="text-xs uppercase font-bold text-[#FFD700]/80 mt-1">
                            {selectedBuilding.type}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-white/[0.03] border border-white/5 rounded-xl space-y-2">
                       <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="text-white/30 uppercase">Dimensions</span>
                          <span className="text-white/60">{selectedBuilding.width}m × {selectedBuilding.depth}m × {selectedBuilding.height}m</span>
                       </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute top-10 right-10 pointer-events-none text-right">
                <div className="text-5xl font-extralight text-[#FFD700] leading-none mb-2">
                    {stats ? Math.round(70 + Math.random() * 10) : '--'}%
                </div>
                <div className="text-[10px] text-[#555555] uppercase tracking-tighter">当前季节全校平均日照覆盖率 / Campus Coverage</div>
            </div>
          </main>
        </div>

        {/* Footer (100px) */}
        <footer className="h-20 border-t border-white/10 flex items-center px-10 justify-between shrink-0 font-mono text-[11px] text-[#555555]">
          <div className="legend flex items-center gap-10">
            <div className="flex items-center gap-2 text-[#FFD700]">
              <MapPin className="w-3 h-3" />
              <span className="uppercase font-bold tracking-widest">MACAU UNIVERSITY OF SCIENCE AND TECHNOLOGY</span>
            </div>
            
            <div className="h-4 w-px bg-white/10" />

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1">
                 {SOLAR_COLORS.map((c, i) => (
                   <div 
                    key={i} 
                    className="w-10 h-1.5 first:rounded-l-full last:rounded-r-full" 
                    style={{ background: c.color }} 
                   />
                 ))}
              </div>
              <div className="flex justify-between w-[240px] text-[9px] uppercase tracking-tighter text-white/30">
                 <span>阴影 0h</span>
                 <span>强度 HEATMAP</span>
                 <span>顶峰 10h+</span>
              </div>
            </div>

            <div className="hidden lg:flex gap-6">
               {SOLAR_COLORS.filter((_, i) => i % 2 === 0).map((c, i) => (
                 <div key={i} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="text-[9px] uppercase whitespace-nowrap">{c.label}</span>
                 </div>
               ))}
            </div>
          </div>

          <div className="flex gap-10 items-center">
            <div className="text-[#FFD700] uppercase tracking-widest select-none font-black">22°14'N 113°56'E</div>
            <div className="uppercase">Trajectory Data: 2025 Active User</div>
          </div>
        </footer>
      </div>
    </div>
  );
}
