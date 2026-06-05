<script setup lang="ts">
// 产品价值架构流程拓扑图：用 3D 图标（thiings）+ 连线 + 角色，
// 把「流量入口 → 承接 → 智能选型中枢 → 面向四类角色的价值产出 → 数据反哺」串成一张图。
// 纯展示，无业务逻辑；SVG 自适应宽度，移动端横向滚动查看。
type Variant = 'entry' | 'plain' | 'hub' | 'output'

interface Node {
  key: string
  x: number
  cy: number
  w: number
  h: number
  icon: string
  label: string
  sub: string
  variant: Variant
  role?: string
}

const ICON = '/images/topology/'

// 左侧主链路
const chain: Node[] = [
  { key: 'user', x: 24, cy: 300, w: 196, h: 112, icon: `${ICON}user.png`, label: '用户 / 流量', sub: 'SEO · 广告 · 官网', variant: 'entry' },
  { key: 'scene', x: 300, cy: 300, w: 196, h: 112, icon: `${ICON}funnel.png`, label: '场景承接', sub: 'TikTok · 爬虫 · 国内企业', variant: 'plain' },
  { key: 'hub', x: 580, cy: 300, w: 224, h: 150, icon: `${ICON}compass.png`, label: '智能选型引擎', sub: '7 问识别需求 · 中枢', variant: 'hub' },
]

// 右侧四类角色价值产出
const outputs: Node[] = [
  { key: 'rec', x: 968, cy: 96, w: 248, h: 104, icon: `${ICON}lightbulb.png`, label: '推荐方案', sub: '首选 / 备选 / 不推荐', variant: 'output', role: '对用户' },
  { key: 'sales', x: 968, cy: 232, w: 248, h: 104, icon: `${ICON}handshake.png`, label: '销售跟进', sub: '画像 · 意向 · 可复制话术', variant: 'output', role: '对销售' },
  { key: 'diag', x: 968, cy: 368, w: 248, h: 104, icon: `${ICON}stethoscope.png`, label: '试用诊断', sub: '报错 → 诊断 → 交接报告', variant: 'output', role: '对运营 / 试用' },
  { key: 'board', x: 968, cy: 504, w: 248, h: 104, icon: `${ICON}barchart.png`, label: '数据复盘看板', sub: '转化漏斗 · 质量 · 预警', variant: 'output', role: '对管理者' },
]

const hub = chain[2]
const hubRight = hub.x + hub.w
const hubCx = hub.x + hub.w / 2

// 中枢 → 每个产出的曲线
const branchPath = (n: Node) => {
  const sx = hubRight
  const sy = hub.cy
  const ex = n.x
  const ey = n.cy
  const mx = (sx + ex) / 2
  return `M${sx},${sy} C${mx},${sy} ${mx},${ey} ${ex},${ey}`
}

// 数据反哺回路：看板底部 → 绕底 → 回到「场景承接」底部
const board = outputs[3]
const scene = chain[1]
const feedbackPath = `M${board.x + board.w / 2},${board.cy + board.h / 2} `
  + `C${board.x + board.w / 2},620 ${scene.x + scene.w / 2},620 `
  + `${scene.x + scene.w / 2},${scene.cy + scene.h / 2 + 4}`

const iconBox = (n: Node) => {
  const size = n.variant === 'hub' ? 72 : 52
  if (n.variant === 'hub') {
    return { x: n.x + n.w / 2 - size / 2, y: n.cy - n.h / 2 + 16, size }
  }
  return { x: n.x + 16, y: n.cy - size / 2, size }
}
</script>

