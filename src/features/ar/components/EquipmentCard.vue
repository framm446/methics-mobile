<script setup lang="ts">
import { Activity, Lock, LockOpen, MapPin, Monitor, Package, Projector, ScanFace, X } from '@lucide/vue'
import { computed } from 'vue'

import type { Equipment, EquipmentCondition, EquipmentIcon } from '../types'

const props = defineProps<{ item: Equipment; pinned: boolean }>()
defineEmits<{ togglePin: []; close: [] }>()

const ICONS: Record<EquipmentIcon, unknown> = {
  komputer: Monitor,
  proyektor: Projector,
  pemindai: ScanFace,
  'alat-ukur': Activity,
  umum: Package,
}

const CONDITION: Record<EquipmentCondition, { label: string; tone: string }> = {
  baik: { label: 'Kondisi baik', tone: 'ok' },
  perawatan: { label: 'Perlu perawatan', tone: 'warn' },
  rusak: { label: 'Rusak', tone: 'bad' },
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

const icon = computed(() => ICONS[props.item.icon] ?? Package)
const cond = computed(() => CONDITION[props.item.condition])
</script>

<template>
  <article class="card" :key="item.markerCode">
    <header class="head">
      <div class="icon"><component :is="icon" :size="24" /></div>
      <div class="title">
        <p class="overline">{{ item.category }} · {{ item.markerCode }}</p>
        <h3>{{ item.name }}</h3>
        <p class="cond" :class="cond.tone"><span class="dot" />{{ cond.label }}</p>
      </div>
      <button
        type="button"
        class="icon-btn"
        :class="{ active: pinned }"
        :aria-label="pinned ? 'Lepas kunci kartu' : 'Kunci kartu'"
        @click="$emit('togglePin')"
      >
        <Lock v-if="pinned" :size="16" />
        <LockOpen v-else :size="16" />
      </button>
      <button type="button" class="icon-btn" aria-label="Tutup" @click="$emit('close')">
        <X :size="18" />
      </button>
    </header>

    <div class="body">
      <section>
        <p class="overline subtle">Spesifikasi</p>
        <div class="grid">
          <div v-for="s in item.specs" :key="s.label" class="spec">
            <span class="muted">{{ s.label }}</span>
            <strong>{{ s.value }}</strong>
          </div>
        </div>
      </section>

      <section>
        <p class="overline subtle">Lokasi</p>
        <div class="room">
          <MapPin :size="20" class="gold" />
          <div>
            <strong>{{ item.room.name }}</strong>
            <p class="muted">
              {{ item.room.code }} · {{ item.room.building }}, {{ item.room.floor }}
              <template v-if="item.room.capacity"> · {{ item.room.capacity }} kursi</template>
            </p>
            <p v-if="item.room.pic" class="muted">PJ: {{ item.room.pic }}</p>
          </div>
        </div>
      </section>

      <section v-if="item.lastMaintenance || item.notes">
        <p v-if="item.lastMaintenance" class="muted">
          Perawatan terakhir: {{ formatDate(item.lastMaintenance) }}
        </p>
        <p v-if="item.notes" class="note" :class="cond.tone">{{ item.notes }}</p>
      </section>
    </div>
  </article>
</template>

<style scoped>
.card {
  max-height: min(420px, 60vh);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 24px;
  background: rgba(11, 53, 41, 0.94);
  border: 1px solid var(--ar-border);
  color: var(--ar-text);
  animation: rise 260ms cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.head { display: flex; align-items: center; gap: 12px; }
.title { flex: 1; min-width: 0; }
h3 {
  margin: 0;
  font-family: 'Manrope', 'Segoe UI', sans-serif;
  font-size: 17px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.icon {
  width: 48px;
  height: 48px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 16px;
  color: var(--ar-gold);
  background: rgba(214, 180, 106, 0.14);
}
.icon-btn {
  width: 34px;
  height: 34px;
  flex: none;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  color: var(--ar-text);
  background: var(--ar-raised);
}
.icon-btn.active { background: var(--ar-gold); color: var(--ar-bg); }
.overline {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: var(--ar-gold);
}
.title .overline { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.overline.subtle { color: var(--ar-subtle); margin-bottom: 8px; }
.cond { margin: 0; display: flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 500; }
.dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.ok { color: #2fb37a; }
.warn { color: #f08a3c; }
.bad { color: #e0554f; }
.body { overflow-y: auto; display: flex; flex-direction: column; gap: 16px; }
section p { margin: 0; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.spec, .room, .note {
  padding: 12px;
  border-radius: 12px;
  background: var(--ar-raised);
}
.spec { display: flex; flex-direction: column; gap: 2px; font-size: 15px; }
.spec strong, .room strong { font-weight: 600; }
.room { display: flex; gap: 12px; }
.gold { color: var(--ar-gold); flex: none; }
.muted { color: var(--ar-muted); font-size: 13px; }
.note { margin-top: 8px !important; border-left: 3px solid; font-size: 13px; color: var(--ar-text); }
.note.ok { border-left-color: #2fb37a; }
.note.warn { border-left-color: #f08a3c; }
.note.bad { border-left-color: #e0554f; }
@keyframes rise {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: none; }
}
</style>
