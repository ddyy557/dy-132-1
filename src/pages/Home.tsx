import { GameCanvas } from '@/components/GameCanvas';
import { getBackgroundColor, rgbToString } from '@/utils/colors';
import { useGameStore } from '@/store/useGameStore';

export default function Home() {
  const { stackHeight } = useGameStore();
  const heightRatio = Math.min(1, stackHeight / 800);
  const bgColor = getBackgroundColor(heightRatio);
  const bgStr = rgbToString(bgColor);

  return (
    <div
      className="min-h-screen w-full transition-colors duration-1000"
      style={{ backgroundColor: bgStr }}
    >
      <div className="min-h-screen flex flex-col items-center justify-center py-8">
        <div className="text-center mb-6">
          <h1 className="text-5xl md:text-6xl font-bold text-white drop-shadow-lg mb-2">
            堆叠高塔
          </h1>
          <p className="text-white/80 text-lg">
            保持平衡，别让塔倒了！
          </p>
        </div>
        <GameCanvas />
      </div>
    </div>
  );
}
