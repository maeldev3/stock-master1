// server/api/stats/index.get.ts
export default defineEventHandler(async () => {
  const storage = useStorage('db')

  const rawProducts = await storage.getItem('products')
  const rawMovements = await storage.getItem('movements')
  const rawSuppliers = await storage.getItem('suppliers')

  const products = rawProducts ? JSON.parse(rawProducts as string) : []
  const movements = rawMovements ? JSON.parse(rawMovements as string) : []
  const suppliers = rawSuppliers ? JSON.parse(rawSuppliers as string) : []

  const totalStock = products.reduce((sum: number, p: any) => sum + p.stock, 0)
  const totalValue = products.reduce((sum: number, p: any) => sum + (p.stock * p.sellPrice), 0)
  const activeSuppliers = suppliers.filter((s: any) => s.status === 'Actif').length
  const lowStock = products.filter((p: any) => p.stock <= p.threshold).length
  const outOfStock = products.filter((p: any) => p.stock === 0).length

  // Entrées/sorties du mois
  const thisMonth = new Date()
  const monthMovements = movements.filter((m: any) => {
    const d = new Date(m.date)
    return d.getMonth() === thisMonth.getMonth() && d.getFullYear() === thisMonth.getFullYear()
  })
  const totalIn = monthMovements.filter((m: any) => m.type === 'Entrée' || m.type === 'Retour').reduce((s: number, m: any) => s + Math.abs(m.qty), 0)
  const totalOut = monthMovements.filter((m: any) => m.type === 'Sortie').reduce((s: number, m: any) => s + Math.abs(m.qty), 0)

  return {
    totalStock,
    totalValue: Math.round(totalValue),
    totalProducts: products.length,
    activeSuppliers,
    lowStock,
    outOfStock,
    totalIn,
    totalOut,
    movementsCount: movements.length,
    recentMovements: movements.slice(0, 6)
  }
})
