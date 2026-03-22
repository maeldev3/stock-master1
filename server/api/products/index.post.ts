// server/api/products/index.post.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const storage = useStorage('db')

  // Validation
  if (!body.name || !body.sku || !body.category || !body.supplier) {
    throw createError({ statusCode: 400, message: 'Champs obligatoires manquants' })
  }

  const raw = await storage.getItem('products')
  const products = raw ? JSON.parse(raw as string) : []

  // Check SKU unique
  if (products.find((p: any) => p.sku === body.sku)) {
    throw createError({ statusCode: 409, message: 'Ce SKU existe déjà' })
  }

  const idRaw = await storage.getItem('nextProductId')
  const id = parseInt(idRaw as string || '1')

  const newProduct = {
    id,
    sku: body.sku,
    name: body.name,
    category: body.category,
    supplier: body.supplier,
    stock: parseInt(body.stock) || 0,
    threshold: parseInt(body.threshold) || 10,
    buyPrice: parseFloat(body.buyPrice) || 0,
    sellPrice: parseFloat(body.sellPrice) || 0,
    location: body.location || '',
    unit: body.unit || 'Pièce',
    description: body.description || '',
    createdAt: new Date().toISOString()
  }

  products.push(newProduct)
  await storage.setItem('products', JSON.stringify(products))
  await storage.setItem('nextProductId', String(id + 1))

  // Enregistrer mouvement d'entrée si stock > 0
  if (newProduct.stock > 0) {
    const rawMov = await storage.getItem('movements')
    const movements = rawMov ? JSON.parse(rawMov as string) : []
    const movIdRaw = await storage.getItem('nextMovementId')
    const movId = parseInt(movIdRaw as string || '1')
    movements.unshift({
      id: movId,
      type: 'Entrée',
      product: newProduct.name,
      sku: newProduct.sku,
      supplier: newProduct.supplier,
      ref: 'Création produit',
      qty: newProduct.stock,
      status: 'Validé',
      date: new Date().toISOString()
    })
    await storage.setItem('movements', JSON.stringify(movements))
    await storage.setItem('nextMovementId', String(movId + 1))
  }

  return newProduct
})
