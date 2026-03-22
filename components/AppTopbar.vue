<template>
  <div class="topbar">
    <div>
      <div class="topbar-title">{{ title }}</div>
      <div class="topbar-path">StockMaster / <span>{{ path }}</span></div>
    </div>
    <div class="topbar-search">
      <span style="color:var(--muted)">🔍</span>
      <input
        v-model="search"
        type="text"
        placeholder="Rechercher produits, fournisseurs…"
        @keyup.enter="doSearch"
      />
    </div>
    <div class="topbar-actions">
      <div class="icon-btn" :title="`${criticalProducts.length} alertes`">
        🔔
        <span v-if="criticalProducts.length > 0" style="position:absolute;top:-4px;right:-4px;background:var(--red);color:#fff;font-size:.55rem;padding:.1rem .3rem;border-radius:999px;font-weight:700">
          {{ criticalProducts.length }}
        </span>
      </div>
      <div class="icon-btn" title="Exporter CSV" @click="exportCSV" style="cursor:pointer">📤</div>
      <NuxtLink to="/products/new">
        <button class="btn btn-cyan">+ Nouveau produit</button>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ title: string; path: string }>()
const route = useRoute()
const router = useRouter()
const { products, criticalProducts } = useStock()
const search = ref('')

function doSearch() {
  if (search.value.trim()) {
    router.push(`/products?q=${encodeURIComponent(search.value.trim())}`)
  }
}

function exportCSV() {
  const headers = ['SKU', 'Nom', 'Catégorie', 'Fournisseur', 'Stock', 'Seuil', 'Prix Achat', 'Prix Vente']
  const rows = products.value.map(p => [p.sku, p.name, p.category, p.supplier, p.stock, p.threshold, p.buyPrice, p.sellPrice])
  const csv = [headers, ...rows].map(r => r.join(';')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `stockmaster_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>
