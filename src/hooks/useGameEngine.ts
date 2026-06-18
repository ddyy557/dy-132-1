import { useEffect, useRef, useCallback } from 'react';
import Matter from 'matter-js';
import { useGameStore } from '@/store/useGameStore';
import { getRandomShapeType, createShapeBody, ShapeType } from '@/utils/shapes';
import { PHYSICS_CONFIG, WORLD_CONFIG, GAME_CONFIG } from '@/utils/physics';
import { getBackgroundColor, rgbToString } from '@/utils/colors';

const {
  Engine,
  Render,
  Runner,
  Bodies,
  Composite,
  Events,
  Body,
} = Matter;

const {
  GRAVITY,
  BLOCK_SIZE,
  TILT_THRESHOLD_DEG,
  CENTER_OFFSET_THRESHOLD_RATIO,
  FALL_SPEED_BOOST,
  MOVE_SPEED,
} = PHYSICS_CONFIG;

const { PLATFORM_WIDTH, PLATFORM_HEIGHT, WALL_THICKNESS } = WORLD_CONFIG;
const { SPAWN_INTERVAL_MS, RESET_DELAY_MS, MAX_HISTORY_HEIGHT } = GAME_CONFIG;

interface UseGameEngineOptions {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  width: number;
  height: number;
}

