/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music, Trophy, Gamepad2, Volume2, Terminal, Cpu, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 90;

const DATA_STREAMS = [
  {
    id: 1,
    title: "SIGNAL_01",
    artist: "CORE_DUMP",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "bg-[#0ff]" // Cyan
  },
  {
    id: 2,
    title: "SIGNAL_02",
    artist: "NULL_PTR",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "bg-[#f0f]" // Magenta
  },
  {
    id: 3,
    title: "SIGNAL_03",
    artist: "STACK_OVR",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "bg-[#0ff]"
  }
];

export default function App() {
  // --- Audio Engine ---
  const [streamIndex, setStreamIndex] = useState(0);
  const [isTransmitting, setIsTransmitting] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Logic Core ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [node, setNode] = useState({ x: 5, y: 5 });
  const [vector, setVector] = useState(INITIAL_DIRECTION);
  const [cycles, setCycles] = useState(0);
  const [maxCycles, setMaxCycles] = useState(0);
  const [fatalError, setFatalError] = useState(false);
  const [coreActive, setCoreActive] = useState(false);
  const loopRef = useRef<number | null>(null);

  const currentStream = DATA_STREAMS[streamIndex];

  // --- Transmission Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isTransmitting) {
        audioRef.current.play().catch(() => setIsTransmitting(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isTransmitting, streamIndex]);

  const toggleTransmission = () => setIsTransmitting(!isTransmitting);
  
  const nextStream = () => {
    setStreamIndex((prev) => (prev + 1) % DATA_STREAMS.length);
    setIsTransmitting(true);
  };

  const prevStream = () => {
    setStreamIndex((prev) => (prev - 1 + DATA_STREAMS.length) % DATA_STREAMS.length);
    setIsTransmitting(true);
  };

  // --- Logic Core Execution ---
  const generateNode = useCallback(() => {
    let newNode;
    while (true) {
      newNode = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const collision = snake.some(s => s.x === newNode.x && s.y === newNode.y);
      if (!collision) break;
    }
    setNode(newNode);
  }, [snake]);

  const bootCore = () => {
    setSnake(INITIAL_SNAKE);
    setVector(INITIAL_DIRECTION);
    setCycles(0);
    setFatalError(false);
    setCoreActive(true);
    generateNode();
  };

  const executeCycle = useCallback(() => {
    if (fatalError || !coreActive) return;

    setSnake((prev) => {
      const head = prev[0];
      const nextHead = {
        x: (head.x + vector.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + vector.y + GRID_SIZE) % GRID_SIZE,
      };

      if (prev.some((s) => s.x === nextHead.x && s.y === nextHead.y)) {
        setFatalError(true);
        return prev;
      }

      const nextSnake = [nextHead, ...prev];

      if (nextHead.x === node.x && nextHead.y === node.y) {
        setCycles((c) => {
          const next = c + 1;
          if (next > maxCycles) setMaxCycles(next);
          return next;
        });
        generateNode();
      } else {
        nextSnake.pop();
      }

      return nextSnake;
    });
  }, [vector, node, fatalError, coreActive, generateNode, maxCycles]);

  useEffect(() => {
    if (coreActive && !fatalError) {
      loopRef.current = window.setInterval(executeCycle, GAME_SPEED);
    } else {
      if (loopRef.current) clearInterval(loopRef.current);
    }
    return () => {
      if (loopRef.current) clearInterval(loopRef.current);
    };
  }, [coreActive, fatalError, executeCycle]);

  useEffect(() => {
    const handleInput = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (vector.y === 0) setVector({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (vector.y === 0) setVector({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (vector.x === 0) setVector({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (vector.x === 0) setVector({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener('keydown', handleInput);
    return () => window.removeEventListener('keydown', handleInput);
  }, [vector]);

  return (
    <div className="min-h-screen bg-black text-[#0ff] font-pixel selection:bg-[#f0f]/50 flex flex-col relative overflow-hidden">
      {/* System Overlays */}
      <div className="crt-overlay" />
      <div className="static-noise" />
      <div className="scanline" />

      {/* Header / System Status */}
      <header className="relative z-10 p-4 border-b-4 border-[#0ff] flex flex-col md:flex-row justify-between items-center gap-4 bg-black">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#f0f] flex items-center justify-center bg-black screen-tear">
            <Cpu className="w-8 h-8 text-[#f0f]" />
          </div>
          <div>
            <h1 className="text-lg glitch-cyan tracking-tighter">NEURAL_LINK_v0.9</h1>
            <p className="text-[8px] text-[#f0f] animate-pulse">STATUS: UNSTABLE // ENCRYPTION: ACTIVE</p>
          </div>
        </div>
        
        <div className="flex gap-8 text-center">
          <div>
            <p className="text-[8px] mb-1 opacity-50">MAX_CYCLES</p>
            <p className="text-xl text-[#f0f] glitch-magenta">{maxCycles.toString().padStart(4, '0')}</p>
          </div>
          <div>
            <p className="text-[8px] mb-1 opacity-50">CURR_CYCLES</p>
            <p className="text-xl glitch-cyan">{cycles.toString().padStart(4, '0')}</p>
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10 flex flex-col lg:flex-row items-center justify-center p-4 gap-8">
        
        {/* Transmission Control */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full lg:w-72 border-4 border-[#f0f] p-4 bg-black relative"
        >
          <div className="absolute -top-3 -left-3 bg-black border-2 border-[#f0f] px-2 py-1 text-[8px] text-[#f0f]">
            AUDIO_ENGINE
          </div>
          
          <div className={`aspect-square border-4 border-[#0ff] mb-4 flex items-center justify-center relative overflow-hidden ${isTransmitting ? 'screen-tear' : ''}`}>
             <div className={`absolute inset-0 opacity-20 ${currentStream.color}`} />
             <Music className="w-16 h-16 text-[#0ff] relative z-10" />
             {isTransmitting && (
               <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-full h-1 bg-[#f0f] animate-bounce opacity-50" />
               </div>
             )}
          </div>

          <div className="mb-6 font-mono-retro text-2xl text-[#f0f] border-b-2 border-[#f0f] pb-2">
            <p className="truncate">{currentStream.title}</p>
            <p className="text-sm opacity-70">{currentStream.artist}</p>
          </div>

          <div className="flex items-center justify-between mb-4">
            <button onClick={prevStream} className="p-2 border-2 border-[#0ff] hover:bg-[#0ff] hover:text-black transition-all">
              <SkipBack className="w-4 h-4" />
            </button>
            <button 
              onClick={toggleTransmission}
              className={`px-6 py-2 border-4 font-bold ${isTransmitting ? 'bg-[#f0f] text-black border-[#f0f]' : 'border-[#0ff] text-[#0ff]'} hover:skew-x-6 transition-all`}
            >
              {isTransmitting ? 'HALT' : 'INIT'}
            </button>
            <button onClick={nextStream} className="p-2 border-2 border-[#0ff] hover:bg-[#0ff] hover:text-black transition-all">
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Activity className="w-3 h-3 text-[#f0f]" />
            <div className="flex-1 h-2 border-2 border-[#f0f] relative overflow-hidden">
              <motion.div 
                animate={{ x: isTransmitting ? ['-100%', '100%'] : '0%' }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-[#f0f] w-1/2"
              />
            </div>
          </div>
        </motion.div>

        {/* Logic Core Interface */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <div className="border-8 border-[#0ff] p-2 bg-black shadow-[10px_10px_0px_#f0f]">
            <div 
              className="grid bg-[#111] border-2 border-[#0ff]/30"
              style={{ 
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                width: 'min(85vw, 450px)',
                aspectRatio: '1/1'
              }}
            >
              {[...Array(GRID_SIZE * GRID_SIZE)].map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isSnake = snake.some(s => s.x === x && s.y === y);
                const isHead = snake[0].x === x && snake[0].y === y;
                const isNode = node.x === x && node.y === y;

                return (
                  <div 
                    key={i} 
                    className={`border-[0.5px] border-[#0ff]/5 ${
                      isHead ? 'bg-[#f0f] glitch-magenta' :
                      isSnake ? 'bg-[#0ff]/40' :
                      isNode ? 'bg-[#f0f] animate-ping' :
                      ''
                    }`}
                  />
                );
              })}
            </div>

            <AnimatePresence>
              {(!coreActive || fatalError) && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-20 flex items-center justify-center bg-black/90 border-4 border-[#f0f]"
                >
                  <div className="text-center p-4">
                    <div className="mb-4 text-[#f0f] glitch-magenta">
                      <Terminal className="w-12 h-12 mx-auto" />
                    </div>
                    <h3 className="text-xl mb-4 text-[#f0f]">
                      {fatalError ? 'FATAL_EXCEPTION' : 'CORE_OFFLINE'}
                    </h3>
                    <p className="text-[8px] mb-8 text-[#0ff] max-w-[250px] mx-auto leading-relaxed">
                      {fatalError 
                        ? 'SEGMENTATION_FAULT AT ADDR_0x4F2. REBOOT REQUIRED.' 
                        : 'SYSTEM AWAITING INPUT. ESTABLISH NEURAL_LINK TO PROCEED.'}
                    </p>
                    <button 
                      onClick={bootCore}
                      className="px-6 py-3 bg-[#0ff] text-black font-bold hover:bg-[#f0f] transition-colors border-4 border-black"
                    >
                      {fatalError ? 'REBOOT_CORE' : 'INITIALIZE'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

      </main>

      {/* Audio Buffer */}
      <audio ref={audioRef} src={currentStream.url} onEnded={nextStream} />

      {/* Footer / Data Stream */}
      <footer className="relative z-10 p-2 border-t-2 border-[#0ff] flex justify-between items-center text-[8px] bg-black">
        <div className="flex items-center gap-4">
          <span className="animate-pulse">CPU_LOAD: 87%</span>
          <span className="hidden md:inline">MEM_ADDR: 0x7FFF5FBFFD98</span>
          <span className="text-[#f0f]">LINK_STRENGTH: OPTIMAL</span>
        </div>
        <div className="font-mono-retro">
          SYS_TIME: {new Date().toLocaleTimeString()}
        </div>
      </footer>
    </div>
  );
}
