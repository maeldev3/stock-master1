// server/api/products/[id].delete.ts
export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')
  const storage = useStorage('db')

  const raw = await storage.getItem('products')
  const products = raw ? JSON.parse(raw as string) : []
  const idx = products.findIndex((p: any) => p.id === id)
  if (idx === -1) throw createError({ statusCode: 404, message: 'Produit introuvable' })

  products.splice(idx, 1)
  await storage.setItem('products', JSON.stringify(products))
  return { success: true }
})
