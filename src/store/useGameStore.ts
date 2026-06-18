import { create } from 'zustand';

export type GameStatus = 'playing' | 'falling' | 'resetting';

interface GameState {
  status: GameStatus;
  stackHeight: number;
  maxStackHeight: number;
  towerCenterOffset: number;
  maxAngle: number;
  shakeIntensity: number;
  restart: () => void;
  updateHeight: (h: number) => void;
  triggerFall: () => void;
  setStatus: (s: GameStatus) => void;
  setCenterOffset: (offset: number) => void;
  setMaxAngle: (angle: number) => void;
  setShakeIntensity: (intensity: number) => void;
  resetStats: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  status: 'playing',
  stackHeight: 0,
  maxStackHeight: 0,
  towerCenterOffset: 0,
  maxAngle: 0,
  shakeIntensity: 0,

  restart: () => {
    set({
      status: 'resetting',
      stackHeight: 0,
      towerCenterOffset: 0,
      maxAngle: 0,
      shakeIntensity: 0,
    });
    setTimeout(() => {
      set({ status: 'playing' });
    }, 100);
  },

  updateHeight: (h: number) => {
    set((state) => ({
      stackHeight: h,
      maxStackHeight: Math.max(state.maxStackHeight, h),
    }));
  },

  triggerFall: () => {
    set({ status: 'falling', shakeIntensity: 1 });
  },

  setStatus: (s) => set({ status: s }),
  setCenterOffset: (offset) => set({ towerCenterOffset: offset }),
  setMaxAngle: (angle) => set({ maxAngle: angle }),
  setShakeIntensity: (intensity) => set({ shakeIntensity: intensity }),
  resetStats: () => {
    set({
      stackHeight: 0,
      towerCenterOffset: 0,
      maxAngle: 0,
      shakeIntensity: 0,
    });
  },
}));
