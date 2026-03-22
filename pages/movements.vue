<template>
  <div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem">
      <div>
        <h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;font-weight:800">Mouvements de stock</h2>
        <p style="color:var(--muted);font-size:.85rem;margin-top:.25rem">
          {{ movements.length }} mouvements totaux · {{ pendingCount }} en attente de validation
        </p>
      </div>
      <div style="display:flex;gap:.75rem">
        <select v-model="typeFilter" class="form-select" style="font-size:.82rem;padding:.45rem .8rem">
          <option value="">Tous les types</option>
          <option>Entrée</option><option>Sortie</option><option>Retour</option><option>Transfert</option>
        </select>
        <button class="btn btn-cyan" @click="showModal = true">+ Nouveau mouvement</button>
      </div>
    </div>

    <div class="grid-2">
      <!-- Journal -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">Journal temps réel</div>
          <span class="card-tag" style="color:var(--green)">● Live</span>
        </div>
        <div class="timeline">
          <div v-if="filteredMovements.length === 0" style="padding:2rem;text-align:center;color:var(--muted)">
            Aucun mouvement
          </div>
          <div v-for="m in filteredMovements" :key="m.id" class="t-item">
            <div class="t-dot" :style="`background:${movColor(m.type)}`"></div>
            <div class="t-body">
              <div class="t-title">{{ m.type }} · {{ m.product }}</div>
              <div class="t-sub">{{ m.sku }} · {{ m.supplier }} · {{ m.ref }}</div>
            </div>
            <div class="t-qty" :style="`color:${movColor(m.type)}`">
              {{ m.qty > 0 ? '+' : '' }}{{ m.qty }}
            </div>
            <div class="t-time">{{ fmtDate(m.date) }}</div>
          </div>
        </div>
      </div>

      <!-- Résumé + En attente -->
      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <div class="card-head"><div class="card-title">Résumé du mois</div></div>
          <div class="stat-row">
            <div class="stat-icon" style="background:rgba(34,211,160,.1)">📥</div>
            <div class="stat-row-info">
              <div class="stat-row-label">Total entrées</div>
              <div class="stat-row-sub">{{ monthIn.count }} mouvements</div>
            </div>
            <div class="stat-row-val" style="color:var(--green)">+{{ monthIn.total }}</div>
          </div>
          <div class="stat-row">
            <div class="stat-icon" style="background:rgba(255,77,109,.1)">📤</div>
            <div class="stat-row-info">
              <div class="stat-row-label">Total sorties</div>
              <div class="stat-row-sub">{{ monthOut.count }} mouvements</div>
            </div>
            <div class="stat-row-val" style="color:var(--red)">−{{ monthOut.total }}</div>
          </div>
          <div class="stat-row">
            <div class="stat-icon" style="background:rgba(0,212,255,.1)">🔄</div>
            <div class="stat-row-info">
              <div class="stat-row-label">Retours</div>
              <div class="stat-row-sub">{{ monthReturn.count }} mouvements</div>
            </div>
            <div class="stat-row-val" style="color:var(--cyan)">+{{ monthReturn.total }}</div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div class="card-title">En attente validation</div>
            <span class="badge badge-amber">{{ pendingCount }}</span>
          </div>
          <div style="padding:1rem 1.2rem;display:flex;flex-direction:column;gap:.7rem">
            <div v-if="pendingMovements.length === 0" style="color:var(--muted);font-size:.83rem;text-align:center;padding:.5rem">
              ✓ Aucun en attente
            </div>
            <div
              v-for="m in pendingMovements"
              :key="m.id"
              style="display:flex;justify-content:space-between;align-items:center;padding:.7rem;background:var(--surface2);border-radius:8px"
            >
              <div>
                <div style="font-size:.85rem;font-weight:600">{{ m.type }} · {{ m.product }}</div>
                <div style="font-size:.75rem;color:var(--muted)">{{ m.sku }} · {{ Math.abs(m.qty) }} unités</div>
              </div>
              <div style="display:flex;gap:.4rem">
                <button class="btn btn-cyan" style="padding:.3rem .6rem;font-size:.75rem">✓</button>
                <button class="btn btn-ghost" style="padding:.3rem .6rem;font-size:.75rem;color:var(--red)">✕</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <MovementModal v-if="showModal" @close="showModal = false" @saved="showModal = false" />
  </div>
</template>

<script setup lang="ts">
const { movements, fmtDate } = useStock()
const showModal = ref(false)
const typeFilter = ref('')

const filteredMovements = computed(() => {
  if (!typeFilter.value) return movements.value
  return movements.value.filter(m => m.type === typeFilter.value)
})

const pendingMovements = computed(() => movements.value.filter(m => m.status === 'En attente'))
const pendingCount = computed(() => pendingMovements.value.length)

function movColor(type: string) {
  if (type === 'Entrée') return 'var(--green)'
  if (type === 'Sortie') return 'var(--red)'
  if (type === 'Retour') return 'var(--cyan)'
  if (type === 'Alerte') return 'var(--amber)'
  return 'var(--purple)'
}

const now = new Date()
const monthMovements = computed(() => movements.value.filter(m => {
  const d = new Date(m.date)
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
}))

const monthIn = computed(() => ({
  count: monthMovements.value.filter(m => m.type === 'Entrée').length,
  total: monthMovements.value.filter(m => m.type === 'Entrée').reduce((s, m) => s + m.qty, 0)
}))
const monthOut = computed(() => ({
  count: monthMovements.value.filter(m => m.type === 'Sortie').length,
  total: monthMovements.value.filter(m => m.type === 'Sortie').reduce((s, m) => s + Math.abs(m.qty), 0)
}))
const monthReturn = computed(() => ({
  count: monthMovements.value.filter(m => m.type === 'Retour').length,
  total: monthMovements.value.filter(m => m.type === 'Retour').reduce((s, m) => s + m.qty, 0)
}))
</script>
