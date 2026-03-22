// server/api/movements/index.get.ts
export default defineEventHandler(async () => {
  const storage = useStorage('db')
  const raw = await storage.getItem('movements')
  return raw ? JSON.parse(raw as string) : []
})
