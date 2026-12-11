<script setup lang="ts">
import { computed } from 'vue'

import type { MarkerBounds } from '../types'

const props = defineProps<{
  bounds: MarkerBounds
  /** Label kecil yang "menempel" di atas marker. */
  label?: string
}>()

const PAD = 10

const box = computed(() => ({
  left: `${props.bounds.x - PAD}px`,
  top: `${props.bounds.y - PAD}px`,
  width: `${props.bounds.width + PAD * 2}px`,
  height: `${props.bounds.height + PAD * 2}px`,
}))

const tag = computed(() => ({
  left: `${props.bounds.x - PAD}px`,
  top: `${Math.max(props.bounds.y - PAD - 40, 0)}px`,
}))
</script>

<template>
  <div class="reticle-layer" aria-hidden="true">
    <div class="reticle" :style="box">
      <span class="corner tl" />
      <span class="corner tr" />
      <span class="corner bl" />
      <span class="corner br" />
    </div>
    <div v-if="label" class="tag" :style="tag">
      <span class="dot" />
      <span class="tag-text">{{ label }}</span>
    </div>
  </div>
</template>

<style scoped>
.reticle-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.reticle {
  position: absolute;
  transition: all 120ms linear;
  animation: pulse 1.8s ease-in-out infinite;
}
.corner {
  position: absolute;
  width: 18px;
  height: 18px;
  border: 0 solid var(--ar-gold);
}
.tl { left: 0; top: 0; border-left-width: 3px; border-top-width: 3px; border-top-left-radius: 6px; }
.tr { right: 0; top: 0; border-right-width: 3px; border-top-width: 3px; border-top-right-radius: 6px; }
.bl { left: 0; bottom: 0; border-left-width: 3px; border-bottom-width: 3px; border-bottom-left-radius: 6px; }
.br { right: 0; bottom: 0; border-right-width: 3px; border-bottom-width: 3px; border-bottom-right-radius: 6px; }
.tag {
  position: absolute;
  max-width: 240px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--ar-overlay);
  border: 1px solid var(--ar-gold);
  color: var(--ar-text);
  font-size: 13px;
  font-weight: 500;
  transition: all 120ms linear;
}
.tag-text {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ar-gold);
  flex: none;
}
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.04); }
}
</style>
