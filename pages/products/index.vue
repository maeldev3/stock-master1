<template>
  <div>
    <!-- Filter bar -->
    <div class="filter-bar">
      <button
        v-for="f in filters"
        :key="f.key"
        class="badge"
        :class="activeFilter === f.key ? 'badge-blue' : ''"
        style="cursor:pointer;padding:.4rem 1rem;font-size:.78rem"
        :style="activeFilter !== f.key ? 'background:var(--surface2);color:var(--muted)' : ''"
        @click="activeFilter = f.key"
      >
        {{ f.label }} ({{ f.count }})
      </button>
      <div style="margin-left:auto;display:flex;gap:.5rem">
        <input
          v-model="search"
          class="form-input"
          style="width:220px;padding:.4rem .8rem;font-size:.82rem"
          placeholder="🔍 Rechercher…"
        />
        <NuxtLink to="/products/new">
          <button class="btn btn-cyan">+ Ajouter</button>
        </NuxtLink>
      </div>
    </div>

    <div class="card">
      <div class="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th>Réf.</th><th>Produit</th><th>Catégorie</th><th>Fournisseur</th>
              <th>Stock</th><th>Seuil</th><th>P.U. HT</th><th>Valeur stock</th><th>Statut</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="10" style="text-align:center;padding:2rem;color:var(--muted)">Chargement…</td>
            </tr>
            <tr v-else-if="filteredProducts.length === 0">
              <td colspan="10" style="text-align:center;padding:2rem;color:var(--muted)">Aucun produit trouvé</td>
            </tr>
            <tr v-for="p in filteredProducts" :key="p.id">
              <td><span style="font-family:'IBM Plex Mono';font-size:.72rem;color:var(--muted)">{{ p.sku }}</span></td>
              <td>
                <strong>{{ p.name }}</strong>
                <div v-if="p.location" style="font-size:.72rem;color:var(--muted)">📍 {{ p.location }}</div>
              </td>
              <td>
                <span class="badge" :class="catBadge(p.category)">{{ p.category }}</span>
              </td>
              <td style="font-size:.83rem">{{ p.supplier }}</td>
              <td>
                <strong :style="`color:${stockColor(p)}`">{{ p.stock }}</strong>
                <div class="stock-bar" style="margin-top:4px">
                  <div class="stock-fill" :style="`width:${stockPct(p)}%;background:${stockColor(p)}`"></div>
                </div>
              </td>
              <td style="color:var(--muted)">{{ p.threshold }}</td>
              <td style="font-family:'IBM Plex Mono';font-size:.82rem">{{ fmtPrice(p.sellPrice) }}</td>
              <td style="font-family:'IBM Plex Mono';font-size:.82rem;color:var(--cyan)">
                {{ fmtPrice(p.stock * p.sellPrice) }}
              </td>
              <td><span class="badge" :class="stockStatus(p).cls">{{ stockStatus(p).label }}</span></td>
              <td>
                <button
                  class="btn btn-ghost btn-sm"
                  :class="p.stock <= p.threshold ? 'btn-cyan' : ''"
                  @click="openEdit(p)"
                >
                  {{ p.stock <= p.threshold ? 'Commander' : 'Éditer' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer stat -->
      <div style="padding:.75rem 1.2rem;border-top:1px solid var(--border);display:flex;gap:2rem;font-size:.78rem;color:var(--muted)">
        <span>Total : <strong style="color:var(--text)">{{ filteredProducts.length }} produits</strong></span>
        <span>Valeur totale : <strong style="color:var(--cyan)">{{ fmtPrice(totalValue) }}</strong></span>
      </div>
    </div>

    <ProductEditModal
      v-if="editProduct"
      :product="editProduct"
      @close="editProduct = null"
      @saved="editProduct = null"
      @delete="onDelete"
    />
  </div>
</template>

<script setup lang="ts">
import type { Product } from '~/composables/useStock'

const route = useRoute()
const { products, loading, stockStatus, stockColor, stockPct, fmtPrice, deleteProduct } = useStock()
const search = ref((route.query.q as string) || '')
const activeFilter = ref('all')
const editProduct = ref<Product | null>(null)

function openEdit(p: Product) { editProduct.value = { ...p } }

const filters = computed(() => [
  { key: 'all', label: 'Tous', count: products.value.length },
  { key: 'ok', label: 'En stock', count: products.value.filter(p => p.stock > p.threshold).length },
  { key: 'low', label: 'Stock bas', count: products.value.filter(p => p.stock > 0 && p.stock <= p.threshold).length },
  { key: 'out', label: 'Rupture', count: products.value.filter(p => p.stock === 0).length },
])

const filteredProducts = computed(() => {
  let list = products.value
  if (activeFilter.value === 'ok') list = list.filter(p => p.stock > p.threshold)
  else if (activeFilter.value === 'low') list = list.filter(p => p.stock > 0 && p.stock <= p.threshold)
  else if (activeFilter.value === 'out') list = list.filter(p => p.stock === 0)
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.supplier.toLowerCase().includes(q))
  }
  return list
})

const totalValue = computed(() => filteredProducts.value.reduce((s, p) => s + p.stock * p.sellPrice, 0))

function catBadge(cat: string) {
  const m: Record<string, string> = { 'Informatique': 'badge-blue', 'Électronique': 'badge-purple', 'Accessoires': 'badge-green', 'Stockage': 'badge-amber' }
  return m[cat] || 'badge-blue'
}

async function onDelete(id: number) {
  await deleteProduct(id)
  editProduct.value = null
}
</script>
