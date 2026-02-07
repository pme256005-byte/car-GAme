
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Car from './components/Car';
import { Obstacle, GameStatus } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.START);
  const [lane, setLane] = useState(1); // 0: left, 1: center, 2: right
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [direction, setDirection] = useState<'left' | 'right' | 'none'>('none');
  
  const gameLoopRef = useRef<number>();
  const lastSpawnRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);

  const spawnObstacle = useCallback(() => {
    const newObstacle: Obstacle = {
      id: Date.now(),
      x: Math.floor(Math.random() * 3), // choose lane
      y: -20,
      speed: 1.5 + scoreRef.current / 1000,
      width: 20
    };
    setObstacles(prev => [...prev, newObstacle]);
  }, []);

  const moveLeft = useCallback(() => {
    setLane(prev => Math.max(0, prev - 1));
    setDirection('left');
    setTimeout(() => setDirection('none'), 300);
  }, []);

  const moveRight = useCallback(() => {
    setLane(prev => Math.min(2, prev + 1));
    setDirection('right');
    setTimeout(() => setDirection('none'), 300);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (status !== GameStatus.PLAYING) return;
    if (e.key === 'ArrowLeft') moveLeft();
    if (e.key === 'ArrowRight') moveRight();
  }, [status, moveLeft, moveRight]);

  const update = useCallback(() => {
    if (status !== GameStatus.PLAYING) return;

    // Update score
    scoreRef.current += 1;
    setScore(Math.floor(scoreRef.current / 10));

    // Update obstacles
    setObstacles(prev => {
      const updated = prev
        .map(obs => ({ ...obs, y: obs.y + obs.speed }))
        .filter(obs => obs.y < 120);

      // Collision detection
      const carY = 85; // rough percentage from top for the car
      const collision = updated.find(obs => {
        const obsLane = obs.x;
        return obsLane === lane && obs.y > 75 && obs.y < 95;
      });

      if (collision) {
        setStatus(GameStatus.GAMEOVER);
        if (scoreRef.current / 10 > highScore) setHighScore(Math.floor(scoreRef.current / 10));
        return [];
      }

      return updated;
    });

    // Spawn new obstacles
    if (Date.now() - lastSpawnRef.current > Math.max(800, 2000 - scoreRef.current / 5)) {
      spawnObstacle();
      lastSpawnRef.current = Date.now();
    }

    gameLoopRef.current = requestAnimationFrame(update);
  }, [status, lane, highScore, spawnObstacle]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (status === GameStatus.PLAYING) {
      gameLoopRef.current = requestAnimationFrame(update);
    } else {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [status, update]);

  const startGame = () => {
    setScore(0);
    scoreRef.current = 0;
    setObstacles([]);
    setLane(1);
    setStatus(GameStatus.PLAYING);
    lastSpawnRef.current = Date.now();
  };

  return (
    <div className="relative w-full h-screen bg-slate-950 flex items-center justify-center overflow-hidden">
      {/* Background Synthwave Sun */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-gradient-to-t from-orange-500 to-pink-600 blur-xl opacity-30 pointer-events-none"></div>
      
      {/* Game Container */}
      <div className="relative w-full max-w-md h-full bg-slate-900 border-x-4 border-pink-500/20 shadow-2xl overflow-hidden">
        
        {/* Moving Road Lines */}
        <div className={`absolute inset-0 animate-road opacity-40`} 
             style={{ 
               backgroundImage: `linear-gradient(to bottom, transparent 95%, #f472b6 5%)`, 
               backgroundSize: '100% 100px' 
             }}>
        </div>

        {/* Lane Dividers */}
        <div className="absolute left-1/3 top-0 bottom-0 w-1 bg-pink-500/20"></div>
        <div className="absolute left-2/3 top-0 bottom-0 w-1 bg-pink-500/20"></div>

        {/* Player Car */}
        <Car lane={lane} isMoving={status === GameStatus.PLAYING} direction={direction} />

        {/* Obstacles */}
        {obstacles.map(obs => (
          <div 
            key={obs.id}
            className="absolute w-16 h-16 bg-cyan-400 rounded-lg shadow-[0_0_15px_#22d3ee] border-2 border-cyan-200"
            style={{ 
              left: `calc(${obs.x * 33.33}% + 16.66% - 32px)`,
              top: `${obs.y}%`
            }}
          >
             <div className="absolute inset-2 border border-cyan-100/30 rounded flex items-center justify-center">
                <div className="w-1 h-1 bg-cyan-100 animate-ping"></div>
             </div>
          </div>
        ))}

        {/* UI Overlay */}
        <div className="absolute top-8 left-0 right-0 flex justify-between px-8 z-10">
          <div className="text-pink-400 font-bold text-2xl glow">SCORE: {score}</div>
          <div className="text-cyan-400 font-bold text-sm text-right opacity-80">HI: {highScore}</div>
        </div>

        {/* Screens */}
        {status === GameStatus.START && (
          <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center z-20 p-8 text-center">
            <h1 className="text-6xl font-black text-pink-500 mb-4 glow italic">NEON TURBO</h1>
            <p className="text-cyan-300 mb-8 tracking-widest uppercase text-sm">Minimalist Synthwave Racer</p>
            <button 
              onClick={startGame}
              className="px-10 py-4 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-full shadow-[0_0_20px_#db2777] transition-all transform hover:scale-105 active:scale-95"
            >
              DRIVE NOW
            </button>
            <div className="mt-12 text-slate-400 text-xs flex gap-4">
              <span className="bg-slate-800 px-3 py-1 rounded">LEFT ARROW</span>
              <span className="bg-slate-800 px-3 py-1 rounded">RIGHT ARROW</span>
            </div>
          </div>
        )}

        {status === GameStatus.GAMEOVER && (
          <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center z-20 p-8 text-center animate-in fade-in duration-500">
            <h1 className="text-5xl font-black text-white mb-2 italic">WRECKED!</h1>
            <div className="text-pink-400 text-3xl font-bold mb-8">FINAL SCORE: {score}</div>
            <button 
              onClick={startGame}
              className="px-10 py-4 bg-white text-red-900 font-bold rounded-full shadow-[0_0_20px_#ffffff] transition-all transform hover:scale-105 active:scale-95"
            >
              RESTART ENGINE
            </button>
          </div>
        )}

        {/* Mobile Controls */}
        <div className="absolute bottom-4 left-0 right-0 flex justify-between px-4 z-10 md:hidden">
           <button 
              onPointerDown={moveLeft}
              className="w-20 h-20 bg-white/10 rounded-full border border-white/20 active:bg-white/30 text-white flex items-center justify-center"
            >
              ←
            </button>
            <button 
              onPointerDown={moveRight}
              className="w-20 h-20 bg-white/10 rounded-full border border-white/20 active:bg-white/30 text-white flex items-center justify-center"
            >
              →
            </button>
        </div>
      </div>

      {/* Speed lines side effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
         {[...Array(10)].map((_, i) => (
           <div 
             key={i} 
             className="absolute bg-white/10 w-px h-32 animate-road"
             style={{
               left: `${Math.random() * 100}%`,
               top: `${Math.random() * 100}%`,
               animationDuration: `${0.2 + Math.random() * 0.5}s`
             }}
           ></div>
         ))}
      </div>
    </div>
  );
};

export default App;
