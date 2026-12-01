<script setup lang="ts">
import { withBase } from 'vitepress'

interface Bar {
  name: string
  mb: number
  display: string
  tone: 'instantos' | 'omarchy'
}

const chartMax = 2048
const instantosIdleMb = 487
const omarchyIdleMb = 1532

const minimumBars: Bar[] = [
  { name: 'instantOS', mb: 576, display: '576 MB', tone: 'instantos' },
  { name: 'Omarchy 4.5', mb: 2048, display: '2 GB', tone: 'omarchy' },
]

const idleBars: Bar[] = [
  { name: 'instantOS', mb: instantosIdleMb, display: '487 MB', tone: 'instantos' },
  { name: 'Omarchy 4.5', mb: omarchyIdleMb, display: '1.5 GB', tone: 'omarchy' },
]

const idleRatio = (omarchyIdleMb / instantosIdleMb).toFixed(1)

function width(mb: number) {
  return `${(mb / chartMax) * 100}%`
}
</script>

<template>
  <section class="resource-comparison" aria-labelledby="resource-usage">
    <div class="resource-heading">
      <div>
        <h2 id="resource-usage">Light on resources</h2>
        <p class="resource-subtitle">
          Measured on the same VM, with the desktop running. Lower is better.
        </p>
      </div>
      <p
        class="resource-highlight"
        :aria-label="`About ${idleRatio} times less idle RAM than Omarchy`"
      >
        <strong>{{ idleRatio }}×</strong>
        <span>less idle RAM</span>
      </p>
    </div>

    <div class="charts">
      <article class="chart-card">
        <h3>Minimum RAM</h3>
        <p class="chart-note">to reach the desktop without swapping</p>
        <div class="bars">
          <div v-for="bar in minimumBars" :key="bar.name" class="bar-row">
            <div class="bar-meta">
              <span>{{ bar.name }}</span>
              <span class="bar-value">{{ bar.display }}</span>
            </div>
            <div class="bar-track">
              <span
                class="bar-fill"
                :class="`bar-fill--${bar.tone}`"
                :style="{ width: width(bar.mb) }"
              ></span>
            </div>
          </div>
        </div>
      </article>

      <article class="chart-card">
        <h3>Idle RAM</h3>
        <p class="chart-note">with the desktop sitting idle</p>
        <div class="bars">
          <div v-for="bar in idleBars" :key="bar.name" class="bar-row">
            <div class="bar-meta">
              <span>{{ bar.name }}</span>
              <span class="bar-value">{{ bar.display }}</span>
            </div>
            <div class="bar-track">
              <span
                class="bar-fill"
                :class="`bar-fill--${bar.tone}`"
                :style="{ width: width(bar.mb) }"
              ></span>
            </div>
          </div>
        </div>
      </article>
    </div>

    <p class="resource-source">
      November 2026 benchmark in QEMU with no GPU acceleration. Minimum: instantOS 2026.11.17 live
      ISO, Omarchy 4.5.0 installed. Idle: installed desktops with the welcome app closed. “Minimum”
      means the desktop runs without swapping. Exact figures: instantOS 576&nbsp;MB / 487&nbsp;MB,
      Omarchy 2048&nbsp;MB / 1532&nbsp;MB.
      <a :href="withBase('/benchmarks')">How we measured this and how to reproduce it →</a>
    </p>

    <table class="visually-hidden">
      <caption>
        RAM usage comparison between instantOS and Omarchy 4.5
      </caption>
      <thead>
        <tr>
          <th scope="col">System</th>
          <th scope="col">Minimum RAM</th>
          <th scope="col">Idle RAM</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">instantOS</th>
          <td>576 MB</td>
          <td>487 MB</td>
        </tr>
        <tr>
          <th scope="row">Omarchy 4.5</th>
          <td>2048 MB</td>
          <td>1532 MB</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.resource-comparison {
  --rc-instantos: #1e66f5;
  --rc-omarchy: #fe640b;
  margin-top: clamp(40px, 6vw, 72px);
}

.dark .resource-comparison {
  --rc-instantos: #89b4fa;
  --rc-omarchy: #fab387;
}

.resource-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}

.resource-heading h2 {
  border: 0;
  padding: 0;
  margin: 0;
  font-size: clamp(24px, 4vw, 36px);
  line-height: 1.12;
  scroll-margin-top: calc(var(--vp-nav-height) + 24px);
}

.resource-subtitle {
  margin: 8px 0 0;
  color: var(--vp-c-text-2);
  font-size: 15px;
}

.resource-highlight {
  flex: none;
  margin: 0;
  padding: 10px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  text-align: right;
}

.resource-highlight strong {
  display: block;
  color: var(--vp-c-brand-1);
  font-size: clamp(26px, 3.4vw, 38px);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.resource-highlight span {
  display: block;
  margin-top: 4px;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  margin-top: 20px;
}

.chart-card {
  padding: 18px 20px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
}

.chart-card h3 {
  margin: 0;
  border: 0;
  padding: 0;
  font-size: 18px;
  line-height: 1.3;
}

.chart-note {
  margin: 3px 0 18px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.45;
}

.bars {
  display: grid;
  gap: 16px;
}

.bar-row {
  display: grid;
  gap: 7px;
}

.bar-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 600;
}

.bar-value {
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.bar-track {
  height: 14px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
}

.bar-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  transform-origin: left center;
}

.bar-fill--instantos {
  background: var(--rc-instantos);
}

.bar-fill--omarchy {
  background: var(--rc-omarchy);
}

.resource-source {
  margin: 12px 0 0;
  color: var(--vp-c-text-3);
  font-size: 12px;
  line-height: 1.55;
}

.resource-source a {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  text-decoration: none;
}

.resource-source a:hover {
  text-decoration: underline;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .bar-fill {
    animation: resource-bar-grow 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .bar-row:nth-child(2) .bar-fill {
    animation-delay: 120ms;
  }

  @keyframes resource-bar-grow {
    from {
      transform: scaleX(0);
    }

    to {
      transform: scaleX(1);
    }
  }
}

@media (max-width: 640px) {
  .resource-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }

  .resource-highlight {
    text-align: left;
  }
}
</style>
