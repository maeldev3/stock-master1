// server/api/products/index.get.ts
export default defineEventHandler(async () => {
  const storage = useStorage('db')
  const raw = await storage.getItem('products')
  return raw ? JSON.parse(raw as string) : []
})
