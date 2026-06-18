import Matter from 'matter-js';
import { PHYSICS_CONFIG } from './physics';
import { BLOCK_COLORS } from './colors';

const { Bodies, Composite, Body } = Matter;
const { BLOCK_SIZE, FRICTION, RESTITUTION, DENSITY, FRICTION_AIR } = PHYSICS_CONFIG;

export type ShapeType = 'I' | 'O' | 'T' | 'L' | 'J' | 'S' | 'Z';

export const SHAPE_TYPES: ShapeType[] = ['I', 'O', 'T', 'L', 'J', 'S', 'Z'];

export interface ShapeDefinition {
  type: ShapeType;
  color: string;
  createBody: (x: number, y: number) => Matter.Body;
}

function createBlock(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): Matter.Body {
  const body = Bodies.rectangle(x, y, w, h, {
    friction: FRICTION,
    frictionAir: FRICTION_AIR,
    restitution: RESTITUTION,
    density: DENSITY,
    chamfer: { radius: 2 },
    render: {
      fillStyle: color,
      strokeStyle: 'rgba(255,255,255,0.3)',
      lineWidth: 2,
    },
  });
  return body;
}

export const SHAPE_DEFINITIONS: Record<ShapeType, ShapeDefinition> = {
  I: {
    type: 'I',
    color: BLOCK_COLORS.I,
    createBody: (x: number, y: number) => {
      return createBlock(x, y, BLOCK_SIZE * 4, BLOCK_SIZE, BLOCK_COLORS.I);
    },
  },
  O: {
    type: 'O',
    color: BLOCK_COLORS.O,
    createBody: (x: number, y: number) => {
      return createBlock(x, y, BLOCK_SIZE * 2, BLOCK_SIZE * 2, BLOCK_COLORS.O);
    },
  },
  T: {
    type: 'T',
    color: BLOCK_COLORS.T,
    createBody: (x: number, y: number) => {
      const parts = [
        Bodies.rectangle(x, y, BLOCK_SIZE * 3, BLOCK_SIZE, {
          chamfer: { radius: 2 },
        }),
        Bodies.rectangle(x, y + BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE, {
          chamfer: { radius: 2 },
        }),
      ];
      const body = Body.create({
        parts,
        friction: FRICTION,
        frictionAir: FRICTION_AIR,
        restitution: RESTITUTION,
        density: DENSITY,
        render: {
          fillStyle: BLOCK_COLORS.T,
          strokeStyle: 'rgba(255,255,255,0.3)',
          lineWidth: 2,
        },
      });
      return body;
    },
  },
  L: {
    type: 'L',
    color: BLOCK_COLORS.L,
    createBody: (x: number, y: number) => {
      const parts = [
        Bodies.rectangle(x - BLOCK_SIZE, y, BLOCK_SIZE, BLOCK_SIZE * 2, {
          chamfer: { radius: 2 },
        }),
        Bodies.rectangle(x, y + BLOCK_SIZE / 2, BLOCK_SIZE * 2, BLOCK_SIZE, {
          chamfer: { radius: 2 },
        }),
      ];
      const body = Body.create({
        parts,
        friction: FRICTION,
        frictionAir: FRICTION_AIR,
        restitution: RESTITUTION,
        density: DENSITY,
        render: {
          fillStyle: BLOCK_COLORS.L,
          strokeStyle: 'rgba(255,255,255,0.3)',
          lineWidth: 2,
        },
      });
      return body;
    },
  },
  J: {
    type: 'J',
    color: BLOCK_COLORS.J,
    createBody: (x: number, y: number) => {
      const parts = [
        Bodies.rectangle(x + BLOCK_SIZE, y, BLOCK_SIZE, BLOCK_SIZE * 2, {
          chamfer: { radius: 2 },
        }),
        Bodies.rectangle(x, y + BLOCK_SIZE / 2, BLOCK_SIZE * 2, BLOCK_SIZE, {
          chamfer: { radius: 2 },
        }),
      ];
      const body = Body.create({
        parts,
        friction: FRICTION,
        frictionAir: FRICTION_AIR,
        restitution: RESTITUTION,
        density: DENSITY,
        render: {
          fillStyle: BLOCK_COLORS.J,
          strokeStyle: 'rgba(255,255,255,0.3)',
          lineWidth: 2,
        },
      });
      return body;
    },
  },
  S: {
    type: 'S',
    color: BLOCK_COLORS.S,
    createBody: (x: number, y: number) => {
      const parts = [
        Bodies.rectangle(x + BLOCK_SIZE / 2, y - BLOCK_SIZE / 2, BLOCK_SIZE * 2, BLOCK_SIZE, {
          chamfer: { radius: 2 },
        }),
        Bodies.rectangle(x - BLOCK_SIZE / 2, y + BLOCK_SIZE / 2, BLOCK_SIZE * 2, BLOCK_SIZE, {
          chamfer: { radius: 2 },
        }),
      ];
      const body = Body.create({
        parts,
        friction: FRICTION,
        frictionAir: FRICTION_AIR,
        restitution: RESTITUTION,
        density: DENSITY,
        render: {
          fillStyle: BLOCK_COLORS.S,
          strokeStyle: 'rgba(255,255,255,0.3)',
          lineWidth: 2,
        },
      });
      return body;
    },
  },
  Z: {
    type: 'Z',
    color: BLOCK_COLORS.Z,
    createBody: (x: number, y: number) => {
      const parts = [
        Bodies.rectangle(x - BLOCK_SIZE / 2, y - BLOCK_SIZE / 2, BLOCK_SIZE * 2, BLOCK_SIZE, {
          chamfer: { radius: 2 },
        }),
        Bodies.rectangle(x + BLOCK_SIZE / 2, y + BLOCK_SIZE / 2, BLOCK_SIZE * 2, BLOCK_SIZE, {
          chamfer: { radius: 2 },
        }),
      ];
      const body = Body.create({
        parts,
        friction: FRICTION,
        frictionAir: FRICTION_AIR,
        restitution: RESTITUTION,
        density: DENSITY,
        render: {
          fillStyle: BLOCK_COLORS.Z,
          strokeStyle: 'rgba(255,255,255,0.3)',
          lineWidth: 2,
        },
      });
      return body;
    },
  },
};

export function getRandomShapeType(): ShapeType {
  return SHAPE_TYPES[Math.floor(Math.random() * SHAPE_TYPES.length)];
}

export function createShapeBody(type: ShapeType, x: number, y: number): Matter.Body {
  return SHAPE_DEFINITIONS[type].createBody(x, y);
}
