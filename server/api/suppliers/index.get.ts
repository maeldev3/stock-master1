// server/api/suppliers/index.get.ts
export default defineEventHandler(async () => {
  const storage = useStorage('db')
  const raw = await storage.getItem('suppliers')
  return raw ? JSON.parse(raw as string) : []
})
