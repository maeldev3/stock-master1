// server/api/suppliers/index.post.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const storage = useStorage('db')

  if (!body.name || !body.category) {
    throw createError({ statusCode: 400, message: 'Nom et catégorie obligatoires' })
  }

  const raw = await storage.getItem('suppliers')
  const suppliers = raw ? JSON.parse(raw as string) : []
  const idRaw = await storage.getItem('nextSupplierId')
  const id = parseInt(idRaw as string || '1')

  const icons: Record<string, string> = { 'Informatique': '💻', 'Électronique': '🎧', 'Accessoires': '🔧', 'Stockage': '💾' }

  const newSupplier = {
    id,
    name: body.name,
    category: body.category,
    city: body.city || '',
    icon: icons[body.category] || '🏭',
    status: body.status || 'Actif',
    products: 0,
    delivery: body.delivery || 'J+3',
    orders12m: 0,
    totalAmount: 0
  }

  suppliers.push(newSupplier)
  await storage.setItem('suppliers', JSON.stringify(suppliers))
  await storage.setItem('nextSupplierId', String(id + 1))
  return newSupplier
})
