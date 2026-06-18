import { useEffect, useRef, useCallback } from 'react';

interface ControlState {
  left: boolean;
  right: boolean;
  down: boolean;
  drop: boolean;
}

interface UseKeyboardControlOptions {
  onLeft?: () => void;
  onRight?: () => void;
  onDown?: () => void;
  onDrop?: () => void;
  onRestart?: () => void;
  enabled?: boolean;
}

export function useKeyboardControl(options: UseKeyboardControlOptions = {}) {
  const { onLeft, onRight, onDown, onDrop, onRestart, enabled = true } = options;
  const keysPressed = useRef<ControlState>({
    left: false,
    right: false,
    down: false,
    drop: false,
  });

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          keysPressed.current.left = true;
          onLeft?.();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          keysPressed.current.right = true;
          onRight?.();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          keysPressed.current.down = true;
          onDown?.();
          break;
        case ' ':
          e.preventDefault();
          if (!keysPressed.current.drop) {
            keysPressed.current.drop = true;
            onDrop?.();
          }
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          onRestart?.();
          break;
      }
    },
    [enabled, onLeft, onRight, onDown, onDrop, onRestart]
  );

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          keysPressed.current.left = false;
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          keysPressed.current.right = false;
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          keysPressed.current.down = false;
          break;
        case ' ':
          keysPressed.current.drop = false;
          break;
      }
    },
    []
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  const isKeyPressed = useCallback((key: keyof ControlState) => {
    return keysPressed.current[key];
  }, []);

  return {
    isKeyPressed,
    keysPressed: keysPressed.current,
  };
}
