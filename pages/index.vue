<template>
  <div>
    <!-- Alert critique -->
    <div v-if="showAlert && criticalProducts.length > 0" class="alert-banner">
      <span>⚠️</span>
      <div>
        <strong>{{ criticalProducts.length }} produit(s) en rupture imminente</strong><br />
        <span style="color:var(--muted);font-size:.8rem">
          {{ criticalProducts.slice(0, 3).map(p => p.name).join(', ') }}
          {{ criticalProducts.length > 3 ? `et ${criticalProducts.length - 3} autres…` : '' }}
          — seuil critique atteint
        </span>
      </div>
      <span class="alert-close" @click="showAlert = false">✕</span>
    </div>

    <!-- KPIs -->
    <div class="kpi-grid">
      <div class="kpi c1">
        <span class="kpi-icon">📦</span>
        <div class="kpi-val">{{ stats.totalStock?.toLocaleString('fr') ?? '…' }}</div>
        <div class="kpi-label">Produits en stock</div>
        <div class="kpi-delta up">+5.2%</div>
      </div>
      <div class="kpi c2">
        <span class="kpi-icon">💶</span>
        <div class="kpi-val">{{ fmtK(stats.totalValue) }}</div>
        <div class="kpi-label">Valeur totale stock</div>
        <div class="kpi-delta up">+12.1%</div>
      </div>
      <div class="kpi c3">
        <span class="kpi-icon">🏭</span>
        <div class="kpi-val">{{ stats.activeSuppliers ?? '…' }}</div>
        <div class="kpi-label">Fournisseurs actifs</div>
        <div class="kpi-delta up">+2</div>
      </div>
      <div class="kpi c4">
        <span class="kpi-icon">🚨</span>
        <div class="kpi-val">{{ stats.lowStock ?? '…' }}</div>
        <div class="kpi-label">Alertes stock bas</div>
        <div class="kpi-delta down" v-if="stats.lowStock > 0">⚠ Attention</div>
        <div class="kpi-delta up" v-else>✓ OK</div>
      </div>
    </div>

    <div class="grid-3-1">
      <!-- Table mouvements récents -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">Mouvements récents</div>
          <span class="card-tag">Aujourd'hui · {{ stats.totalIn ?? 0 }} entrées</span>
        </div>
        <div class="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Produit</th><th>Type</th><th>Qté</th><th>Référence</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in stats.recentMovements" :key="m.id">
                <td>
                  <strong>{{ m.product }}</strong><br />
                  <span style="font-family:'IBM Plex Mono';font-size:.72rem;color:var(--muted)">{{ m.sku }}</span>
                </td>
                <td>
                  <span class="badge" :class="movBadge(m.type)">{{ m.type }}</span>
                </td>
                <td>
                  <strong :style="`color:${m.qty > 0 ? 'var(--green)' : 'var(--red)'}`">
                    {{ m.qty > 0 ? '+' : '' }}{{ m.qty }}
                  </strong>
                </td>
                <td style="font-size:.78rem;color:var(--muted)">{{ m.ref }}</td>
                <td style="font-family:'IBM Plex Mono';font-size:.72rem;color:var(--muted)">{{ fmtDate(m.date) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Donut catégories -->
      <div class="card">
        <div class="card-head"><div class="card-title">Par catégorie</div></div>
        <div class="donut-wrap">
          <svg class="donut-svg" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="35" fill="none" stroke="var(--surface2)" stroke-width="14"/>
            <circle v-for="seg in donutSegments" :key="seg.label"
              cx="50" cy="50" r="35" fill="none"
              :stroke="seg.color" stroke-width="14"
              :stroke-dasharray="`${seg.dash} ${220 - seg.dash}`"
              :stroke-dashoffset="seg.offset"
              stroke-linecap="round" />
          </svg>
          <div class="donut-legend">
            <div v-for="seg in donutSegments" :key="seg.label" class="donut-item">
              <div>
                <span class="donut-dot" :style="`background:${seg.color}`"></span>
                {{ seg.label }}
              </div>
              <span class="donut-pct">{{ seg.pct }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Produits critiques -->
    <div v-if="criticalProducts.length > 0" class="card" style="margin-bottom:1.5rem">
      <div class="card-head">
        <div class="card-title">🚨 Produits critiques à commander</div>
        <NuxtLink to="/products" style="font-size:.78rem;color:var(--cyan)">Voir tous →</NuxtLink>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>SKU</th><th>Produit</th><th>Stock</th><th>Seuil</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="p in criticalProducts.slice(0, 5)" :key="p.id">
              <td><span style="font-family:'IBM Plex Mono';font-size:.72rem;color:var(--muted)">{{ p.sku }}</span></td>
              <td><strong>{{ p.name }}</strong></td>
              <td><strong :style="`color:${stockColor(p)}`">{{ p.stock }}</strong></td>
              <td>{{ p.threshold }}</td>
              <td><span class="badge" :class="stockStatus(p).cls">{{ stockStatus(p).label }}</span></td>
              <td>
                <button class="btn btn-cyan btn-sm" @click="openMovement(p.sku)">+ Entrée</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <MovementModal v-if="showMovement" @close="showMovement = false" @saved="showMovement = false" />
</template>

<script setup lang="ts">
const { stats, criticalProducts, fmtDate, stockStatus, stockColor } = useStock()
const { products } = useStock()
const showAlert = ref(true)
const showMovement = ref(false)
const selectedSku = ref('')

function openMovement(sku: string) {
  selectedSku.value = sku
  showMovement.value = true
}

function fmtK(v: number) {
  if (!v) return '…'
  return v >= 1000 ? Math.round(v / 1000) + 'k€' : v + '€'
}

function movBadge(type: string) {
  if (type === 'Entrée') return 'badge-green'
  if (type === 'Sortie') return 'badge-red'
  if (type === 'Retour') return 'badge-blue'
  return 'badge-amber'
}

// Donut segments
const donutSegments = computed(() => {
  const cats: Record<string, number> = {}
  products.value.forEach(p => {
    cats[p.category] = (cats[p.category] || 0) + p.stock
  })
  const total = Object.values(cats).reduce((a, b) => a + b, 0) || 1
  const colors = ['var(--cyan)', 'var(--purple)', 'var(--green)', 'var(--amber)', 'var(--red)']
  const circumference = 220
  let offset = -55
  return Object.entries(cats).map(([label, val], i) => {
    const pct = Math.round(val / total * 100)
    const dash = (val / total) * circumference
    const seg = { label, pct, dash, offset, color: colors[i % colors.length] }
    offset -= dash
    return seg
  })
})
</script>
