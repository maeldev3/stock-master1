<template>
  <div>
    <div style="margin-bottom:1.5rem">
      <h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;font-weight:800">Statistiques des ventes</h2>
      <p style="color:var(--muted);font-size:.85rem;margin-top:.25rem">Analyse des performances · Données en temps réel</p>
    </div>

    <div class="kpi-grid" style="margin-bottom:1.5rem">
      <div class="kpi c1"><span class="kpi-icon">💰</span><div class="kpi-val">{{ fmtK(stats.totalValue) }}</div><div class="kpi-label">Valeur stock totale</div><div class="kpi-delta up">+18.4%</div></div>
      <div class="kpi c2"><span class="kpi-icon">📦</span><div class="kpi-val">{{ stats.totalStock?.toLocaleString('fr') ?? '…' }}</div><div class="kpi-label">Unités en stock</div><div class="kpi-delta up">+9.2%</div></div>
      <div class="kpi c3"><span class="kpi-icon">🔄</span><div class="kpi-val">{{ stats.totalProducts ?? '…' }}</div><div class="kpi-label">Références produits</div><div class="kpi-delta up">actives</div></div>
      <div class="kpi c4"><span class="kpi-icon">📉</span><div class="kpi-val">{{ stats.lowStock ?? '…' }}</div><div class="kpi-label">Alertes stock bas</div><div class="kpi-delta" :class="stats.lowStock > 0 ? 'down' : 'up'">{{ stats.lowStock > 0 ? '⚠ Attention' : '✓ OK' }}</div></div>
    </div>

    <div class="grid-2">
      <!-- Graphe barres mouvements -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">Mouvements par type</div>
          <span class="badge badge-blue">Cette session</span>
        </div>
        <div class="chart-area" style="height:180px;padding-bottom:0">
          <div v-for="(bar, label) in chartBars" :key="label" class="chart-col">
            <div class="chart-bar" :style="`height:${bar.pct}%;background:${bar.color}`"></div>
            <div class="chart-lbl" :style="bar.pct === maxPct ? `color:${bar.color}` : ''">{{ label }}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;padding:.75rem 1.4rem;border-top:1px solid var(--border)">
          <span style="font-size:.78rem;color:var(--muted)">Total mouvements : <strong style="color:var(--text)">{{ movements.length }}</strong></span>
          <span style="font-size:.78rem;color:var(--green)">↑ Base de données active</span>
        </div>
      </div>

      <!-- Top produits par valeur -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">Top produits par valeur stock</div>
          <span class="card-tag">En temps réel</span>
        </div>
        <div v-for="(p, i) in topProducts" :key="p.id" class="top-row">
          <div class="top-num">0{{ i + 1 }}</div>
          <div class="top-name">{{ p.name }}</div>
          <div class="top-bar-wrap">
            <div class="top-bar" :style="`width:${Math.round(p.stock * p.sellPrice / maxVal * 100)}%`"></div>
          </div>
          <div class="top-val">{{ fmtK(p.stock * p.sellPrice) }}</div>
        </div>
      </div>
    </div>

    <!-- Analyse par catégorie -->
    <div class="card">
      <div class="card-head"><div class="card-title">Analyse par catégorie</div><span class="card-tag">Données en temps réel</span></div>
      <div class="tbl-wrap">
        <table>
          <thead>
            <tr><th>Catégorie</th><th>Produits</th><th>Stock total</th><th>Valeur stock</th><th>Prix moyen</th><th>Marge moy.</th></tr>
          </thead>
          <tbody>
            <tr v-for="cat in categoryStats" :key="cat.name">
              <td><span class="badge" :class="catBadge(cat.name)">{{ cat.name }}</span></td>
              <td>{{ cat.count }}</td>
              <td><strong>{{ cat.stock }}</strong> u.</td>
              <td style="font-family:'IBM Plex Mono';font-size:.82rem;color:var(--cyan)">{{ fmtPrice(cat.value) }}</td>
              <td style="font-family:'IBM Plex Mono';font-size:.82rem">{{ fmtPrice(cat.avgPrice) }}</td>
              <td style="color:var(--green);font-family:'IBM Plex Mono';font-size:.82rem">{{ cat.margin }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { products, movements, stats, fmtPrice } = useStock()

function fmtK(v: number) {
  if (!v) return '…'
  return v >= 1000 ? (v / 1000).toFixed(0) + 'k€' : v + '€'
}

function catBadge(cat: string) {
  const m: Record<string, string> = { 'Informatique': 'badge-blue', 'Électronique': 'badge-purple', 'Accessoires': 'badge-green', 'Stockage': 'badge-amber' }
  return m[cat] || 'badge-blue'
}

const topProducts = computed(() =>
  [...products.value].sort((a, b) => (b.stock * b.sellPrice) - (a.stock * a.sellPrice)).slice(0, 5)
)
const maxVal = computed(() => Math.max(...topProducts.value.map(p => p.stock * p.sellPrice), 1))

const chartBars = computed(() => {
  const types = { 'Entrée': 0, 'Sortie': 0, 'Retour': 0, 'Transfert': 0, 'Alerte': 0 }
  movements.value.forEach(m => { if (types[m.type as keyof typeof types] !== undefined) types[m.type as keyof typeof types]++ })
  const colors: Record<string, string> = { 'Entrée': 'linear-gradient(180deg,var(--green),rgba(34,211,160,.3))', 'Sortie': 'linear-gradient(180deg,var(--red),rgba(255,77,109,.3))', 'Retour': 'linear-gradient(180deg,var(--cyan),rgba(0,212,255,.3))', 'Transfert': 'linear-gradient(180deg,var(--purple),rgba(167,139,250,.3))', 'Alerte': 'linear-gradient(180deg,var(--amber),rgba(251,191,36,.3))' }
  const max = Math.max(...Object.values(types), 1)
  return Object.fromEntries(Object.entries(types).map(([k, v]) => [k, { pct: Math.round(v / max * 100), color: colors[k], count: v }]))
})
const maxPct = computed(() => Math.max(...Object.values(chartBars.value).map((b: any) => b.pct)))

const categoryStats = computed(() => {
  const cats: Record<string, any> = {}
  products.value.forEach(p => {
    if (!cats[p.category]) cats[p.category] = { name: p.category, count: 0, stock: 0, value: 0, totalBuy: 0, totalSell: 0 }
    cats[p.category].count++
    cats[p.category].stock += p.stock
    cats[p.category].value += p.stock * p.sellPrice
    cats[p.category].totalBuy += p.buyPrice
    cats[p.category].totalSell += p.sellPrice
  })
  return Object.values(cats).map(c => ({
    ...c,
    avgPrice: c.count > 0 ? Math.round(c.totalSell / c.count) : 0,
    margin: c.totalSell > 0 ? ((c.totalSell - c.totalBuy) / c.totalSell * 100).toFixed(1) : '0.0'
  }))
})
</script>
