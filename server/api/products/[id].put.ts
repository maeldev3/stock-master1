// server/api/products/[id].put.ts
export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')
  const body = await readBody(event)
  const storage = useStorage('db')

  const raw = await storage.getItem('products')
  const products = raw ? JSON.parse(raw as string) : []
  const idx = products.findIndex((p: any) => p.id === id)

  if (idx === -1) throw createError({ statusCode: 404, message: 'Produit introuvable' })

  const oldStock = products[idx].stock
  products[idx] = { ...products[idx], ...body, id }
  await storage.setItem('products', JSON.stringify(products))

  // Log mouvement si stock changé
  if (body.stock !== undefined && parseInt(body.stock) !== oldStock) {
    const diff = parseInt(body.stock) - oldStock
    const rawMov = await storage.getItem('movements')
    const movements = rawMov ? JSON.parse(rawMov as string) : []
    const movIdRaw = await storage.getItem('nextMovementId')
    const movId = parseInt(movIdRaw as string || '1')
    movements.unshift({
      id: movId,
      type: diff > 0 ? 'Entrée' : 'Sortie',
      product: products[idx].name,
      sku: products[idx].sku,
      supplier: products[idx].supplier,
      ref: 'Ajustement stock',
      qty: diff,
      status: 'Validé',
      date: new Date().toISOString()
    })
    await storage.setItem('movements', JSON.stringify(movements))
    await storage.setItem('nextMovementId', String(movId + 1))
  }

  return products[idx]
})
