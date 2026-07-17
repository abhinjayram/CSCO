/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Film, Eye, Radio, ShieldAlert, Heart, FileText, Sparkles, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CinematicPlayer from './components/CinematicPlayer';
import InteractivePlayer from './components/InteractivePlayer';
import { storyScenes } from './data/story';

export default function App() {
  const [playMode, setPlayMode] = useState<'cinematic' | 'interactive'>('cinematic');

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between selection:bg-red-950 selection:text-red-400 font-sans" id="app-root">
      
      {/* Decorative ambient blurred backgrounds */}
      <div className="fixed top-[-10%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-red-950/5 blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[10%] w-[40vw] h-[40vw] rounded-full bg-indigo-950/5 blur-[120px] pointer-events-none z-0" />

      {/* Main Header */}
      <header className="w-full max-w-5xl mx-auto pt-8 px-4 flex flex-col md:flex-row items-center justify-between border-b border-zinc-900/60 pb-5 gap-4 z-10 select-none" id="app-header">
        <div className="flex items-center gap-3 text-center md:text-left">
          <div className="p-2.5 bg-red-950/20 border border-red-900/30 rounded-xl flex items-center justify-center shadow-lg">
            <Radio className="w-6 h-6 text-red-500 animate-pulse" />
          </div>
          <div>
            <h1 className="font-serif italic text-2xl font-bold text-zinc-50 tracking-wide uppercase">
              The Woman <span className="text-red-500 font-normal">in Apartment 407</span>
            </h1>
            <p className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase mt-0.5">
              An Immersive 9:16 Thriller & Audio Presentation
            </p>
          </div>
        </div>

        {/* Headphone Indicator */}
        <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800/80 px-4 py-2 rounded-xl text-xs text-zinc-400 shadow backdrop-blur-sm">
          <Volume2 size={15} className="text-red-500 animate-bounce" />
          <span className="font-mono text-[10px] tracking-wider uppercase font-semibold">
            🎧 Headphones Recommended
          </span>
        </div>
      </header>

      {/* Main Grid Section */}
      <main className="flex-grow w-full max-w-5xl mx-auto py-8 px-4 flex flex-col lg:flex-row items-start justify-center gap-8 z-10" id="app-main-content">
        
        {/* Left column: Theater Viewport */}
        <section className="w-full lg:w-[48%] flex flex-col items-center gap-4" id="section-player">
          {/* Main Player Toggle Tabs */}
          <div className="w-full max-w-lg bg-zinc-900/60 p-1 rounded-2xl border border-zinc-800/80 flex shadow backdrop-blur-sm">
            <button
              onClick={() => setPlayMode('cinematic')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${playMode === 'cinematic' ? 'bg-red-600 text-white shadow-lg shadow-red-900/20 hover:bg-red-700' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'}`}
              id="tab-mode-cinematic"
            >
              <Film size={14} />
              Cinematic Film
            </button>
            <button
              onClick={() => setPlayMode('interactive')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${playMode === 'interactive' ? 'bg-red-600 text-white shadow-lg shadow-red-900/20 hover:bg-red-700' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'}`}
              id="tab-mode-interactive"
            >
              <Eye size={14} />
              Interactive Story
            </button>
          </div>

          {/* Render Active Player */}
          <div className="w-full">
            <AnimatePresence mode="wait">
              {playMode === 'cinematic' ? (
                <motion.div
                  key="cinematic"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <CinematicPlayer onInteractiveSwitch={() => setPlayMode('interactive')} />
                </motion.div>
              ) : (
                <motion.div
                  key="interactive"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <InteractivePlayer onCinematicSwitch={() => setPlayMode('cinematic')} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Right column: Screenplay & Story Details (Fills spacing beautifully) */}
        <section className="w-full lg:w-[50%] flex flex-col gap-5 self-stretch lg:max-h-[750px]" id="section-screenplay">
          {/* Screenplay Card */}
          <div className="flex-grow bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6 shadow-xl backdrop-blur-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-red-500 font-mono text-[10px] uppercase tracking-widest mb-2 font-bold select-none">
                <FileText size={12} />
                Original Screenplay & Cue Script
              </div>
              <h3 className="font-serif italic text-lg text-zinc-100 mb-4 select-none">
                Script Records: Apartment 407
              </h3>

              {/* Scrollable Script Lines */}
              <div className="flex flex-col gap-4 overflow-y-auto pr-1 max-h-[460px] lg:max-h-[420px]" id="screenplay-transcript-box">
                {storyScenes.map((scene, index) => (
                  <div 
                    key={scene.id}
                    className="group border-l-2 border-zinc-800/60 hover:border-red-900/50 pl-4 py-1 transition-all"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[8px] text-zinc-500 bg-zinc-950 border border-zinc-800 px-1.5 py-0.5 rounded uppercase font-bold">
                        Scene {index + 1}
                      </span>
                      <span className="font-mono text-[8px] text-red-500/80 uppercase font-bold tracking-wider">
                        {scene.overlayText || "TRANSITION"}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-zinc-200 group-hover:text-zinc-50">
                      {scene.title}
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed leading-normal group-hover:text-zinc-300">
                      {scene.subtitle}
                    </p>
                    {scene.narrative && (
                      <p className="text-[10px] text-red-400/70 font-serif italic mt-0.5">
                        {scene.narrative}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Metas/Credits section */}
            <div className="border-t border-zinc-800/80 pt-4 mt-4 flex items-center justify-between text-[10px] font-mono text-zinc-500 select-none">
              <span className="flex items-center gap-1">
                <Sparkles size={10} className="text-yellow-600" />
                Durable client audio synthesizers
              </span>
              <span>JULY 2026 RELEASE</span>
            </div>
          </div>

          {/* Quick FAQ info panel */}
          <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-4 flex gap-3 shadow select-none">
            <ShieldAlert size={18} className="text-red-500/80 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-zinc-300">Browser Compatibility Disclaimer</h4>
              <p className="text-[10px] text-zinc-500 mt-0.5 leading-normal">
                If audio sounds silent, please verify that you clicked either 'Unmute Film' or 'Start Game' to permit the Web Audio API to play local synthesis oscillators.
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-zinc-900/60 py-6 text-center select-none z-10" id="app-footer">
        <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest flex items-center justify-center gap-1.5">
          Based on the horror script "The Woman in Apartment 407"
          <span className="text-red-800">•</span>
          Crafted with 
          <Heart size={9} className="text-red-600 fill-current animate-pulse" /> 
          using React, Motion, and Web Audio API
        </p>
      </footer>
    </div>
  );
}
