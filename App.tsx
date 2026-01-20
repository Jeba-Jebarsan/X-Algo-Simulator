
import React, { useState, useMemo } from 'react';
import { ACTIONS, WEIGHTS, BASE_SCORE, DECAY_CONSTANT } from './constants';
import { SimulationState, SimulationResult, Contribution } from './types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';

const App: React.FC = () => {
  const [state, setState] = useState<SimulationState>({
    probabilities: ACTIONS.reduce((acc, a) => ({ ...acc, [a.key]: 0.05 }), {}),
    postsToday: 1,
    nicheConsistency: 85,
  });

  const result = useMemo((): SimulationResult => {
    let posSum = 0;
    let negSum = 0;
    const contributions: Contribution[] = [];

    ACTIONS.forEach(a => {
      const prob = state.probabilities[a.key];
      const weight = WEIGHTS[a.key];
      const contrib = prob * weight;

      if (a.group === 'pos') posSum += contrib;
      else negSum += contrib;

      contributions.push({
        key: a.key,
        label: a.label,
        prob,
        weight,
        contribution: contrib
      });
    });

    const rawScore = BASE_SCORE + posSum + negSum;
    // Author Diversity Penalty: Subsequent posts get discounted
    const decayFactor = Math.max(0.15, Math.pow(DECAY_CONSTANT, state.postsToday - 1));
    const finalScore = rawScore * decayFactor;

    let distState: SimulationResult['distributionState'] = 'Neutral';
    if (finalScore > 20) distState = 'Virality Potential';
    else if (finalScore > 8) distState = 'Boosted';
    else if (finalScore < -2) distState = 'Suppressed';

    // OON Eligibility based on Niche consistency and lack of mute/block bombs
    const oonEligible = state.nicheConsistency > 70 && posSum > 6 && Math.abs(negSum) < 4;

    return {
      rawScore,
      finalScore,
      decayFactor,
      distributionState: distState,
      oonEligible,
      contributions: contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
    };
  }, [state]);

  const handleProbChange = (key: string, val: number) => {
    setState(prev => ({
      ...prev,
      probabilities: { ...prev.probabilities, [key]: val }
    }));
  };

  const applyWhatIf = (effect: Record<string, number>) => {
    setState(prev => {
      const newProbs = { ...prev.probabilities };
      Object.entries(effect).forEach(([k, v]) => {
        newProbs[k] = Math.max(0, Math.min(1, (newProbs[k] || 0) + v));
      });
      return { ...prev, probabilities: newProbs };
    });
  };

  const scenarios = [
    {
      label: "Viral Video",
      icon: "🎬",
      description: "Massive dwell and watch time boost reach.",
      effect: { watch_video: 0.7, dwell: 0.5, share_dm: 0.3, repost: 0.2 }
    },
    {
      label: "Profile Growth",
      icon: "👤",
      description: "High profile visits and follow rate.",
      effect: { profile_click: 0.6, follow: 0.4, quote: 0.2 }
    },
    {
      label: "Engagement Trap",
      icon: "🪤",
      description: "High replies but high 'Not Interested' risk.",
      effect: { reply: 0.8, not_interested: 0.2, mute: 0.05 }
    },
    {
      label: "Reach Decay",
      icon: "📉",
      description: "Low quality spamming of the feed.",
      effect: { like: -0.05, repost: -0.05, dwell: -0.1 }
    },
    {
      label: "Mute Bomb",
      icon: "💣",
      description: "Severe negative reaction from audience.",
      effect: { block: 0.2, mute: 0.4, report: 0.1 }
    }
  ];

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-7xl">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-bold text-slate-950 text-3xl shadow-xl shadow-white/5">𝕏</div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tighter bg-gradient-to-r from-slate-100 to-slate-500 bg-clip-text text-transparent italic">PHOENIX_SIMULATOR</h1>
            </div>
            <p className="text-slate-400 text-lg max-w-2xl font-light">
              Grok-based ranking engine modeling. Test how Phoenix predicts your virality.
            </p>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">Architecture</div>
            <div className="px-3 py-1 bg-sky-500/10 border border-sky-500/20 rounded-full text-xs font-bold text-sky-400">PHOENIX_v2.5.4_PRD</div>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

          {/* LEFT COLUMN: PREDICATED ACTIONS */}
          <div className="xl:col-span-4 space-y-6">
            <section className="bg-slate-900/40 backdrop-blur-xl rounded-3xl p-6 border border-slate-800 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold flex items-center gap-2 text-slate-100">
                  <svg className="w-5 h-5 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  Predicted Engagements
                </h2>
                <button
                  onClick={() => setState(p => ({ ...p, probabilities: ACTIONS.reduce((acc, a) => ({ ...acc, [a.key]: 0.0 }), {}) }))}
                  className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
                >Clear Data</button>
              </div>

              <div className="space-y-5">
                {ACTIONS.map(action => (
                  <div key={action.key} className="group">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-slate-400 group-hover:text-sky-400 transition-colors uppercase tracking-tight">{action.label}</label>
                      <span className="text-[10px] font-mono font-black px-2 py-0.5 bg-slate-950 rounded border border-slate-800 text-slate-200">
                        {(state.probabilities[action.key] * 100).toFixed(0)}%
                      </span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.01"
                      value={state.probabilities[action.key]}
                      onChange={(e) => handleProbChange(action.key, parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-slate-900/40 backdrop-blur-xl rounded-3xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-100">
                <svg className="w-5 h-5 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Author Diversity Penalty
              </h2>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-bold text-slate-300">Daily Post Count</label>
                    <span className="text-sm font-black text-sky-400">{state.postsToday}</span>
                  </div>
                  <input
                    type="range" min="1" max="15" step="1"
                    value={state.postsToday}
                    onChange={(e) => setState(p => ({ ...p, postsToday: parseInt(e.target.value) }))}
                    className="w-full"
                  />
                  <p className="text-[11px] text-slate-500 mt-2 leading-tight">Reach decays with each subsequent post (Diversity Penalty).</p>
                  <p className="text-[10px] text-slate-500 mt-2 italic">Reach score decays with each subsequent post today. Quality {'>'} Quantity.</p>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: ANALYTICS LAB */}
          <div className="xl:col-span-8 space-y-6">

            {/* LIVE PREVIEW */}
            <section className="bg-black rounded-3xl p-6 border border-slate-800 shadow-2xl overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 blur-[120px] rounded-full pointer-events-none" />

              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-800">
                  <img src="https://pbs.twimg.com/profile_images/1683325380441128960/yRsRRjGO_400x400.jpg" alt="X" className="w-full h-full object-cover" />
                </div>
                <h2 className="text-lg font-black text-slate-200 tracking-tight uppercase italic">Live Probability Preview</h2>
              </div>

              {/* TWEET CARD - Stacking Context */}
              <div className="relative z-20">
                <div className="max-w-xl mx-auto bg-black border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors cursor-default">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-800">
                        <img src="https://pbs.twimg.com/profile_images/2008546467615580160/57KcqsTA_400x400.jpg" alt="Elon" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    <div className="flex-1 w-full min-w-0">
                      {/* Header Row */}
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-1 text-[15px] overflow-hidden">
                          <span className="font-bold text-slate-100 hover:underline cursor-pointer whitespace-nowrap">Elon Musk</span>
                          <svg className="w-[18px] h-[18px] text-[#1d9bf0]" fill="currentColor" viewBox="0 0 24 24"><path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .495.083.965.238 1.4-1.272.65-2.147 2.02-2.147 3.6 0 1.457.755 2.739 1.89 3.457-.05.252-.077.513-.077.778 0 2.486 2.016 4.5 4.5 4.5.312 0 .614-.03.905-.09 1.36 1.258 3.172 2.025 5.158 2.025 1.785 0 3.425-.62 4.672-1.666.425.174.887.274 1.368.274 2.227 0 4.035-1.808 4.035-4.035 0-.422-.06-.83-.167-1.218 1.137-.88 1.867-2.266 1.867-3.826zM9.998 17.585l-3.23-3.23 1.415-1.415 1.815 1.815 5.56-5.56 1.415 1.415-6.975 6.975z"></path></svg>
                          <div className="w-[18px] h-[18px] border border-slate-600 rounded-[4px] flex items-center justify-center ml-0.5">
                            <span className="text-slate-300 font-bold text-[10px] leading-none">𝕏</span>
                          </div>
                          <span className="text-slate-500 ml-1 truncate">@elonmusk</span>
                          <span className="text-slate-500 mx-1">·</span>
                          <span className="text-slate-500 hover:underline whitespace-nowrap">2h</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-500">
                          <a href="https://x.com/elonmusk/status/2013509587635446026?s=20" target="_blank" rel="noopener noreferrer" className="hover:text-sky-500 cursor-pointer transition-colors block">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                            </svg>
                          </a>
                          <svg className="w-5 h-5 hover:text-sky-500 cursor-pointer transition-colors" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6,12c0,1.1-0.9,2-2,2s-2-0.9-2-2s0.9-2,2-2S6,10.9,6,12z M12,10c-1.1,0-2,0.9-2,2s0.9,2,2,2s2-0.9,2-2S12.9,10,12,10z M20,10c-1.1,0-2,0.9-2,2s0.9,2,2,2s2-0.9,2-2S20.9,10,20,10z" />
                          </svg>
                        </div>
                      </div>

                      <div className="mt-1 text-[15px] text-slate-100 whitespace-pre-wrap leading-normal">
                        Join <span className="text-[#1d9bf0]">@xAI</span> and build the best AI-based content recommendation engine (on the way to AGI)
                      </div>

                      {/* Content Card Insert */}
                      <div className="mt-3 rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/50">
                        <div className="p-4">
                          <h3 className="text-sm font-bold text-slate-200 mb-3">Predicted Affinity</h3>
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-xs text-slate-400 mb-1">
                                <span>Rust</span>
                                <span>62.9%</span>
                              </div>
                              <div className="w-full bg-slate-800 rounded-full h-2">
                                <div className="bg-[#dea584] h-2 rounded-full" style={{ width: '62.9%' }} />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between text-xs text-slate-400 mb-1">
                                <span>Python</span>
                                <span>37.1%</span>
                              </div>
                              <div className="w-full bg-slate-800 rounded-full h-2">
                                <div className="bg-[#3776ab] h-2 rounded-full" style={{ width: '37.1%' }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Metrics Row */}
                      <div className="flex justify-between mt-3 text-slate-500 text-[13px] max-w-full">

                        {/* Reply */}
                        <div className="flex items-center gap-2 group cursor-pointer hover:text-[#1d9bf0] transition-colors">
                          <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z"></path></svg>
                          <span className="text-xs">{(Math.max(0, result.finalScore * 1000 * state.probabilities['reply'])).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>

                        {/* Repost */}
                        <div className="flex items-center gap-2 group cursor-pointer hover:text-[#00ba7c] transition-colors">
                          <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3"></path></svg>
                          <span className="text-xs">{(Math.max(0, result.finalScore * 1000 * state.probabilities['repost'])).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>

                        {/* Like */}
                        <div className="flex items-center gap-2 group cursor-pointer hover:text-[#f91880] transition-colors">
                          <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"></path></svg>
                          <span className="text-xs">{(Math.max(0, result.finalScore * 1000 * state.probabilities['like'])).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>

                        {/* Views */}
                        <div className="flex items-center gap-2 group cursor-pointer hover:text-[#1d9bf0] transition-colors">
                          <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"></path></svg>
                          <span className="text-xs">{(Math.max(0, result.finalScore * 1000)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>

                        {/* Bookmark */}
                        <div className="flex items-center gap-2 group cursor-pointer hover:text-[#1d9bf0] transition-colors">
                          <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"></path></svg>
                          <span className="text-xs">{(Math.max(0, result.finalScore * 1000 * state.probabilities['share_dm'])).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>

                        {/* Share */}
                        <div className="flex items-center gap-2 group cursor-pointer hover:text-[#1d9bf0] transition-colors">
                          <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"></path></svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Logic Explainer Moved Below */}
                <div className="flex justify-end pr-4 py-2 opacity-60 group-hover:opacity-100 transition-opacity">
                  <div className="max-w-[300px] text-right">
                    <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">How It Works</div>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                      Adjusting inputs (left) changes the <span className="text-sky-500">Phoenix Score</span>.
                      <br />
                      This Score determines Reach (Views), which directly scales all metrics (Likes, Reposts) on this card.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* STRATEGY LAB */}
            <section className="bg-slate-900/60 border border-sky-500/10 rounded-3xl p-6 shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/5 blur-[100px] -mr-32 -mt-32 rounded-full" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center text-xl border border-slate-800 shadow-inner">🧪</div>
                  <div>
                    <h2 className="text-xl font-black text-white tracking-tighter uppercase italic">Strategy Laboratory</h2>
                    <p className="text-xs text-slate-500">Inject high-level strategy presets to see Phoenix response.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {scenarios.map((scenario) => (
                    <button
                      key={scenario.label}
                      onClick={() => applyWhatIf(scenario.effect)}
                      className="flex flex-col items-center p-4 bg-slate-950 hover:bg-sky-500/10 border border-slate-800 hover:border-sky-500/30 rounded-2xl transition-all group active:scale-95 shadow-lg"
                    >
                      <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">{scenario.icon}</span>
                      <span className="text-xs font-black text-slate-200 group-hover:text-sky-400 transition-colors uppercase tracking-tighter">{scenario.label}</span>
                      <span className="text-[9px] text-slate-500 text-center mt-1 font-medium leading-tight">{scenario.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* PERFORMANCE METRICS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-800 shadow-lg">
                <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Phoenix Score</div>
                <div className="text-4xl font-black text-white italic">{result.finalScore.toFixed(2)}</div>
                <div className="text-[10px] text-slate-500 mt-2 font-mono">Adjusted Reach Value</div>
              </div>
              <div className={`p-6 rounded-3xl border shadow-lg ${result.distributionState === 'Virality Potential' ? 'bg-sky-500/10 border-sky-500/30' :
                result.distributionState === 'Boosted' ? 'bg-emerald-500/10 border-emerald-500/30' :
                  result.distributionState === 'Suppressed' ? 'bg-rose-500/10 border-rose-500/30' : 'bg-slate-900/40 border-slate-800'
                }`}>
                <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Algo State</div>
                <div className={`text-xl font-black italic uppercase ${result.distributionState === 'Virality Potential' ? 'text-sky-400' :
                  result.distributionState === 'Boosted' ? 'text-emerald-400' :
                    result.distributionState === 'Suppressed' ? 'text-rose-400' : 'text-slate-300'
                  }`}>{result.distributionState}</div>
                <div className="flex gap-2 mt-2">
                  <div className={`w-2 h-2 rounded-full animate-pulse ${result.distributionState === 'Virality Potential' ? 'bg-sky-500 shadow-[0_0_8px_#0ea5e9]' :
                    result.distributionState === 'Boosted' ? 'bg-emerald-500' :
                      result.distributionState === 'Suppressed' ? 'bg-rose-500' : 'bg-slate-500'
                    }`} />
                </div>
              </div>
              <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-800 shadow-lg">
                <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">OON Eligibility</div>
                <div className={`text-xl font-black italic uppercase ${result.oonEligible ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {result.oonEligible ? 'Enabled' : 'Restricted'}
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Out-of-network distribution</p>
              </div>
              <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-800 shadow-lg">
                <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Diversity Penalty</div>
                <div className="text-xl font-black text-slate-100 italic">{(result.decayFactor * 100).toFixed(0)}% Reach</div>
                <div className="w-full bg-slate-800 h-1 rounded-full mt-3 overflow-hidden">
                  <div className="bg-sky-500 h-full transition-all duration-500" style={{ width: `${result.decayFactor * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-slate-900/40 rounded-3xl p-6 border border-slate-800 h-[400px] flex flex-col shadow-xl">
                <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-sky-500 rounded-full" />
                  Contribution Weights
                </h2>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.contributions.slice(0, 8)} layout="vertical">
                      <XAxis type="number" hide domain={['auto', 'auto']} />
                      <YAxis dataKey="label" type="category" width={100} style={{ fontSize: '9px', fontWeight: 'bold', fill: '#64748b' }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }}
                        itemStyle={{ color: '#0ea5e9' }}
                      />
                      <Bar dataKey="contribution" radius={[0, 4, 4, 0]}>
                        {result.contributions.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.contribution >= 0 ? '#10b981' : '#f43f5e'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="bg-slate-900/40 rounded-3xl p-6 border border-slate-800 h-[400px] flex flex-col shadow-xl">
                <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-sky-500 rounded-full" />
                  Decay Probability Curve
                </h2>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={Array.from({ length: 6 }).map((_, i) => ({ index: i + 1, factor: Math.pow(DECAY_CONSTANT, i) }))}>
                      <XAxis dataKey="index" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10 }} />
                      <YAxis hide domain={[0, 1]} />
                      <Bar dataKey="factor" fill="#1e293b" radius={[4, 4, 0, 0]}>
                        {Array.from({ length: 6 }).map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={index + 1 === state.postsToday ? '#0ea5e9' : '#1e293b'}
                            fillOpacity={index + 1 === state.postsToday ? 1 : 0.4}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 text-[10px] text-slate-600 font-bold uppercase text-center tracking-tighter">
                  Subsequent posts within 24h suffer exponential reach decay.
                </div>
              </section>
            </div>
          </div>
        </div>


      </div>
      {/* ALGO REFERENCE SECTION */}
      <section className="max-w-7xl mx-auto px-6 pb-20 mt-12">
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-black text-slate-100 flex items-center gap-3">
              <span className="text-3xl">🦅</span>
              <span>The Phoenix Algorithm</span>
            </h2>
            <a
              href="https://github.com/Jeba-Jebarsan/X-Algo-Simulator"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-slate-950/50 hover:bg-slate-900 text-slate-400 hover:text-white px-3 py-1.5 rounded-lg text-xs font-mono transition-colors border border-slate-800 group"
            >
              <svg className="w-4 h-4 opacity-70 group-hover:opacity-100" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
              Clone the repository
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="bg-emerald-900/10 border border-emerald-900/30 rounded-2xl p-6">
              <h3 className="text-emerald-400 font-bold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                How to Go Viral (Do's)
              </h3>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex gap-2"><span className="text-emerald-500">•</span> Create engaging content (Likes, replies, reposts boost score)</li>
                <li className="flex gap-2"><span className="text-emerald-500">•</span> <b className="text-slate-100">Make longer videos</b>: Videos &gt; few secs get massive VQV boost.</li>
                <li className="flex gap-2"><span className="text-emerald-500">•</span> <b className="text-slate-100">Dwell Time</b>: The longer users read/watch, the higher the boost.</li>
                <li className="flex gap-2"><span className="text-emerald-500">•</span> Encourage Profile Visits & Follows (Primary signals).</li>
                <li className="flex gap-2"><span className="text-emerald-500">•</span> Inspire DM Shares (Strong private signal).</li>
                <li className="flex gap-2"><span className="text-emerald-500">•</span> <b className="text-slate-100">Space out your posts</b>: Avoid diversity penalty.</li>
              </ul>
            </div>

            <div className="bg-red-900/10 border border-red-900/30 rounded-2xl p-6">
              <h3 className="text-red-400 font-bold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Deboosting Factors (Don'ts)
              </h3>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex gap-2"><span className="text-red-500">•</span> Trigger "Not Interested" (Strong negative signal).</li>
                <li className="flex gap-2"><span className="text-red-500">•</span> Get Muted/Blocked (Heavily docks score).</li>
                <li className="flex gap-2"><span className="text-red-500">•</span> Get Reported (Safety violation = Total Suppression).</li>
                <li className="flex gap-2"><span className="text-red-500">•</span> spam posts rapidly (Author diversity penalty kicks in).</li>
                <li className="flex gap-2"><span className="text-red-500">•</span> Use keywords users have muted.</li>
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-400 border-t border-slate-800 pt-8">
            <div>
              <h4 className="font-bold text-slate-200 mb-2">Author Diversity Penalty</h4>
              <p>When you appear in a feed, you are less likely to be seen again that day. Your reach score decays with each subsequent post. "Quality over Quantity."</p>
            </div>
            <div>
              <h4 className="font-bold text-slate-200 mb-2">Input History (128 Posts)</h4>
              <p>Phoenix looks at the last 128 posts a user engaged with to predict future interests. Interacting with "spammy" or unwanted content tunes the feed to show you more of it.</p>
            </div>
            <div>
              <h4 className="font-bold text-slate-200 mb-2">The Formula</h4>
              <code className="text-xs bg-slate-950 p-2 rounded border border-slate-800 block mt-1">
                Final Score = Σ (weight * P(action)) + Offset
              </code>
              <p className="mt-2">Essentially: Sum of positive engagements minus negative engagements.</p>
            </div>
          </div>
        </div>
      </section>
      <footer className="mt-20 pt-10 border-t border-slate-900 text-center space-y-6 pb-20">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-center gap-8 flex-wrap opacity-50">
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Kernel: Phoenix_Core</span>
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Bias: Verified_Optimized</span>
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">OON: Retrieval_Active</span>
          </div>

          <a
            href="https://github.com/xai-org/x-algorithm"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 px-6 py-3 bg-slate-950 border border-slate-800 rounded-2xl hover:border-white transition-all text-xs font-black text-slate-400 hover:text-white shadow-2xl"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.041-1.412-4.041-1.412-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            <span className="uppercase tracking-widest italic">Source: xAI Open Source Algorithm</span>
          </a>
        </div>

        <div className="max-w-2xl mx-auto space-y-2">
          <p className="text-slate-700 text-[10px] uppercase font-black tracking-tight leading-relaxed">
            Disclaimer: This simulator is an educational modeling tool based on the Phoenix Grok architecture descriptions from the official xAI open-source release.
          </p>
          <p className="text-slate-800 text-[9px] uppercase font-bold tracking-tighter">
            DO NOT BE A DOUCHE. POST QUALITY AND VALUE. AVOID THE DIVERSITY PENALTY BY SPACING OUT CONTENT.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
