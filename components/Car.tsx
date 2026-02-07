
import React from 'react';

interface CarProps {
  lane: number; // 0, 1, 2
  isMoving: boolean;
  direction: 'left' | 'right' | 'none';
}

const Car: React.FC<CarProps> = ({ lane, direction }) => {
  const tiltClass = direction === 'left' ? '-rotate-6' : direction === 'right' ? 'rotate-6' : 'rotate-0';
  
  return (
    <div 
      className={`absolute bottom-10 w-20 h-32 transition-all duration-300 ease-out transform ${tiltClass}`}
      style={{ left: `calc(${lane * 33.33}% + 16.66% - 40px)` }}
    >
      {/* Car Body */}
      <div className="relative w-full h-full bg-pink-500 rounded-lg shadow-[0_0_20px_#f0abfc] border-2 border-pink-300">
        {/* Windshield */}
        <div className="absolute top-4 left-2 right-2 h-8 bg-slate-800 rounded-sm opacity-80"></div>
        {/* Headlights */}
        <div className="absolute -top-1 left-2 w-4 h-2 bg-yellow-200 rounded-full shadow-[0_-10px_15px_#fef08a]"></div>
        <div className="absolute -top-1 right-2 w-4 h-2 bg-yellow-200 rounded-full shadow-[0_-10px_15px_#fef08a]"></div>
        {/* Tail lights */}
        <div className="absolute -bottom-1 left-3 w-3 h-2 bg-red-600 rounded-sm"></div>
        <div className="absolute -bottom-1 right-3 w-3 h-2 bg-red-600 rounded-sm"></div>
        {/* Wheels */}
        <div className="absolute -left-2 top-6 w-2 h-6 bg-slate-900 rounded-l"></div>
        <div className="absolute -right-2 top-6 w-2 h-6 bg-slate-900 rounded-r"></div>
        <div className="absolute -left-2 bottom-6 w-2 h-6 bg-slate-900 rounded-l"></div>
        <div className="absolute -right-2 bottom-6 w-2 h-6 bg-slate-900 rounded-r"></div>
      </div>
      
      {/* Speed Trails */}
      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-4 opacity-50">
        <div className="w-1 h-12 bg-pink-400 blur-sm animate-pulse"></div>
        <div className="w-1 h-16 bg-pink-300 blur-sm animate-pulse delay-75"></div>
        <div className="w-1 h-12 bg-pink-400 blur-sm animate-pulse delay-150"></div>
      </div>
    </div>
  );
};

export default Car;