<template>
  <div class="value-topology">
    <div class="topo-scroll overflow-x-auto pb-2">
      <div class="topo-canvas min-w-[1040px]">
        <svg
          viewBox="0 0 1240 660"
          class="h-auto w-full"
          role="img"
          aria-label="产品价值架构流程拓扑图：流量入口经场景承接进入智能选型引擎，向用户、销售、运营、管理者四类角色输出价值，并由数据复盘反哺闭环。"
        >
          <defs>
            <marker id="topo-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="rgb(99 102 241)" />
            </marker>
            <linearGradient id="topo-hub" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#2b5aed" />
              <stop offset="100%" stop-color="#1d39b0" />
            </linearGradient>
            <filter id="topo-shadow" x="-20%" y="-20%" width="140%" height="160%">
              <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#1e3a8a" flood-opacity="0.12" />
            </filter>
          </defs>

          <!-- 分区标题 -->
          <text x="122" y="34" class="zone-label">流量入口</text>
          <text x="540" y="34" class="zone-label">承接 · 智能转化中枢</text>
          <text x="1092" y="34" class="zone-label">面向四类角色的价值产出</text>

          <!-- 连线层 -->
          <g fill="none" stroke="rgb(148 163 184)" stroke-width="2">
            <!-- 用户 → 场景承接 -->
            <path
              class="flow-line"
              :d="`M${chain[0].x + chain[0].w},300 L${chain[1].x - 6},300`"
              stroke-dasharray="6 6"
              marker-end="url(#topo-arrow)"
            />
            <!-- 场景承接 → 中枢 -->
            <path
              class="flow-line"
              :d="`M${chain[1].x + chain[1].w},300 L${chain[2].x - 6},300`"
              stroke-dasharray="6 6"
              marker-end="url(#topo-arrow)"
            />
            <!-- 中枢 → 四类产出 -->
            <path
              v-for="n in outputs"
              :key="`branch-${n.key}`"
              class="flow-line"
              :d="branchPath(n)"
              stroke-dasharray="6 6"
              marker-end="url(#topo-arrow)"
            />
            <!-- 数据反哺回路 -->
            <path
              class="flow-line feedback"
              :d="feedbackPath"
              stroke="rgb(99 102 241)"
              stroke-dasharray="4 7"
              marker-end="url(#topo-arrow)"
            />
          </g>
          <text x="500" y="638" class="feedback-label">数据反哺 · 判断哪些场景有效、下一阶段是否值得投入</text>

          <!-- 节点层 -->
          <g v-for="n in [...chain, ...outputs]" :key="n.key">
            <rect
              :x="n.x"
              :y="n.cy - n.h / 2"
              :width="n.w"
              :height="n.h"
              rx="18"
              filter="url(#topo-shadow)"
              :fill="n.variant === 'hub' ? 'url(#topo-hub)' : '#ffffff'"
              :stroke="n.variant === 'hub' ? 'none' : 'rgb(226 232 240)'"
              stroke-width="1.5"
            />
            <!-- 角色徽标 -->
            <g v-if="n.role">
              <rect :x="n.x + n.w - 86" :y="n.cy - n.h / 2 + 14" width="72" height="24" rx="12" fill="rgb(238 243 255)" />
              <text :x="n.x + n.w - 50" :y="n.cy - n.h / 2 + 30" class="role-pill">{{ n.role }}</text>
            </g>
            <!-- 图标 -->
            <image
              :href="iconBox(n).icon || n.icon"
              :x="iconBox(n).x"
              :y="iconBox(n).y"
              :width="iconBox(n).size"
              :height="iconBox(n).size"
              preserveAspectRatio="xMidYMid meet"
            />
            <!-- 文案 -->
            <template v-if="n.variant === 'hub'">
              <text :x="n.x + n.w / 2" :y="n.cy + 30" text-anchor="middle" class="node-title node-title--hub">{{ n.label }}</text>
              <text :x="n.x + n.w / 2" :y="n.cy + 52" text-anchor="middle" class="node-sub node-sub--hub">{{ n.sub }}</text>
            </template>
            <template v-else>
              <text :x="n.x + 80" :y="n.cy - 4" class="node-title">{{ n.label }}</text>
              <text :x="n.x + 80" :y="n.cy + 20" class="node-sub">{{ n.sub }}</text>
            </template>
          </g>
        </svg>
      </div>
    </div>
    <p class="mt-2 text-center text-[12px] text-slate-400 md:hidden">← 左右滑动查看完整拓扑 →</p>
  </div>
</template>

<style scoped>
.zone-label {
  fill: rgb(100 116 139);
  font-size: 14px;
  font-weight: 700;
  text-anchor: middle;
  letter-spacing: 0.02em;
}
.node-title {
  fill: rgb(15 23 42);
  font-size: 17px;
  font-weight: 700;
}
.node-title--hub {
  fill: #fff;
  font-size: 18px;
}
.node-sub {
  fill: rgb(100 116 139);
  font-size: 12px;
}
.node-sub--hub {
  fill: rgba(255, 255, 255, 0.82);
}
.role-pill {
  fill: rgb(29 57 176);
  font-size: 11px;
  font-weight: 700;
  text-anchor: middle;
}
.feedback-label {
  fill: rgb(99 102 241);
  font-size: 12.5px;
  font-weight: 600;
  text-anchor: middle;
}
.flow-line {
  animation: topo-flow 1.4s linear infinite;
}
.flow-line.feedback {
  animation-duration: 2.2s;
}
@keyframes topo-flow {
  to {
    stroke-dashoffset: -24;
  }
}
@media (prefers-reduced-motion: reduce) {
  .flow-line {
    animation: none;
  }
}
</style>
