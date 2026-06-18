import { useRef, useEffect, useState, useCallback } from 'react';
import { useGameEngine } from '@/hooks/useGameEngine';
import { useKeyboardControl } from '@/hooks/useKeyboardControl';
import { useGameStore } from '@/store/useGameStore';
import { RotateCcw, ArrowLeft, ArrowRight, ArrowDown, ChevronsDown } from 'lucide-react';

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const { shakeIntensity, status, stackHeight, maxStackHeight } = useGameStore();

  useEffect(() => {
    const updateDimensions = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const width = Math.min(rect.width, 900);
      const height = Math.min(window.innerHeight - 140, 700);
      setDimensions({ width, height });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const { moveLeft, moveRight, speedUp, drop, restart } = useGameEngine({
    canvasRef,
    width: dimensions.width,
    height: dimensions.height,
  });

  const handleLeft = useCallback(() => {
    moveLeft();
  }, [moveLeft]);

  const handleRight = useCallback(() => {
    moveRight();
  }, [moveRight]);

  const handleDown = useCallback(() => {
    speedUp();
  }, [speedUp]);

  const handleDrop = useCallback(() => {
    drop();
  }, [drop]);

  const handleRestart = useCallback(() => {
    restart();
  }, [restart]);

  useKeyboardControl({
    onLeft: handleLeft,
    onRight: handleRight,
    onDown: handleDown,
    onDrop: handleDrop,
    onRestart: handleRestart,
    enabled: status === 'playing',
  });

  const shakeX = shakeIntensity > 0 ? (Math.random() - 0.5) * shakeIntensity * 10 : 0;
  const shakeY = shakeIntensity > 0 ? (Math.random() - 0.5) * shakeIntensity * 10 : 0;

  const heightRatio = Math.min(1, stackHeight / 800);
  const dangerLevel = Math.max(0, Math.min(1, (heightRatio - 0.5) * 2));

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="w-full max-w-4xl px-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
              <span className="text-white/80 text-sm">当前高度</span>
              <div className="text-white font-bold text-2xl">{Math.round(stackHeight)}px</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
              <span className="text-white/60 text-sm">最高记录</span>
              <div className="text-white/90 font-bold text-xl">{Math.round(maxStackHeight)}px</div>
            </div>
          </div>
          <button
            onClick={handleRestart}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-5 py-3 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <RotateCcw size={20} />
            <span>重新开始</span>
          </button>
        </div>

        {dangerLevel > 0 && (
          <div
            className="h-2 rounded-full overflow-hidden bg-white/20 mb-2 transition-opacity duration-300"
            style={{ opacity: dangerLevel }}
          >
            <div
              className="h-full bg-gradient-to-r from-yellow-400 to-red-500 transition-all duration-300"
              style={{ width: `${dangerLevel * 100}%` }}
            />
          </div>
        )}
      </div>

      <div
        ref={containerRef}
        className="w-full flex justify-center items-center px-4"
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          transition: shakeIntensity > 0 ? 'none' : 'transform 0.1s ease-out',
        }}
      >
        <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20">
          <canvas
            ref={canvasRef}
            className="block"
            style={{
              width: dimensions.width,
              height: dimensions.height,
            }}
          />

          {status === 'falling' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-pulse">
              <div className="text-center">
                <div className="text-6xl font-bold text-white mb-2 drop-shadow-lg">
                  塔倒了！
                </div>
                <div className="text-white/80 text-xl">即将重新开始...</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mt-2">
        <div className="flex items-center gap-1 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg text-white/70 text-sm">
          <ArrowLeft size={16} />
          <span>/ A 左移</span>
        </div>
        <div className="flex items-center gap-1 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg text-white/70 text-sm">
          <ArrowRight size={16} />
          <span>/ D 右移</span>
        </div>
        <div className="flex items-center gap-1 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg text-white/70 text-sm">
          <ArrowDown size={16} />
          <span>/ S 加速</span>
        </div>
        <div className="flex items-center gap-1 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg text-white/70 text-sm">
          <ChevronsDown size={16} />
          <span>空格 直接落下</span>
        </div>
        <div className="flex items-center gap-1 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg text-white/70 text-sm">
          <RotateCcw size={16} />
          <span>R 重置</span>
        </div>
      </div>

      <div className="md:hidden flex justify-center gap-4 mt-4">
        <button
          onTouchStart={(e) => { e.preventDefault(); handleLeft(); }}
          onMouseDown={handleLeft}
          className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white active:bg-white/40 transition-colors"
        >
          <ArrowLeft size={32} />
        </button>
        <button
          onTouchStart={(e) => { e.preventDefault(); handleDown(); }}
          onMouseDown={handleDown}
          className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white active:bg-white/40 transition-colors"
        >
          <ArrowDown size={32} />
        </button>
        <button
          onTouchStart={(e) => { e.preventDefault(); handleDrop(); }}
          onMouseDown={handleDrop}
          className="w-16 h-16 bg-orange-500/50 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white active:bg-orange-500/70 transition-colors"
        >
          <ChevronsDown size={32} />
        </button>
        <button
          onTouchStart={(e) => { e.preventDefault(); handleRight(); }}
          onMouseDown={handleRight}
          className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white active:bg-white/40 transition-colors"
        >
          <ArrowRight size={32} />
        </button>
      </div>
    </div>
  );
}
