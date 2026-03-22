// composables/useStock.ts
export interface Product {
  id: number
  sku: string
  name: string
  category: string
  supplier: string
  stock: number
  threshold: number
  buyPrice: number
  sellPrice: number
  location: string
  unit: string
  description: string
  createdAt: string
}

export interface Supplier {
  id: number
  name: string
  category: string
  city: string
  icon: string
  status: string
  products: number
  delivery: string
  orders12m: number
  totalAmount: number
}

export interface Movement {
  id: number
  type: string
  product: string
  sku: string
  supplier: string
  ref: string
  qty: number
  status: string
  date: string
}

const products = ref<Product[]>([])
const suppliers = ref<Supplier[]>([])
const movements = ref<Movement[]>([])
const stats = ref<any>({})
const loading = ref(false)

export function useStock() {
  const { add: toast } = useToast()

  async function fetchAll() {
    loading.value = true
    try {
      const [p, s, m, st] = await Promise.all([
        $fetch<Product[]>('/api/products'),
        $fetch<Supplier[]>('/api/suppliers'),
        $fetch<Movement[]>('/api/movements'),
        $fetch<any>('/api/stats')
      ])
      products.value = p
      suppliers.value = s
      movements.value = m
      stats.value = st
    } finally {
      loading.value = false
    }
  }

  async function createProduct(data: Partial<Product>) {
    try {
      const product = await $fetch<Product>('/api/products', { method: 'POST', body: data })
      products.value.push(product)
      await refreshStats()
      toast(`Produit "${product.name}" créé avec succès !`, 'success')
      return product
    } catch (e: any) {
      toast(e.data?.message || 'Erreur lors de la création', 'error')
      throw e
    }
  }

  async function updateProduct(id: number, data: Partial<Product>) {
    try {
      const product = await $fetch<Product>(`/api/products/${id}`, { method: 'PUT', body: data })
      const idx = products.value.findIndex(p => p.id === id)
      if (idx !== -1) products.value[idx] = product
      await refreshStats()
      toast(`Produit mis à jour`, 'success')
      return product
    } catch (e: any) {
      toast(e.data?.message || 'Erreur lors de la mise à jour', 'error')
      throw e
    }
  }

  async function deleteProduct(id: number) {
    try {
      await $fetch(`/api/products/${id}`, { method: 'DELETE' })
      products.value = products.value.filter(p => p.id !== id)
      await refreshStats()
      toast('Produit supprimé', 'info')
    } catch (e: any) {
      toast(e.data?.message || 'Erreur lors de la suppression', 'error')
      throw e
    }
  }

  async function createSupplier(data: Partial<Supplier>) {
    try {
      const supplier = await $fetch<Supplier>('/api/suppliers', { method: 'POST', body: data })
      suppliers.value.push(supplier)
      toast(`Fournisseur "${supplier.name}" ajouté !`, 'success')
      return supplier
    } catch (e: any) {
      toast(e.data?.message || 'Erreur', 'error')
      throw e
    }
  }

  async function createMovement(data: { type: string; sku: string; qty: number; supplier?: string; ref?: string }) {
    try {
      const res = await $fetch<{ movement: Movement; updatedProduct: Product }>('/api/movements', { method: 'POST', body: data })
      movements.value.unshift(res.movement)
      const idx = products.value.findIndex(p => p.sku === data.sku)
      if (idx !== -1) products.value[idx] = res.updatedProduct
      await refreshStats()
      toast(`Mouvement enregistré — stock mis à jour`, 'success')
      return res
    } catch (e: any) {
      toast(e.data?.message || 'Erreur lors du mouvement', 'error')
      throw e
    }
  }

  async function refreshStats() {
    stats.value = await $fetch('/api/stats')
  }

  // Computed helpers
  const criticalProducts = computed(() => products.value.filter(p => p.stock <= p.threshold))
  const stockStatus = (p: Product) => {
    if (p.stock === 0) return { label: '✕ Rupture', cls: 'badge-red' }
    if (p.stock <= p.threshold) return { label: '⚠ Stock bas', cls: 'badge-amber' }
    return { label: '● En stock', cls: 'badge-green' }
  }
  const stockColor = (p: Product) => {
    if (p.stock === 0) return 'var(--red)'
    if (p.stock <= p.threshold) return 'var(--amber)'
    return 'var(--green)'
  }
  const stockPct = (p: Product) => Math.min(100, Math.round((p.stock / Math.max(p.stock, p.threshold * 3)) * 100))
  const fmtPrice = (v: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v)
  const fmtDate = (d: string) => {
    const dt = new Date(d)
    return dt.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  }

  return {
    products, suppliers, movements, stats, loading,
    fetchAll, createProduct, updateProduct, deleteProduct,
    createSupplier, createMovement, refreshStats,
    criticalProducts, stockStatus, stockColor, stockPct, fmtPrice, fmtDate
  }
}
