## 1. 架构设计

```mermaid
graph TD
    A["React App (TSX)"] --> B["Game Canvas Component"]
    B --> C["Matter.js 物理引擎"]
    C --> D["世界/引擎管理"]
    C --> E["碰撞检测系统"]
    C --> F["物体创建与控制"]
    A --> G["Zustand 状态管理"]
    G --> H["游戏状态 (运行/倒塌/重置)"]
    G --> I["堆叠高度"]
    A --> J["UI 组件层"]
    J --> K["控制按钮"]
    J --> L["操作提示"]
    J --> M["倒塌提示"]
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite
- **物理引擎**：Matter.js（2D物理引擎，处理碰撞、重力、平衡）
- **样式**：Tailwind CSS 3
- **状态管理**：Zustand
- **渲染**：HTML5 Canvas（Matter.js 内置渲染器 + 自定义绘制）

## 3. 技术选型说明

### 为什么选择 Matter.js

1. **轻量级**：纯JavaScript实现，无外部依赖
2. **功能完整**：内置刚体物理、碰撞检测、重力模拟
3. **灵活可控**：可以自定义物体形状、摩擦系数、 restitution（弹性）
4. **渲染支持**：内置Canvas渲染器，也支持自定义渲染

### 核心参数配置

- 重力：标准向下重力（y: 1）
- 方块摩擦：0.8（增加堆叠稳定性）
- 方块 restitution：0.1（轻微弹性）
- 倾斜检测阈值：30度（超过即判定为倒倒塌）
- 重心偏移阈值：塔高度的 25%

## 4. 核心模块

### 4.1 游戏状态管理（Zustand）

```typescript
interface GameState {
  status: 'playing' | 'falling' | 'resetting';
  stackHeight: number;
  towerCenterOffset: number;
  maxAngle: number;
  restart: () => void;
  updateHeight: (h: number) => void;
  triggerFall: () => void;
}
```

### 4.2 物理世界管理

- 创建Matter.js引擎、渲染器、运行器
- 定义边界（左右墙壁、底部平台）
- 方块创建函数（I型、O型、T型、L型、S型、Z型、J型）
- 碰撞事件监听

### 4.3 玩家控制系统

- 键盘事件：← → 左右移动，↓ 加速下落，空格直接落下
- 触摸事件：滑动控制左右，点击加速
- 限制下落方块的水平移动范围

### 4.4 平衡检测系统

- 定期计算所有方块的整体重心
- 监测最高方块的倾斜角度
- 监测塔的整体倾斜度
- 超过阈值时触发倒塌动画

### 4.5 视觉渲染系统

- 自定义Canvas渲染，实现渐变色方块
- 背景颜色根据堆叠高度实时计算渐变
- 倒塌时的粒子特效
- 屏幕震动效果

## 5. 目录结构

```
src/
├── components/
│   ├── GameCanvas.tsx      # 游戏画布主组件
│   ├── ControlPanel.tsx    # 控制面板
│   └── FallOverlay.tsx     # 倒塌提示层
├── hooks/
│   ├── useGameEngine.ts    # 物理引擎Hook
│   └── useKeyboardControl.ts # 键盘控制Hook
├── store/
│   └── useGameStore.ts     # 游戏状态管理
├── utils/
│   ├── shapes.ts           # 方块形状定义
│   ├── colors.ts           # 颜色配置
│   └── physics.ts          # 物理参数配置
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 方块形状定义

- **I型**：4个格子连成一条直线
- **O型**：2x2正方形
- **T型**：T字形状
- **L型**：L字形状
- **J型**：反L字形状
- **S型**：S形
- **Z型**：Z形

每种形状对应不同的马卡龙色系颜色。
