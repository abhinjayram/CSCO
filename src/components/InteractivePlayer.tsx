/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, ShieldAlert, ArrowUp, Film, Volume2, VolumeX, Eye, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { horrorAudio } from '../lib/AudioEngine';

interface InteractivePlayerProps {
  onCinematicSwitch: () => void;
}

export default function InteractivePlayer({ onCinematicSwitch }: InteractivePlayerProps) {
  const [stage, setStage] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Stage 0 (Clock) state
  const [clockTime, setClockTime] = useState("03:06");
  const [clockTaps, setClockTaps] = useState(0);
  const [isClockGlitching, setIsClockGlitching] = useState(false);

  // Flashlight state (Stage 1 & 3)
  const [flashlightPos, setFlashlightPos] = useState({ x: 150, y: 250 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [doorFound, setDoorFound] = useState(false);
  const [footprintRevealed, setFootprintRevealed] = useState(false);

  // Stage 2 (Wardrobe Pull) state
  const [wardrobePull, setWardrobePull] = useState(0); // 0 to 100%
  const [isDragging, setIsDragging] = useState(false);

  // Stage 4 (Watchman Dialogue) state
  const [dialogueIndex, setDialogueIndex] = useState(0);

  // Stage 5 (Key & Corridor) state
  const [corridorPosition, setCorridorPosition] = useState(0); // 0 to 100 (scrolling up)
  const [keyTapped, setKeyTapped] = useState(false);

  // Stage 6 (Phone notification) state
  const [notificationTapped, setNotificationTapped] = useState(false);

  // Stage 7 (Security Feed) state
  const [exposure, setExposure] = useState(15); // 0 to 100
  const [feedGlitching, setFeedGlitching] = useState(false);
  const [feedGlitchedOut, setFeedGlitchedOut] = useState(false);

  // Stage 8 (Whispers in wall) state
  const [isPressingEar, setIsPressingEar] = useState(false);

  // Handle flashlight move
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setFlashlightPos({ x, y });

    // Stage 1 (Searching Door) target location check
    if (stage === 1) {
      // If flashlight is near center-left where the door shadow is
      const dist = Math.sqrt((x - 130) ** 2 + (y - 280) ** 2);
      if (dist < 60) {
        setDoorFound(true);
        if (!isMuted) horrorAudio.updateHeartbeatBpm(85);
      } else {
        setDoorFound(false);
        if (!isMuted) horrorAudio.updateHeartbeatBpm(72);
      }
    }

    // Stage 3 (Searching Ceiling Footprint) target check
    if (stage === 3) {
      // Footprint is at the top center-right
      const dist = Math.sqrt((x - 170) ** 2 + (y - 95) ** 2);
      if (dist < 45) {
        if (!footprintRevealed) {
          setFootprintRevealed(true);
          if (!isMuted) {
            horrorAudio.playJumpScream();
            horrorAudio.updateHeartbeatBpm(120);
          }
        }
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!containerRef.current || e.touches.length === 0) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;
    setFlashlightPos({ x, y });

    if (stage === 1) {
      const dist = Math.sqrt((x - 130) ** 2 + (y - 280) ** 2);
      if (dist < 60) {
        setDoorFound(true);
      } else {
        setDoorFound(false);
      }
    }

    if (stage === 3) {
      const dist = Math.sqrt((x - 170) ** 2 + (y - 95) ** 2);
      if (dist < 45) {
        if (!footprintRevealed) {
          setFootprintRevealed(true);
          if (!isMuted) {
            horrorAudio.playJumpScream();
            horrorAudio.updateHeartbeatBpm(120);
          }
        }
      }
    }
  };

  // Stage 0 Clock Tap handler
  const handleClockTap = () => {
    if (!hasInteracted) {
      horrorAudio.init();
      setHasInteracted(true);
      if (!isMuted) {
        horrorAudio.startAmbientHum();
        horrorAudio.startHauntingWind();
        horrorAudio.startHeartbeat(62);
      }
    }

    setClockTaps(prev => {
      const next = prev + 1;
      if (next === 1) {
        setClockTime("03:06...");
        if (!isMuted) horrorAudio.playStaticGlitch(0.1);
      } else if (next === 2) {
        setIsClockGlitching(true);
        setClockTime("03:07");
        if (!isMuted) {
          horrorAudio.playWhisperAnanya();
          horrorAudio.updateHeartbeatBpm(80);
        }
        setTimeout(() => setIsClockGlitching(false), 300);
      }
      return next;
    });
  };

  // Sound Engine Mute Handler
  const handleMuteToggle = () => {
    if (!hasInteracted) {
      horrorAudio.init();
      setHasInteracted(true);
    }
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      horrorAudio.setVolume(0);
      horrorAudio.stopAll();
    } else {
      horrorAudio.setVolume(0.35);
      horrorAudio.startAmbientHum();
      horrorAudio.startHauntingWind();
      horrorAudio.startHeartbeat(stage === 0 ? 62 : stage === 3 ? 120 : stage === 7 ? 135 : 85);
    }
  };

  // Transition Helper to clean up state between stages
  const advanceStage = (next: number) => {
    setStage(next);
    if (next === 1) {
      if (!isMuted) horrorAudio.updateHeartbeatBpm(72);
    } else if (next === 2) {
      if (!isMuted) horrorAudio.updateHeartbeatBpm(80);
    } else if (next === 4) {
      if (!isMuted) {
        horrorAudio.stopAmbientHum();
        horrorAudio.stopHeartbeat();
      }
    } else if (next === 5) {
      if (!isMuted) {
        horrorAudio.startAmbientHum();
        horrorAudio.startHeartbeat(85);
      }
    } else if (next === 6) {
      // Trigger a periodic phone vibration sound in the background
      if (!isMuted) {
        horrorAudio.playPhoneVibration();
        horrorAudio.startHeartbeat(105);
      }
    } else if (next === 7) {
      if (!isMuted) horrorAudio.startHeartbeat(95);
    } else if (next === 8) {
      if (!isMuted) {
        horrorAudio.stopHeartbeat();
        horrorAudio.startAmbientHum();
      }
    }
  };

  // Reset interactive game
  const handleRestart = () => {
    setStage(0);
    setClockTime("03:06");
    setClockTaps(0);
    setDoorFound(false);
    setFootprintRevealed(false);
    setWardrobePull(0);
    setDialogueIndex(0);
    setCorridorPosition(0);
    setKeyTapped(false);
    setNotificationTapped(false);
    setExposure(15);
    setFeedGlitching(false);
    setFeedGlitchedOut(false);
    setIsPressingEar(false);
    if (!isMuted) {
      horrorAudio.stopAll();
      horrorAudio.startAmbientHum();
      horrorAudio.startHauntingWind();
      horrorAudio.startHeartbeat(62);
    }
  };

  // Handle stage 2 sliding door drag
  const handleWardrobeDrag = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setWardrobePull(val);
    if (val > 0 && val < 100 && Math.random() < 0.15 && !isMuted) {
      // Play wooden crackle/faint glitch static as they open
      horrorAudio.playStaticGlitch(0.05);
    }
    if (val === 100) {
      if (!isMuted) {
        horrorAudio.playStaticGlitch(0.2);
        horrorAudio.playWhisperAnanya();
      }
    }
  };

  // Stage 4 Dialogues
  const watchmanDialogues = [
    {
      choice: "Ask about Apartment 407",
      watchman: "The elderly security guard stops writing in his log. He slowly raises his head, his skin turning a chalky, bloodless pale. 'Apartment... 407? Why do you ask?'"
    },
    {
      choice: "Tell him you live there",
      watchman: "He drops his pen. His hands start trembling as he stares through you. 'That is impossible. That apartment has been locked, sealed off, and empty for three years.'"
    },
    {
      choice: "Ask why it was sealed",
      watchman: "He leans in close, whispering. 'The previous tenant... a young girl your age... used to complain about wet footsteps. One morning, her family came... they found her hanging inside that wardrobe.'"
    },
    {
      choice: "Say it's impossible",
      watchman: "Ananya laughs nervously, but her heart sinks. 'That's impossible. Nobody told me this!' The old man gasps. 'Nobody told you because Apartment 407 doesn't exist anymore.'"
    }
  ];

  // Stage 7 CCTV Exposure handler
  const handleExposureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setExposure(val);
    
    // Play static as they raise exposure
    if (val > 40 && val < 90 && Math.random() < 0.2 && !isMuted) {
      horrorAudio.playStaticGlitch(0.08);
    }

    if (val >= 90 && !feedGlitchedOut && !feedGlitching) {
      setFeedGlitching(true);
      if (!isMuted) {
        horrorAudio.playJumpScream();
        horrorAudio.playTinnitusRing(7, 0.15);
      }
      setTimeout(() => {
        setFeedGlitching(false);
        setFeedGlitchedOut(true);
      }, 1800);
    }
  };

  // Pressing Ear to Wall
  useEffect(() => {
    if (isPressingEar) {
      if (!isMuted) {
        // Lower ambient, start haunting whispers
        horrorAudio.setVolume(0.1);
        horrorAudio.playWhisperAnanya();
        // Play tinnitus ring slightly
        horrorAudio.playTinnitusRing(3, 0.04);
      }
    } else {
      if (!isMuted) {
        horrorAudio.setVolume(0.35);
      }
    }
  }, [isPressingEar]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      horrorAudio.stopAll();
    };
  }, []);

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto bg-zinc-950 p-4 rounded-3xl border border-zinc-800 shadow-2xl relative overflow-hidden" id="interactive-theatre">
      <div className="absolute inset-0 bg-radial from-transparent to-black pointer-events-none z-10" />
      
      {/* Header Controls */}
      <div className="w-full flex justify-between items-center mb-3 px-1 z-20">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span className="font-mono text-[10px] uppercase text-zinc-400 tracking-wider font-semibold">Interactive Story</span>
        </div>
        <button 
          onClick={onCinematicSwitch}
          className="flex items-center gap-1 text-[11px] font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 px-2.5 py-1 rounded-full transition-all hover:scale-105 active:scale-95"
          id="btn-switch-cinematic"
        >
          <Film size={12} className="text-zinc-400" />
          Watch Cinematic Film
        </button>
      </div>

      {/* Main 9:16 Interactive Stage Viewport */}
      <div 
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        className="relative w-full aspect-[9/16] bg-black rounded-2xl overflow-hidden border border-zinc-900 shadow-inner group flex flex-col justify-between"
      >
        {/* VHS Scanlines */}
        <div className="absolute inset-0 scanlines pointer-events-none z-20 opacity-30" />
        <div className="film-grain z-20" />

        {/* Audio Mute Alert inside feed on start */}
        {!hasInteracted && stage === 0 && (
          <div className="absolute inset-0 bg-black/90 z-40 flex flex-col items-center justify-center text-center p-6 gap-4">
            <ShieldAlert className="w-12 h-12 text-red-500 animate-bounce" />
            <div>
              <h3 className="font-serif italic text-xl text-zinc-100 mb-1">🎧 Immersive Horror Game</h3>
              <p className="text-xs text-zinc-400 max-w-xs">
                This mode lets you play Ananya's role. Touch screen controls and audio interactions are required.
              </p>
            </div>
            <button
              onClick={handleClockTap}
              className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold text-xs px-6 py-2.5 rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all"
              id="btn-interactive-unmute"
            >
              Start Game
            </button>
          </div>
        )}

        {/* --- STAGE 0: THE ALARM CLOCK --- */}
        {stage === 0 && (
          <div className="absolute inset-0 flex flex-col justify-between p-6 bg-zinc-950">
            <div className="pt-12 text-center select-none">
              <span className="font-mono text-[9px] text-zinc-500 tracking-widest uppercase">Act I: The Sound</span>
              <h2 className="font-serif text-2xl text-zinc-100 mt-1 leading-tight italic">3:07 AM</h2>
              <p className="text-xs text-zinc-400 mt-2 max-w-xs mx-auto leading-relaxed">
                Ananya woke up. The silence in the apartment was heavy. It was precisely...
              </p>
            </div>

            <div className="flex flex-col items-center justify-center my-auto">
              <motion.button
                onClick={handleClockTap}
                animate={isClockGlitching ? { x: [-5, 5, -5, 5, 0], scale: [1, 1.05, 0.95, 1] } : {}}
                transition={{ duration: 0.2 }}
                className={`relative flex flex-col items-center justify-center w-52 h-24 bg-black border border-red-950 rounded-2xl shadow-[0_0_20px_rgba(239,68,68,0.15)] cursor-pointer hover:border-red-800 transition-all active:scale-95 group ${isClockGlitching ? 'flicker' : ''}`}
                id="alarm-clock-button"
              >
                <span className="font-mono text-4xl font-bold text-red-500 tracking-widest leading-none">
                  {clockTime}
                </span>
                <span className="font-mono text-[8px] text-red-800 tracking-widest font-bold mt-1 uppercase animate-pulse">
                  {clockTaps < 2 ? "Tap to inspect alarm" : "3:07 AM TRIGGERED"}
                </span>
              </motion.button>
              
              {clockTaps === 1 && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.8 }}
                  className="text-[10px] text-zinc-500 font-mono mt-4 text-center italic"
                >
                  *The digital tuner is humming... Tap once more.*
                </motion.p>
              )}
            </div>

            <div className="pb-8 flex flex-col items-center">
              {clockTaps >= 2 ? (
                <motion.button
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => advanceStage(1)}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
                  id="btn-clock-next"
                >
                  "Did you hear that?" Search rooms <ChevronRight size={14} />
                </motion.button>
              ) : (
                <div className="h-[42px]" />
              )}
            </div>
          </div>
        )}

        {/* --- STAGE 1: SEARCHING ROOMS --- */}
        {stage === 1 && (
          <div className="absolute inset-0 flex flex-col justify-between select-none">
            {/* Dark corridor layer */}
            <div className="absolute inset-0 bg-zinc-950">
              <img 
                src="https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=800&auto=format&fit=crop" 
                alt="Corridor" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-60"
              />
            </div>

            {/* Flashlight Mask Overlay */}
            <div 
              className="absolute inset-0 pointer-events-none" 
              style={{
                background: `radial-gradient(circle 100px at ${flashlightPos.x}px ${flashlightPos.y}px, transparent 0%, rgba(0,0,0,0.97) 100%)`
              }}
            />

            {/* Top Indicator */}
            <div className="pt-6 px-4 text-center z-10 select-none">
              <span className="font-mono text-[9px] text-zinc-400 bg-black/60 px-2 py-1 rounded-full uppercase border border-zinc-800">🔦 Swipe to shine flashlight</span>
              <p className="text-xs text-zinc-300 mt-3 leading-relaxed max-w-xs mx-auto drop-shadow-md">
                "She checked every room... Nothing." Inspect the deep shadow corners of the hallway.
              </p>
            </div>

            {/* Targeted Door shadow */}
            <div 
              className="absolute top-1/2 left-[130px] -translate-y-1/2 w-16 h-40 pointer-events-none flex items-center justify-center"
            >
              {doorFound && (
                <div className="font-mono text-[8px] bg-red-950/80 text-red-400 border border-red-900/40 px-2 py-1 rounded text-center animate-pulse">
                  DOOR 407 AREA?<br/>EMPTY WALL
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="pb-8 px-4 z-10 w-full">
              <button
                onClick={() => advanceStage(2)}
                className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1 border border-zinc-800 hover:scale-105 active:scale-95 transition-all"
                id="btn-search-next"
              >
                No one is here. Sleep... <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* --- STAGE 2: THE WARDROBE DOOR --- */}
        {stage === 2 && (
          <div className="absolute inset-0 flex flex-col justify-between p-6 bg-zinc-950">
            <div className="pt-12 text-center">
              <span className="font-mono text-[9px] text-red-500 tracking-widest uppercase">Night II: The Wardrobe</span>
              <h2 className="font-serif text-xl text-zinc-100 mt-1 leading-tight italic">3:07 AM... Again.</h2>
              <p className="text-xs text-zinc-400 mt-2 max-w-xs mx-auto leading-relaxed">
                "Ananya..." This time, the whisper came from directly inside her wardrobe.
              </p>
            </div>

            {/* Wardrobe visual representation */}
            <div className="my-auto relative w-48 h-60 bg-zinc-900 border-2 border-zinc-800 rounded-lg mx-auto overflow-hidden flex shadow-2xl">
              {/* Left Door */}
              <div 
                className="h-full bg-amber-950 border-r border-amber-900 transition-all duration-300"
                style={{ width: `${50 - (wardrobePull / 2.5)}%` }}
              >
                <div className="absolute top-1/2 right-1/2 translate-x-2 -translate-y-1/2 w-2 h-8 bg-yellow-600 rounded-sm shadow" />
              </div>
              {/* Hollow Dark Center */}
              <div className="flex-grow bg-black flex items-center justify-center overflow-hidden">
                {wardrobePull >= 100 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.8 }}
                    className="text-center font-mono text-[8px] text-zinc-500 leading-normal"
                  >
                    CO_CLOTHES<br/>
                    <span className="text-red-500 animate-pulse font-bold">DRIP DRIP...</span>
                  </motion.div>
                ) : (
                  <span className="text-[10px] text-zinc-800 font-mono">DARK</span>
                )}
              </div>
              {/* Right Door */}
              <div 
                className="h-full bg-amber-950 border-l border-amber-900 transition-all duration-300"
                style={{ width: `${50 - (wardrobePull / 2.5)}%` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-2 -translate-y-1/2 w-2 h-8 bg-yellow-600 rounded-sm shadow" />
              </div>
            </div>

            <div className="pb-8 flex flex-col items-center gap-4 w-full">
              <div className="w-full">
                <div className="flex justify-between text-[10px] font-mono text-zinc-500 mb-1">
                  <span>CLOSED</span>
                  <span>OPEN CLOSETS</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={wardrobePull}
                  onChange={handleWardrobeDrag}
                  className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                />
              </div>

              {wardrobePull >= 100 ? (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => advanceStage(3)}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
                  id="btn-wardrobe-inspect"
                >
                  Inspect Inside Wardrobe <ChevronRight size={14} />
                </motion.button>
              ) : (
                <div className="h-[42px] text-[10px] text-zinc-500 font-mono text-center pt-2">
                  *Drag the slider to pull the closet doors open*
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- STAGE 3: THE CEILING FOOTPRINT --- */}
        {stage === 3 && (
          <div className="absolute inset-0 flex flex-col justify-between select-none">
            {/* Closet Interior */}
            <div className="absolute inset-0 bg-zinc-950">
              <img 
                src="https://images.unsplash.com/photo-1558882224-cca166733365?q=80&w=800&auto=format&fit=crop" 
                alt="Closet interior" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-30"
              />
            </div>

            {/* Flashlight Mask Overlay */}
            <div 
              className="absolute inset-0 pointer-events-none z-15" 
              style={{
                background: `radial-gradient(circle 80px at ${flashlightPos.x}px ${flashlightPos.y}px, transparent 0%, rgba(0,0,0,0.98) 100%)`
              }}
            />

            {/* Description top */}
            <div className="pt-6 px-4 text-center z-10">
              <span className="font-mono text-[9px] text-red-500 bg-black/60 px-2 py-1 rounded-full uppercase border border-red-950">⚠️ Shine light upwards</span>
              <p className="text-xs text-zinc-300 mt-3 leading-relaxed max-w-xs mx-auto drop-shadow-md">
                "Only clothes... but hanging between them was a wet footprint... on the ceiling." Look up.
              </p>
            </div>

            {/* Targeted footprint vector on ceiling */}
            <div className="absolute top-[80px] left-[130px] w-24 h-24 pointer-events-none z-10 flex flex-col items-center justify-center">
              {footprintRevealed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 0.9, scale: 1 }}
                  className="flex flex-col items-center"
                >
                  <svg width="35" height="75" viewBox="0 0 100 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-red-950 drop-shadow-[0_0_15px_rgba(255,0,0,0.5)] filter invert">
                    <path d="M50 160C30 160 20 120 20 90C20 60 40 10 50 10C60 10 80 60 80 90C80 120 70 160 50 160Z" fill="currentColor"/>
                    <circle cx="28" cy="40" r="8" fill="currentColor"/>
                    <circle cx="39" cy="25" r="9" fill="currentColor"/>
                    <circle cx="53" cy="20" r="10" fill="currentColor"/>
                    <circle cx="68" cy="25" r="8" fill="currentColor"/>
                    <circle cx="80" cy="35" r="7" fill="currentColor"/>
                  </svg>
                  <span className="font-mono text-[8px] bg-red-950 text-red-500 border border-red-900 px-1 py-0.5 mt-2 rounded tracking-widest uppercase flicker">CEILING PRINT DETECTED</span>
                </motion.div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="pb-8 px-4 z-20 w-full">
              {footprintRevealed ? (
                <button
                  onClick={() => advanceStage(4)}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
                  id="btn-footprint-next"
                >
                  "I didn't sleep." Next Morning <ChevronRight size={14} />
                </button>
              ) : (
                <div className="w-full text-center py-2 text-[10px] text-zinc-500 font-mono">
                  *Drag flashlight near the top-center area of the closet*
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- STAGE 4: THE WATCHMAN DIALOGUE --- */}
        {stage === 4 && (
          <div className="absolute inset-0 flex flex-col justify-between p-5 bg-zinc-950">
            <div className="pt-6 text-center border-b border-zinc-900 pb-4">
              <span className="font-mono text-[9px] text-zinc-500 tracking-widest uppercase">Act II: The Truth</span>
              <h2 className="font-serif text-lg text-zinc-200 mt-1">Dialogue with Security</h2>
            </div>

            {/* Dialogue Bubble viewport */}
            <div className="my-auto flex flex-col gap-4 overflow-y-auto max-h-72 p-2 rounded-xl bg-zinc-900/20 border border-zinc-900/40">
              <div className="text-[10px] text-zinc-500 font-mono text-center uppercase tracking-widest py-1 border-b border-zinc-900">
                Guard Cabin logs - 09:30 AM
              </div>
              
              {watchmanDialogues.slice(0, dialogueIndex + 1).map((dialogue, idx) => (
                <div key={idx} className="flex flex-col gap-1">
                  <div className="self-end max-w-[85%] bg-zinc-800 text-zinc-100 text-xs px-3 py-2 rounded-2xl rounded-tr-none shadow">
                    <span className="font-semibold text-[8px] text-zinc-400 block font-mono">Ananya:</span>
                    {dialogue.choice}
                  </div>
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="self-start max-w-[85%] bg-red-955/35 border border-red-900/10 text-red-200 text-xs px-3 py-2 rounded-2xl rounded-tl-none shadow mt-1"
                  >
                    <span className="font-semibold text-[8px] text-red-400 block font-mono">Watchman:</span>
                    {dialogue.watchman}
                  </motion.div>
                </div>
              ))}
            </div>

            {/* Dialogue Choices */}
            <div className="pb-8 flex flex-col gap-2 w-full">
              {dialogueIndex < watchmanDialogues.length - 1 ? (
                <button
                  onClick={() => {
                    setDialogueIndex(prev => prev + 1);
                    if (!isMuted) horrorAudio.playStaticGlitch(0.05);
                  }}
                  className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border border-zinc-700 hover:scale-105 active:scale-95 transition-all"
                  id={`btn-dialogue-choice-${dialogueIndex}`}
                >
                  {watchmanDialogues[dialogueIndex + 1].choice} <ChevronRight size={12} />
                </button>
              ) : (
                <motion.button
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => advanceStage(5)}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
                  id="btn-dialogue-finish"
                >
                  "Apartment 407 doesn't exist..." Run back <ChevronRight size={14} />
                </motion.button>
              )}
            </div>
          </div>
        )}

        {/* --- STAGE 5: THE KEY & DEAD CORRIDOR --- */}
        {stage === 5 && (
          <div className="absolute inset-0 flex flex-col justify-between p-5 bg-zinc-950 select-none">
            <div className="pt-6 text-center z-10">
              <span className="font-mono text-[9px] text-zinc-500 tracking-widest uppercase">Act III: The Wall</span>
              <p className="text-xs text-zinc-300 mt-2 max-w-xs mx-auto leading-relaxed drop-shadow">
                Confused, Ananya looked down. Her key read '407'. She rushed upstairs...
              </p>
            </div>

            {/* Key and Hallway visual */}
            <div className="my-auto relative w-full h-64 bg-zinc-900/20 border border-zinc-900 rounded-2xl overflow-hidden flex flex-col justify-between p-4">
              <div className="text-center font-mono text-[10px] text-zinc-500 select-none">
                4th floor corridor map:
                <div className="flex justify-center gap-1.5 mt-2">
                  <span className={`px-1.5 py-0.5 rounded text-[8px] ${corridorPosition < 40 ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-950 text-zinc-600'}`}>Room 404</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] ${corridorPosition >= 40 && corridorPosition < 80 ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-950 text-zinc-600'}`}>Room 405</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] ${corridorPosition >= 80 ? 'bg-red-950 text-red-400 border border-red-900/30' : 'bg-zinc-950 text-zinc-600'}`}>Room 406</span>
                </div>
              </div>

              {/* Corridor Scrolled representation */}
              <div className="relative h-28 bg-black border border-zinc-800 rounded-lg overflow-hidden flex flex-col items-center justify-center">
                {corridorPosition < 90 ? (
                  <div className="text-center">
                    <span className="font-mono text-[9px] text-zinc-500 block mb-1">STAIRS EXITED</span>
                    <span className="font-serif italic text-sm text-zinc-400">Walking down corridor...</span>
                  </div>
                ) : (
                  <motion.div 
                    initial={{ scale: 0.9 }}
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-center px-4"
                  >
                    <span className="font-mono text-[8px] bg-red-950 text-red-500 border border-red-900/30 px-1.5 py-0.5 rounded uppercase block w-max mx-auto mb-1">DEAD END REACHED</span>
                    <span className="text-xs font-bold text-zinc-200">Solid Grey Concrete Wall. No Room 407.</span>
                  </motion.div>
                )}

                {/* Progress bar representing running up */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-800">
                  <div className="h-full bg-red-600" style={{ width: `${corridorPosition}%` }} />
                </div>
              </div>

              {/* Key display */}
              <div className="flex justify-center items-center gap-4">
                <button
                  onClick={() => {
                    setKeyTapped(!keyTapped);
                    if (!isMuted) horrorAudio.playStaticGlitch(0.1);
                  }}
                  className={`p-2.5 border rounded-xl flex flex-col items-center gap-1 transition-all ${keyTapped ? 'bg-amber-950/20 border-amber-800/60 text-amber-500' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                  id="btn-inspect-key"
                >
                  <span className="font-mono text-[8px] uppercase font-bold">Key 407</span>
                  <div className="font-mono text-xs font-bold font-serif italic border-t border-amber-900/20 pt-0.5">🔑 [ 407 ]</div>
                </button>

                <div className="flex-1 text-[10px] text-zinc-400 font-mono leading-tight">
                  {keyTapped ? (
                    <span className="text-amber-400">*Real, solid brass. Stamped with room 407. But there is no door here.*</span>
                  ) : (
                    <span>Tap key to inspect keychain, or slide up to search hallway.</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pb-8 flex flex-col gap-2 w-full z-10">
              <div className="w-full">
                <div className="flex justify-between text-[10px] font-mono text-zinc-500 mb-1">
                  <span>STAIRS</span>
                  <span>WALK DOWN HALLWAY</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={corridorPosition}
                  onChange={(e) => setCorridorPosition(parseInt(e.target.value))}
                  className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                />
              </div>

              {corridorPosition >= 95 ? (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => advanceStage(6)}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
                  id="btn-corridor-next"
                >
                  "Where is my house?!" Next Night <ChevronRight size={14} />
                </motion.button>
              ) : (
                <div className="h-[42px]" />
              )}
            </div>
          </div>
        )}

        {/* --- STAGE 6: THE ALERTS AND BUZZ --- */}
        {stage === 6 && (
          <div className="absolute inset-0 flex flex-col justify-between p-6 bg-zinc-950">
            <div className="pt-12 text-center select-none">
              <span className="font-mono text-[9px] text-red-500 tracking-widest uppercase">Act IV: The Alert</span>
              <p className="text-xs text-zinc-400 mt-2 max-w-xs mx-auto leading-relaxed">
                She didn't sleep. The apartment was gone. She was trapped in the cold corridor... then, in her palm, her phone buzzed.
              </p>
            </div>

            {/* Mobile phone notification screen graphic */}
            <div className="my-auto relative w-60 h-80 bg-zinc-900 border border-zinc-800 rounded-3xl mx-auto overflow-hidden p-4 flex flex-col justify-between shadow-2xl">
              {/* Phone speaker and camera notches */}
              <div className="w-24 h-4.5 bg-black rounded-full mx-auto" />

              {/* IOS Styled Lockscreen with Notification */}
              <div className="my-auto flex flex-col gap-6">
                <div className="text-center select-none">
                  <div className="font-sans text-2xl font-light text-zinc-300">03:07</div>
                  <div className="font-mono text-[8px] text-zinc-500 uppercase mt-0.5">Friday, July 17</div>
                </div>

                <AnimatePresence>
                  <motion.div
                    initial={{ y: -30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    onClick={() => {
                      setNotificationTapped(true);
                      if (!isMuted) horrorAudio.playPhoneVibration();
                    }}
                    className={`bg-black/90 border rounded-2xl p-3.5 shadow-xl cursor-pointer hover:bg-zinc-950 transition-all ${notificationTapped ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-zinc-800'}`}
                    id="phone-notification-banner"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[9px] font-bold text-red-500 flex items-center gap-1 uppercase tracking-wider font-mono">
                        <span className="w-1 h-1 rounded-full bg-red-600 animate-pulse" />
                        CAM_SECURE
                      </span>
                      <span className="text-[8px] text-zinc-500">Just Now</span>
                    </div>
                    <h4 className="text-[11px] font-bold text-zinc-100">MOTION DETECTED</h4>
                    <p className="text-[9px] text-zinc-400 mt-0.5">Motion detected inside locked Apartment 407.</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Swipe down bar */}
              <div className="w-20 h-1 bg-zinc-700 rounded-full mx-auto" />
            </div>

            <div className="pb-8 flex flex-col items-center">
              {notificationTapped ? (
                <motion.button
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => advanceStage(7)}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
                  id="btn-notification-open"
                >
                  Open Live Camera Feed <ChevronRight size={14} />
                </motion.button>
              ) : (
                <div className="text-[10px] text-zinc-500 font-mono text-center pt-2">
                  *Tap the phone alert banner to open camera security*
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- STAGE 7: SECURITY FEED REVEAL --- */}
        {stage === 7 && (
          <div className="absolute inset-0 flex flex-col justify-between bg-black select-none">
            {/* CRT noise / static filter */}
            <div className="absolute inset-0 scanlines pointer-events-none z-20 opacity-45" />
            
            {/* Grainy CCTV layer */}
            <div className="absolute inset-0 bg-zinc-950 z-10 overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=800&auto=format&fit=crop" 
                alt="CCTV Feed" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover brightness-[0.25] contrast-[1.25] saturate-0"
                style={{ filter: `brightness(${(exposure / 150) + 0.1}) grayscale(100%)` }}
              />

              {/* Greenish night vision tint */}
              <div className="absolute inset-0 bg-emerald-950/20 pointer-events-none mix-blend-color" />

              {/* CRT glitches */}
              {(feedGlitching || exposure > 80) && (
                <div className="absolute inset-0 cctv-grain z-25 pointer-events-none opacity-80" />
              )}

              {/* Red REC light and timestamps */}
              <div className="absolute top-4 left-4 font-mono text-[9px] text-zinc-400 z-30 opacity-80">
                <div>CAM_407_WARDROBE</div>
                <div className="flex items-center gap-1.5 text-red-500 font-bold mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse pulse-rec" />
                  LIVE
                </div>
              </div>

              <div className="absolute top-4 right-4 font-mono text-[9px] text-zinc-400 z-30 text-right opacity-80">
                <div>03:07:44 AM</div>
                <div className="text-[8px] text-zinc-500">FPS: 15 (DELAY 0.4s)</div>
              </div>

              {/* Ghost Silhouette - Slowly reveals as exposure increases */}
              {exposure > 40 && !feedGlitchedOut && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    style={{ opacity: (exposure - 40) / 50 }}
                    className="relative w-60 h-80 flex items-center justify-center"
                  >
                    <svg width="180" height="240" viewBox="0 0 100 150" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-zinc-950 drop-shadow-[0_0_10px_rgba(0,0,0,0.9)]">
                      <path d="M10 150C10 100 20 80 35 70C35 55 38 40 40 25C43 12 57 12 60 25C62 40 65 55 65 70C80 80 90 100 90 150H10Z" fill="currentColor" fillOpacity="0.96"/>
                      
                      {/* Creepy stringy long wet hair lines */}
                      <path d="M41 20C41 40 34 60 31 85C29 105 27 120 29 145" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                      <path d="M59 20C59 40 66 60 69 85C71 105 73 120 71 145" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                      <path d="M47 18C47 38 41 62 44 90C46 110 39 125 42 148" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                      <path d="M53 18C53 38 59 62 56 90C54 110 61 125 58 148" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>

                      {/* Eyes and Mouth reveal at very high exposure */}
                      {exposure >= 70 && (
                        <g className="flicker">
                          <circle cx="43" cy="38" r="3.5" fill="#ef4444" fillOpacity="0.95"/>
                          <circle cx="57" cy="38" r="3.5" fill="#ef4444" fillOpacity="0.95"/>
                          <path d="M35 52C40 64 60 64 65 52" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
                        </g>
                      )}
                    </svg>
                  </motion.div>
                </div>
              )}

              {/* Glitched out state: black/red screen */}
              {feedGlitchedOut && (
                <div className="absolute inset-0 bg-black z-35 flex flex-col items-center justify-center p-6 text-center">
                  <div className="text-red-600 font-mono text-[10px] animate-pulse mb-4 tracking-widest uppercase">⚡ CONNECTION LOST ⚡</div>
                  <motion.h3 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring" }}
                    className="text-red-500 font-serif italic text-2xl leading-none"
                  >
                    "Your turn."
                  </motion.h3>
                  <p className="text-[9px] text-zinc-500 font-mono mt-3 uppercase tracking-widest">FEED_TERMINATED_BY_CLIENT_07</p>
                </div>
              )}
            </div>

            {/* Title instructions inside CCTV */}
            <div className="pt-6 px-4 text-center z-30 pointer-events-none select-none">
              <span className="font-mono text-[9px] text-red-500 bg-black/80 px-2 py-1 rounded border border-red-900/40 uppercase">🔴 LIVE VIEW CAM</span>
              <p className="text-[11px] text-zinc-400 mt-2 max-w-xs mx-auto drop-shadow-md">
                "The room was empty... until she slowly stepped into view. She looked directly at you... and smiled."
              </p>
            </div>

            {/* Slider and button controls bottom */}
            <div className="pb-8 px-4 z-30 w-full flex flex-col gap-4">
              {!feedGlitchedOut && (
                <div className="w-full bg-black/70 border border-zinc-800 p-3 rounded-xl">
                  <div className="flex justify-between text-[9px] font-mono text-zinc-400 mb-1">
                    <span>NIGHT VISION ACTIVE</span>
                    <span className="text-red-400 font-bold">SLIDE UP EXPOSURE TO INSPECT</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="100"
                    value={exposure}
                    onChange={handleExposureChange}
                    className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                  />
                </div>
              )}

              {feedGlitchedOut ? (
                <button
                  onClick={() => advanceStage(8)}
                  className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all"
                  id="btn-feed-next"
                >
                  "The screen went black." Next Morning <ChevronRight size={14} />
                </button>
              ) : (
                <div className="h-[42px]" />
              )}
            </div>
          </div>
        )}

        {/* --- STAGE 8: WHISPERS IN THE WALL --- */}
        {stage === 8 && (
          <div className="absolute inset-0 flex flex-col justify-between p-6 bg-zinc-950 select-none">
            <div className="pt-6 text-center">
              <span className="font-mono text-[9px] text-red-500 tracking-widest uppercase">Epilogue: The Echo</span>
              <h2 className="font-serif italic text-lg text-zinc-300 mt-1">The Wall Whispers</h2>
              <p className="text-xs text-zinc-400 mt-2 max-w-xs mx-auto leading-relaxed">
                The next morning, neighbors complained of strange whispers coming from the empty wall between Apartment 406 and 408...
              </p>
            </div>

            {/* Tap and hold wall visual area */}
            <motion.button
              onMouseDown={() => setIsPressingEar(true)}
              onMouseUp={() => setIsPressingEar(false)}
              onMouseLeave={() => setIsPressingEar(false)}
              onTouchStart={() => setIsPressingEar(true)}
              onTouchEnd={() => setIsPressingEar(false)}
              animate={isPressingEar ? { scale: 0.98, border: "1px solid rgba(220, 38, 38, 0.4)" } : { scale: 1 }}
              className={`my-auto w-52 h-52 rounded-3xl bg-zinc-900 border border-zinc-800/80 shadow-inner flex flex-col justify-center items-center gap-3 p-4 mx-auto text-center cursor-pointer transition-all hover:bg-zinc-900 ${isPressingEar ? 'bg-red-950/10' : ''}`}
              id="press-ear-wall-button"
            >
              {isPressingEar ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping mb-1" />
                  <span className="font-serif italic text-red-400 text-sm animate-pulse">"Ananya..."</span>
                  <span className="font-mono text-[8px] text-red-700 tracking-widest font-bold uppercase">LISTENING TO THE EMPTY WALL</span>
                </>
              ) : (
                <>
                  <HelpCircle className="w-8 h-8 text-zinc-500 animate-bounce" />
                  <span className="font-serif italic text-zinc-300 text-xs leading-snug">Click and HOLD to press your ear to the wall</span>
                  <span className="font-mono text-[7px] text-zinc-600 uppercase tracking-wider">REVEALS SPOOKY VOICES</span>
                </>
              )}
            </motion.button>

            <div className="pb-8 flex flex-col gap-2.5 w-full">
              <button
                onClick={handleRestart}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
                id="btn-interactive-restart"
              >
                Play Horror Story Again <ArrowUp size={14} className="rotate-90" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Spooky audio warnings */}
      <div className="w-full mt-4 flex items-center justify-between px-2 z-20">
        <div className="text-[10px] font-mono text-zinc-500 select-none">
          {stage === 8 ? (
            <span className="text-red-500 font-bold uppercase">The Loop Continues...</span>
          ) : (
            <span>STAGE: <span className="text-zinc-400 font-bold">{stage + 1}/9</span> - {stage === 0 ? 'Wake Up' : stage === 3 ? 'Footprint' : stage === 7 ? 'CCTV' : 'Investigation'}</span>
          )}
        </div>
        
        <button
          onClick={handleMuteToggle}
          className={`p-1.5 rounded-full hover:bg-zinc-900 border transition-all active:scale-90 ${isMuted ? 'text-red-500 border-red-950/50 bg-red-950/20' : 'text-zinc-500 hover:text-zinc-300 border-transparent hover:border-zinc-800'}`}
          title={isMuted ? "Unmute Sound" : "Mute Sound"}
          id="btn-interactive-mute"
        >
          {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>
      </div>

      {/* Interactive Logs */}
      <div className="w-full mt-4 p-3 bg-zinc-900/40 border border-zinc-800/50 rounded-xl text-[10px] text-zinc-400 font-mono select-none leading-normal">
        <span className="text-emerald-500 font-bold uppercase block mb-1">🎮 Survival Guide:</span>
        Interact with the scene to progress. Turn on the 3:07 alarm, slide open the wardrobe, use your flashlight, look up, ask the watchman, check the CCTV feed, and hear the blank wall breathe.
      </div>
    </div>
  );
}
