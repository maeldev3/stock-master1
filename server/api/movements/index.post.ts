// server/api/movements/index.post.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const storage = useStorage('db')

  if (!body.type || !body.sku || !body.qty) {
    throw createError({ statusCode: 400, message: 'Champs obligatoires manquants' })
  }

  // Mettre à jour le stock du produit
  const rawProducts = await storage.getItem('products')
  const products = rawProducts ? JSON.parse(rawProducts as string) : []
  const prodIdx = products.findIndex((p: any) => p.sku === body.sku)

  if (prodIdx === -1) throw createError({ statusCode: 404, message: 'Produit SKU introuvable' })

  const qty = parseInt(body.qty)
  if (body.type === 'Sortie' && products[prodIdx].stock < Math.abs(qty)) {
    throw createError({ statusCode: 400, message: 'Stock insuffisant pour cette sortie' })
  }

  if (body.type === 'Entrée' || body.type === 'Retour') {
    products[prodIdx].stock += Math.abs(qty)
  } else if (body.type === 'Sortie') {
    products[prodIdx].stock -= Math.abs(qty)
  }
  await storage.setItem('products', JSON.stringify(products))

  // Créer le mouvement
  const rawMov = await storage.getItem('movements')
  const movements = rawMov ? JSON.parse(rawMov as string) : []
  const movIdRaw = await storage.getItem('nextMovementId')
  const id = parseInt(movIdRaw as string || '1')

  const movement = {
    id,
    type: body.type,
    product: products[prodIdx].name,
    sku: body.sku,
    supplier: body.supplier || products[prodIdx].supplier,
    ref: body.ref || '—',
    qty: body.type === 'Sortie' ? -Math.abs(qty) : Math.abs(qty),
    status: 'Validé',
    date: new Date().toISOString()
  }

  movements.unshift(movement)
  await storage.setItem('movements', JSON.stringify(movements))
  await storage.setItem('nextMovementId', String(id + 1))

  return { movement, updatedProduct: products[prodIdx] }
})
