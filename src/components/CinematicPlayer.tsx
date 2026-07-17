/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Eye, Maximize2, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { storyScenes, FILM_TOTAL_DURATION, StoryScene } from '../data/story';
import { horrorAudio } from '../lib/AudioEngine';

interface CinematicPlayerProps {
  onInteractiveSwitch: () => void;
}

export default function CinematicPlayer({ onInteractiveSwitch }: CinematicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [activeScene, setActiveScene] = useState<StoryScene>(storyScenes[0]);
  const [glitchTrigger, setGlitchTrigger] = useState(false);
  const [cameraTime, setCameraTime] = useState("03:07:00");
  const [hasInteracted, setHasInteracted] = useState(false);
  
  const timerRef = useRef<any>(null);
  const lastSceneIdRef = useRef<string>("");

  // Track the current active scene based on time
  useEffect(() => {
    const scene = storyScenes.find(
      s => currentTime >= s.timeStart && currentTime < s.timeEnd
    ) || storyScenes[storyScenes.length - 1];
    
    if (scene.id !== activeScene.id) {
      setActiveScene(scene);
      // Trigger a visual glitch transition between scenes
      setGlitchTrigger(true);
      const t = setTimeout(() => setGlitchTrigger(false), 250);
      
      // Update camera timestamp to look realistic
      const elapsedSeconds = Math.floor(currentTime);
      const secondsStr = String(elapsedSeconds % 60).padStart(2, '0');
      setCameraTime(`03:07:${secondsStr}`);

      // Handle sound triggers for new scenes
      if (isPlaying && !isMuted) {
        if (scene.triggerSound === 'whisper') {
          horrorAudio.playWhisperAnanya();
        } else if (scene.triggerSound === 'buzz') {
          horrorAudio.playPhoneVibration();
        } else if (scene.triggerSound === 'scream') {
          horrorAudio.playJumpScream();
          horrorAudio.playTinnitusRing(6, 0.12);
        } else if (scene.triggerSound === 'glitch') {
          horrorAudio.playStaticGlitch(0.5);
        } else {
          horrorAudio.playStaticGlitch(0.1);
        }
      }
    }
  }, [currentTime]);

  // Adjust heartbeat speed according to active scene tension
  useEffect(() => {
    if (isPlaying && !isMuted) {
      horrorAudio.updateHeartbeatBpm(activeScene.heartbeatBpm);
    }
  }, [activeScene, isPlaying, isMuted]);

  // Main playback timer
  useEffect(() => {
    if (isPlaying) {
      // Ensure audio is running
      if (!isMuted) {
        horrorAudio.init();
        horrorAudio.resume();
        horrorAudio.startAmbientHum();
        horrorAudio.startHauntingWind();
        horrorAudio.startHeartbeat(activeScene.heartbeatBpm);
      }
      
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= FILM_TOTAL_DURATION) {
            setIsPlaying(false);
            horrorAudio.stopAll();
            return FILM_TOTAL_DURATION;
          }
          return Number((prev + 0.1).toFixed(1));
        });
      }, 100);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      horrorAudio.stopAll();
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, isMuted]);

  const handlePlayPause = () => {
    if (!hasInteracted) {
      horrorAudio.init();
      setHasInteracted(true);
    }
    setIsPlaying(!isPlaying);
  };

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
      if (isPlaying) {
        horrorAudio.startAmbientHum();
        horrorAudio.startHauntingWind();
        horrorAudio.startHeartbeat(activeScene.heartbeatBpm);
      }
    }
  };

  const handleRestart = () => {
    setCurrentTime(0);
    setActiveScene(storyScenes[0]);
    if (isPlaying) {
      setIsPlaying(false);
      setTimeout(() => setIsPlaying(true), 100);
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!hasInteracted) {
      horrorAudio.init();
      setHasInteracted(true);
    }
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
  };

  // Get panning animation style for Ken Burns effect
  const getPanStyle = () => {
    switch (activeScene.panDirection) {
      case 'zoom':
        return { scale: [1, 1.15] };
      case 'up':
        return { y: [15, -15], scale: 1.1 };
      case 'down':
        return { y: [-15, 15], scale: 1.1 };
      case 'left':
        return { x: [20, -20], scale: 1.15 };
      case 'right':
        return { x: [-20, 20], scale: 1.15 };
      default:
        return { scale: 1.05 };
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto bg-zinc-950 p-4 rounded-3xl border border-zinc-800 shadow-2xl relative overflow-hidden" id="cinematic-theatre">
      {/* Background ambience overlay */}
      <div className="absolute inset-0 bg-radial from-transparent to-black pointer-events-none z-10" />
      
      {/* Header Info */}
      <div className="w-full flex justify-between items-center mb-3 px-1 z-20">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse pulse-rec" />
          <span className="font-mono text-[10px] uppercase text-zinc-400 tracking-wider font-semibold">9:16 Cinematic Horror</span>
        </div>
        <button 
          onClick={onInteractiveSwitch}
          className="flex items-center gap-1 text-[11px] font-medium bg-red-950/40 border border-red-900/30 text-red-400 hover:bg-red-900/40 px-2.5 py-1 rounded-full transition-all hover:scale-105 active:scale-95"
          id="btn-switch-interactive"
        >
          <Eye size={12} className="text-red-500 animate-pulse" />
          Play Interactive Story
        </button>
      </div>

      {/* Main 9:16 Film Frame */}
      <div className="relative w-full aspect-[9/16] bg-black rounded-2xl overflow-hidden border border-zinc-900 shadow-inner group">
        
        {/* VHS / Scanline / CRT Filters */}
        <div className="absolute inset-0 scanlines pointer-events-none z-20 opacity-40" />
        <div className="film-grain z-20" />
        
        {/* Camera Info Watermark */}
        <div className="absolute top-4 left-4 font-mono text-[10px] text-zinc-400 z-30 select-none flex flex-col gap-0.5 opacity-80">
          <div>CAM_0407_INTERNAL</div>
          <div className="flex items-center gap-1 text-red-500 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse pulse-rec" />
            REC
          </div>
          <div className="text-[9px] text-zinc-500 font-normal">1080P @ 24FPS</div>
        </div>

        <div className="absolute top-4 right-4 font-mono text-[10px] text-zinc-400 z-30 select-none opacity-80">
          <div>{cameraTime}</div>
          <div className="text-[9px] text-zinc-500 text-right">JUL 17 2026</div>
        </div>

        {/* Glitch Transition Layer */}
        <AnimatePresence>
          {(glitchTrigger || activeScene.vhsEffect) && (
            <div className="absolute inset-0 cctv-grain z-25 pointer-events-none" />
          )}
        </AnimatePresence>
        
        <AnimatePresence>
          {glitchTrigger && (
            <motion.div 
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-zinc-900/90 z-25 pointer-events-none flex items-center justify-center"
            >
              <div className="w-full h-1 bg-red-500/50 glitch-line" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Audio Recommendation Overlay on First Load */}
        {!hasInteracted && (
          <div className="absolute inset-0 bg-black/85 z-40 flex flex-col items-center justify-center text-center p-6 gap-4">
            <Radio className="w-12 h-12 text-red-500 animate-pulse" />
            <div>
              <h3 className="font-serif italic text-xl text-zinc-100 mb-1">🎧 Headphones Required</h3>
              <p className="text-xs text-zinc-400 max-w-xs">
                This film uses browser-synthesized 3D binaural horror audio for heartbeats, whispers, and jumpscares.
              </p>
            </div>
            <button
              onClick={handlePlayPause}
              className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-medium text-xs px-6 py-2.5 rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all uppercase tracking-wider"
              id="btn-cinematic-unmute"
            >
              Unmute & Start Film
            </button>
          </div>
        )}

        {/* Cinematic Scene Imagery */}
        <div className="absolute inset-0 w-full h-full bg-zinc-950 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScene.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="relative w-full h-full"
            >
              {/* Image element with Ken Burns pan/zoom effect */}
              <motion.img
                src={activeScene.imageUrl}
                alt={activeScene.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover brightness-[0.45] contrast-[1.1] saturate-[0.8]"
                animate={isPlaying ? getPanStyle() : { scale: 1.05 }}
                transition={{ duration: activeScene.timeEnd - activeScene.timeStart, ease: "linear" }}
              />

              {/* Custom SVG Overlays to enrich imagery */}
              
              {/* Scene 1 Digital Clock glowing red */}
              {activeScene.id === "scene_1_wakeup" && (
                <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: [0.6, 1, 0.7, 1, 0.8], scale: 1 }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="mt-40 bg-black/60 border border-red-950 px-4 py-2 rounded-md shadow-[0_0_15px_rgba(239,68,68,0.2)] text-center"
                  >
                    <div className="font-mono text-3xl font-bold text-red-500 tracking-widest flicker">03:07</div>
                    <div className="font-mono text-[8px] text-red-800 tracking-widest font-bold">ALARM CO_07</div>
                  </motion.div>
                </div>
              )}

              {/* Scene 3 / 4 Ceiling footprint drawing */}
              {activeScene.id === "scene_4_footprint" && (
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center">
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 0.8, y: 0 }}
                    transition={{ delay: 1.0, duration: 2.0 }}
                    className="flex flex-col items-center justify-center"
                  >
                    <svg width="40" height="90" viewBox="0 0 100 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-red-950/80 drop-shadow-[0_0_10px_rgba(0,0,0,0.8)] filter invert">
                      <path d="M50 160C30 160 20 120 20 90C20 60 40 10 50 10C60 10 80 60 80 90C80 120 70 160 50 160Z" fill="currentColor"/>
                      <circle cx="28" cy="40" r="8" fill="currentColor"/>
                      <circle cx="39" cy="25" r="9" fill="currentColor"/>
                      <circle cx="53" cy="20" r="10" fill="currentColor"/>
                      <circle cx="68" cy="25" r="8" fill="currentColor"/>
                      <circle cx="80" cy="35" r="7" fill="currentColor"/>
                    </svg>
                    <span className="font-mono text-[8px] mt-1 text-red-400 bg-black/50 px-1 py-0.5 rounded tracking-widest animate-pulse">WET FOOTPRINT</span>
                  </motion.div>
                </div>
              )}

              {/* Scene 7 Notification Graphic */}
              {activeScene.id === "scene_7_phonebuzz" && (
                <div className="absolute top-1/3 left-4 right-4 z-30 pointer-events-none">
                  <motion.div
                    initial={{ y: -50, opacity: 0, scale: 0.9 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 100 }}
                    className="bg-black/85 border border-zinc-800 rounded-2xl p-4 shadow-2xl backdrop-blur-md"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                        Home Security
                      </span>
                      <span className="text-[9px] text-zinc-500">3:07 AM</span>
                    </div>
                    <h4 className="text-xs font-bold text-zinc-100">Motion Detected!</h4>
                    <p className="text-[10px] text-zinc-400 mt-0.5">Camera 407 (Bedroom Wardrobe Area) has triggered a security alarm.</p>
                    <div className="mt-2 w-full h-1 bg-red-600/20 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 4 }}
                        className="h-full bg-red-600"
                      />
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Scene 8 Face Overlay - Extremely Creepy Silhouette */}
              {activeScene.id === "scene_8_camerafeed" && (
                <div className="absolute inset-0 bg-emerald-950/20 pointer-events-none flex items-center justify-center">
                  {/* Grainy night vision grid */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_50%,rgba(0,10,0,0.6)_100%)]" />
                  
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5, filter: "blur(10px)" }}
                    animate={{ 
                      opacity: [0, 0.1, 0.05, 0.85, 0.6, 0.95],
                      scale: [0.7, 0.8, 0.85, 1.05, 1.1, 1.15],
                      filter: ["blur(5px)", "blur(2px)", "blur(3px)", "blur(0px)", "blur(1px)", "blur(0px)"]
                    }}
                    transition={{ delay: 1.0, duration: 4.5, ease: "linear" }}
                    className="relative flex flex-col items-center justify-center w-64 h-80 opacity-90"
                  >
                    {/* Ghost Silhouette SVG representation */}
                    <svg width="220" height="280" viewBox="0 0 100 150" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-zinc-950 flicker">
                      {/* Body outline */}
                      <path d="M10 150C10 100 20 80 35 70C35 55 38 40 40 25C43 12 57 12 60 25C62 40 65 55 65 70C80 80 90 100 90 150H10Z" fill="currentColor" fillOpacity="0.95"/>
                      
                      {/* Stringy wet long black hair overlay */}
                      <path d="M42 20C42 40 35 60 32 85C30 105 28 120 30 145" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                      <path d="M58 20C58 40 65 60 68 85C70 105 72 120 70 145" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                      <path d="M48 18C48 38 42 62 45 90C47 110 40 125 43 148" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                      <path d="M52 18C52 38 58 62 55 90C53 110 60 125 57 148" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                      
                      {/* Creepy face features that reveal slowly */}
                      <g className="flicker">
                        {/* Sunken eyes */}
                        <circle cx="43" cy="38" r="4" fill="#ef4444" fillOpacity="0.95"/>
                        <circle cx="57" cy="38" r="4" fill="#ef4444" fillOpacity="0.95"/>
                        {/* Huge hollow unnatural smile */}
                        <path d="M35 52C40 64 60 64 65 52" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" fill="none"/>
                      </g>
                    </svg>
                  </motion.div>
                </div>
              )}

              {/* Scene 9 Dead End with leaking light */}
              {activeScene.id === "scene_9_wallwhisper" && (
                <div className="absolute inset-0 flex flex-col justify-between p-8 text-center pointer-events-none bg-black/90">
                  <div className="mt-16">
                    <motion.h3 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.2, duration: 1.5 }}
                      className="text-red-600 font-serif italic text-2xl"
                    >
                      "Your turn."
                    </motion.h3>
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 1.8, duration: 1.5 }}
                      className="w-16 h-0.5 bg-red-950 mx-auto mt-2"
                    />
                  </div>
                  
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.4, 0.2, 0.6, 0] }}
                    transition={{ delay: 2.5, duration: 4.5, repeat: Infinity }}
                    className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest leading-relaxed mb-12"
                  >
                    COM_WALL_03_07_AM_STATIC
                  </motion.div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Subtitles Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/85 to-transparent pt-16 pb-6 px-5 z-30">
          <div className="flex flex-col gap-2 min-h-[50px] justify-end">
            <AnimatePresence mode="wait">
              <motion.p
                key={activeScene.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4 }}
                className="text-xs text-zinc-100 font-medium leading-relaxed tracking-wide text-center"
              >
                {activeScene.subtitle}
              </motion.p>
            </AnimatePresence>
            
            {activeScene.narrative && (
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${activeScene.id}_narr`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="text-[10px] text-red-400 font-serif italic text-center"
                >
                  {activeScene.narrative}
                </motion.p>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {/* Progress & Scrubbing Bar */}
      <div className="w-full mt-4 px-1 z-20 flex flex-col gap-2">
        <div className="flex justify-between text-[10px] font-mono text-zinc-500 font-semibold select-none">
          <span>{String(Math.floor(currentTime / 60)).padStart(2, '0')}:{String(Math.floor(currentTime % 60)).padStart(2, '0')}</span>
          <span className="text-zinc-400 font-bold uppercase">{activeScene.title}</span>
          <span>00:55</span>
        </div>
        
        <input
          type="range"
          min="0"
          max={FILM_TOTAL_DURATION}
          step="0.1"
          value={currentTime}
          onChange={handleScrub}
          className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none focus:ring-1 focus:ring-red-500 transition-all"
        />
      </div>

      {/* Playback Controls Footer */}
      <div className="w-full mt-4 flex items-center justify-between px-2 z-20">
        {/* Restart Button */}
        <button
          onClick={handleRestart}
          className="p-2 rounded-full hover:bg-zinc-900 border border-transparent hover:border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-all active:scale-90"
          title="Restart Movie"
          id="btn-cinematic-restart"
        >
          <RotateCcw size={16} />
        </button>

        {/* Play/Pause Center Button */}
        <button
          onClick={handlePlayPause}
          className="p-3.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(239,68,68,0.25)] flex items-center justify-center"
          title={isPlaying ? "Pause" : "Play Film"}
          id="btn-cinematic-playpause"
        >
          {isPlaying ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-0.5" />}
        </button>

        {/* Sound Controls */}
        <button
          onClick={handleMuteToggle}
          className={`p-2 rounded-full hover:bg-zinc-900 border transition-all active:scale-90 ${isMuted ? 'text-red-500 border-red-950/50 bg-red-950/20' : 'text-zinc-400 hover:text-zinc-200 border-transparent hover:border-zinc-800'}`}
          title={isMuted ? "Unmute Spooky Sounds" : "Mute Sound"}
          id="btn-cinematic-mute"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>

      {/* Cinematic Director's Notes */}
      <div className="w-full mt-4 p-3 bg-zinc-900/40 border border-zinc-800/50 rounded-xl text-[10px] text-zinc-400 font-mono select-none leading-normal">
        <span className="text-red-500 font-bold uppercase block mb-1">🎬 Director's Log:</span>
        Watch the story unfold. This 55-second vertical cinema perfectly syncs suspense pacing with adaptive heartbeat rhythms and creepy sound sweeps. Tap the buttons to interact!
      </div>
    </div>
  );
}