export function useGameEngine({ canvasRef, width, height }: UseGameEngineOptions) {
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const currentBlockRef = useRef<Matter.Body | null>(null);
  const currentShapeRef = useRef<ShapeType | null>(null);
  const lastSpawnTimeRef = useRef<number>(0);
  const blocksRef = useRef<Set<Matter.Body>>(new Set());
  const platformRef = useRef<Matter.Body | null>(null);
  const leftWallRef = useRef<Matter.Body | null>(null);
  const rightWallRef = useRef<Matter.Body | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastBalanceCheckRef = useRef<number>(0);
  const fallingTriggeredRef = useRef<boolean>(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    status,
    setStatus,
    updateHeight,
    triggerFall,
    setCenterOffset,
    setMaxAngle,
    setShakeIntensity,
    resetStats,
  } = useGameStore();

  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const createWorld = useCallback(() => {
    if (!canvasRef.current) return;

    const engine = Engine.create({
      gravity: { x: 0, y: GRAVITY },
    });
    engineRef.current = engine;

    const render = Render.create({
      canvas: canvasRef.current,
      engine: engine,
      options: {
        width,
        height,
        wireframes: false,
        background: 'transparent',
        pixelRatio: window.devicePixelRatio,
      },
    });
    renderRef.current = render;

    const runner = Runner.create();
    runnerRef.current = runner;

    const centerX = width / 2;
    const platformY = height - 50;

    const platform = Bodies.rectangle(centerX, platformY, PLATFORM_WIDTH, PLATFORM_HEIGHT, {
      isStatic: true,
      render: {
        fillStyle: '#2c3e50',
        strokeStyle: '#1a252f',
        lineWidth: 2,
      },
    });
    platformRef.current = platform;

    const leftWall = Bodies.rectangle(
      -WALL_THICKNESS / 2,
      height / 2,
      WALL_THICKNESS,
      height * 2,
      {
        isStatic: true,
        render: { visible: false },
      }
    );
    leftWallRef.current = leftWall;

    const rightWall = Bodies.rectangle(
      width + WALL_THICKNESS / 2,
      height / 2,
      WALL_THICKNESS,
      height * 2,
      {
        isStatic: true,
        render: { visible: false },
      }
    );
    rightWallRef.current = rightWall;

    Composite.add(engine.world, [platform, leftWall, rightWall]);

    Events.on(render, 'beforeRender', () => {
      const ctx = render.context;
      const canvasWidth = render.canvas.width;
      const canvasHeight = render.canvas.height;
      const stackHeight = useGameStore.getState().stackHeight;
      const heightRatio = Math.min(1, stackHeight / MAX_HISTORY_HEIGHT);
      const bgColor = getBackgroundColor(heightRatio);
      const bgStr = rgbToString(bgColor);

      ctx.fillStyle = bgStr;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      const gradient = ctx.createLinearGradient(0, canvasHeight * 0.7, 0, canvasHeight);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(1, 'rgba(0,0,0,0.2)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    });

    Render.run(render);
    Runner.run(runner, engine);

    return { engine, render, runner };
  }, [canvasRef, width, height]);

  const spawnNewBlock = useCallback(() => {
    if (!engineRef.current || !renderRef.current || statusRef.current !== 'playing') return;
    if (currentBlockRef.current) return;

    const canvasWidth = renderRef.current.canvas.width;
    const centerX = canvasWidth / 2;
    const spawnY = 80;
    const shapeType = getRandomShapeType();
    const body = createShapeBody(shapeType, centerX, spawnY);

    currentBlockRef.current = body;
    currentShapeRef.current = shapeType;
    blocksRef.current.add(body);
    Composite.add(engineRef.current.world, body);

    body.label = 'active_block';
  }, []);

  const lockCurrentBlock = useCallback(() => {
    if (!currentBlockRef.current) return;

    currentBlockRef.current.label = 'stacked_block';
    currentBlockRef.current = null;
    currentShapeRef.current = null;
    lastSpawnTimeRef.current = performance.now();
  }, []);

  const moveCurrentBlock = useCallback((direction: 'left' | 'right') => {
    if (!currentBlockRef.current || !renderRef.current || statusRef.current !== 'playing') return;

    const body = currentBlockRef.current;
    const canvasWidth = renderRef.current.canvas.width;
    const moveAmount = direction === 'left' ? -MOVE_SPEED : MOVE_SPEED;
    const minX = BLOCK_SIZE * 2 + 10;
    const maxX = canvasWidth - BLOCK_SIZE * 2 - 10;

    const newX = Math.max(minX, Math.min(maxX, body.position.x + moveAmount));
    Body.setPosition(body, { x: newX, y: body.position.y });
  }, []);

  const speedUpCurrentBlock = useCallback(() => {
    if (!currentBlockRef.current || statusRef.current !== 'playing') return;

    const body = currentBlockRef.current;
    Body.applyForce(body, body.position, {
      x: 0,
      y: 0.005 * FALL_SPEED_BOOST,
    });
  }, []);

  const dropCurrentBlock = useCallback(() => {
    if (!currentBlockRef.current || statusRef.current !== 'playing') return;

    const body = currentBlockRef.current;
    Body.setVelocity(body, { x: 0, y: 20 });
  }, []);

  const calculateStackStats = useCallback(() => {
    if (!renderRef.current) {
      return { centerX: 400, minY: 600, maxY: 600, maxAngle: 0, avgX: 400 };
    }

    const canvasWidth = renderRef.current.canvas.width;
    const canvasHeight = renderRef.current.canvas.height;
    const blocks = Array.from(blocksRef.current).filter(
      (b) => b.label === 'stacked_block' && !b.isStatic
    );

    if (blocks.length === 0) {
      return { centerX: canvasWidth / 2, minY: canvasHeight, maxY: canvasHeight, maxAngle: 0, avgX: canvasWidth / 2 };
    }

    let totalMass = 0;
    let sumX = 0;
    let sumY = 0;
    let minY = Infinity;
    let maxY = -Infinity;
    let maxAngle = 0;

    for (const block of blocks) {
      const mass = block.mass;
      totalMass += mass;
      sumX += block.position.x * mass;
      sumY += block.position.y * mass;
      minY = Math.min(minY, block.position.y);
      maxY = Math.max(maxY, block.position.y);

      const angleDeg = Math.abs((block.angle * 180) / Math.PI);
      maxAngle = Math.max(maxAngle, angleDeg);
    }

    const avgX = totalMass > 0 ? sumX / totalMass : canvasWidth / 2;
    const avgY = totalMass > 0 ? sumY / totalMass : canvasHeight;

    return {
      centerX: avgX,
      centerY: avgY,
      minY,
      maxY,
      maxAngle,
      avgX,
    };
  }, []);

  const checkBalance = useCallback(() => {
    if (!renderRef.current) return;
    if (statusRef.current !== 'playing') return;
    if (fallingTriggeredRef.current) return;

    const canvasWidth = renderRef.current.canvas.width;
    const canvasHeight = renderRef.current.canvas.height;
    const stats = calculateStackStats();
    const stackHeight = Math.max(0, canvasHeight - 50 - stats.minY);
    const centerOffset = stats.avgX - canvasWidth / 2;
    const absOffset = Math.abs(centerOffset);

    updateHeight(stackHeight);
    setCenterOffset(centerOffset);
    setMaxAngle(stats.maxAngle);

    if (stackHeight < 100) return;

    const maxAllowedOffset = stackHeight * CENTER_OFFSET_THRESHOLD_RATIO;
    const angleThreshold = TILT_THRESHOLD_DEG + Math.min(20, stackHeight / 20);

    if (absOffset > maxAllowedOffset || stats.maxAngle > angleThreshold) {
      triggerTowerFall();
    }
  }, [calculateStackStats, updateHeight, setCenterOffset, setMaxAngle]);

  const triggerTowerFall = useCallback(() => {
    if (fallingTriggeredRef.current) return;
    fallingTriggeredRef.current = true;

    triggerFall();

    const blocks = Array.from(blocksRef.current);
    for (const block of blocks) {
      if (!block.isStatic) {
        const forceMagnitude = 0.05 + Math.random() * 0.1;
        const angle = Math.random() * Math.PI * 2;
        Body.applyForce(block, block.position, {
          x: Math.cos(angle) * forceMagnitude,
          y: -Math.abs(Math.sin(angle) * forceMagnitude) - 0.05,
        });
        Body.setAngularVelocity(block, (Math.random() - 0.5) * 0.3);
      }
    }

    let shakeTime = 0;
    const shakeDuration = 500;
    const shakeInterval = setInterval(() => {
      shakeTime += 16;
      const t = shakeTime / shakeDuration;
      const intensity = Math.max(0, 1 - t) * 8;
      setShakeIntensity(intensity / 8);
    }, 16);

    setTimeout(() => {
      clearInterval(shakeInterval);
      setShakeIntensity(0);
    }, shakeDuration + 100);

    resetTimerRef.current = setTimeout(() => {
      resetGame();
    }, RESET_DELAY_MS);
  }, [triggerFall, setShakeIntensity]);

  const resetGame = useCallback(() => {
    if (!engineRef.current) return;

    const blocks = Array.from(blocksRef.current);
    for (const block of blocks) {
      Composite.remove(engineRef.current.world, block);
    }

    blocksRef.current.clear();
    currentBlockRef.current = null;
    currentShapeRef.current = null;
    fallingTriggeredRef.current = false;
    lastSpawnTimeRef.current = 0;
    lastBalanceCheckRef.current = 0;

    resetStats();
    setStatus('playing');

    setTimeout(() => {
      spawnNewBlock();
    }, 200);
  }, [resetStats, setStatus, spawnNewBlock]);

  const gameLoop = useCallback(() => {
    const now = performance.now();

    if (statusRef.current === 'playing') {
      if (!currentBlockRef.current && now - lastSpawnTimeRef.current > SPAWN_INTERVAL_MS) {
        spawnNewBlock();
      }

      if (currentBlockRef.current) {
        const block = currentBlockRef.current;
        const velocityY = block.velocity.y;

        if (velocityY < 0.1 && block.position.y > 100) {
          lockCurrentBlock();
        }
      }

      if (now - lastBalanceCheckRef.current > 100) {
        checkBalance();
        lastBalanceCheckRef.current = now;
      }
    }

    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [spawnNewBlock, lockCurrentBlock, checkBalance]);

  useEffect(() => {
    if (!canvasRef.current || width === 0 || height === 0) return;

    const cleanup = createWorld();
    if (!cleanup) return;

    const { engine } = cleanup;

    Events.on(engine, 'collisionStart', () => {
      if (currentBlockRef.current && statusRef.current === 'playing') {
        const block = currentBlockRef.current;
        setTimeout(() => {
          if (block === currentBlockRef.current && Math.abs(block.velocity.y) < 0.5) {
            lockCurrentBlock();
          }
        }, 100);
      }
    });

    animationFrameRef.current = requestAnimationFrame(gameLoop);

    setTimeout(() => {
      spawnNewBlock();
    }, 500);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      if (runnerRef.current) {
        Runner.stop(runnerRef.current);
      }
      if (renderRef.current) {
        Render.stop(renderRef.current);
      }
      if (engineRef.current) {
        Composite.clear(engineRef.current.world, false, true);
        Engine.clear(engineRef.current);
      }
    };
  }, [createWorld, gameLoop, spawnNewBlock, lockCurrentBlock, width, height]);

  useEffect(() => {
    if (status === 'resetting') {
      resetGame();
    }
  }, [status, resetGame]);

  return {
    moveLeft: () => moveCurrentBlock('left'),
    moveRight: () => moveCurrentBlock('right'),
    speedUp: speedUpCurrentBlock,
    drop: dropCurrentBlock,
    restart: resetGame,
  };
}
