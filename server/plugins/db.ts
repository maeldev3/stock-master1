// server/plugins/db.ts
// Initialise la base de données (fichier JSON via unstorage/fs) au démarrage

export default defineNitroPlugin(async () => {
  const storage = useStorage('db')

  // Seed produits si vide
  const existing = await storage.getItem('products')
  if (!existing) {
    const products = [
      { id: 1, sku: 'SKU-0042', name: 'MacBook Pro 14" M3', category: 'Informatique', supplier: 'AppleDist FR', stock: 78, threshold: 10, buyPrice: 1899, sellPrice: 2499, location: 'A1-B2', unit: 'Pièce', description: 'MacBook Pro 14 pouces avec puce M3', createdAt: new Date().toISOString() },
      { id: 2, sku: 'SKU-0118', name: 'Casque Sony WH-XM5', category: 'Électronique', supplier: 'SonyEurope', stock: 14, threshold: 20, buyPrice: 245, sellPrice: 349, location: 'B3-C1', unit: 'Pièce', description: 'Casque Bluetooth à réduction de bruit', createdAt: new Date().toISOString() },
      { id: 3, sku: 'SKU-0203', name: 'Câble HDMI Pro 2.1', category: 'Accessoires', supplier: 'TechPlus', stock: 3, threshold: 50, buyPrice: 18, sellPrice: 29, location: 'C2-D1', unit: 'Pièce', description: 'Câble HDMI 2.1 haute vitesse 2m', createdAt: new Date().toISOString() },
      { id: 4, sku: 'SKU-0315', name: 'Écran Dell UltraSharp 4K', category: 'Informatique', supplier: 'DellPro', stock: 42, threshold: 5, buyPrice: 599, sellPrice: 799, location: 'A3-B4', unit: 'Pièce', description: 'Moniteur 4K 32" IPS', createdAt: new Date().toISOString() },
      { id: 5, sku: 'SKU-0407', name: 'SSD Samsung 970 EVO 1TB', category: 'Stockage', supplier: 'Samsung EU', stock: 156, threshold: 30, buyPrice: 64, sellPrice: 89, location: 'D2-E1', unit: 'Pièce', description: 'SSD NVMe M.2 1TB', createdAt: new Date().toISOString() },
      { id: 6, sku: 'SKU-0521', name: 'Carte SD 128GB', category: 'Accessoires', supplier: 'Lexar Pro', stock: 5, threshold: 100, buyPrice: 15, sellPrice: 24, location: 'E3-F1', unit: 'Pièce', description: 'Carte mémoire SD UHS-I 128GB', createdAt: new Date().toISOString() },
      { id: 7, sku: 'SKU-0612', name: 'Souris Logitech MX Master 3', category: 'Accessoires', supplier: 'TechPlus', stock: 67, threshold: 15, buyPrice: 65, sellPrice: 99, location: 'F2-G1', unit: 'Pièce', description: 'Souris sans fil ergonomique', createdAt: new Date().toISOString() },
    ]
    await storage.setItem('products', JSON.stringify(products))
    await storage.setItem('nextProductId', '8')
  }

  // Seed fournisseurs si vide
  const existingSuppliers = await storage.getItem('suppliers')
  if (!existingSuppliers) {
    const suppliers = [
      { id: 1, name: 'AppleDist FR', category: 'Informatique', city: 'Paris', icon: '🍎', status: 'Actif', products: 24, delivery: 'J+2', orders12m: 47, totalAmount: 284500 },
      { id: 2, name: 'SonyEurope', category: 'Électronique', city: 'Lyon', icon: '🎧', status: 'Actif', products: 18, delivery: 'J+3', orders12m: 31, totalAmount: 112800 },
      { id: 3, name: 'TechPlus', category: 'Accessoires', city: 'Bordeaux', icon: '🔧', status: 'Révision', products: 52, delivery: 'J+5', orders12m: 22, totalAmount: 38450 },
      { id: 4, name: 'DellPro', category: 'Informatique', city: 'Toulouse', icon: '🖥', status: 'Actif', products: 9, delivery: 'J+4', orders12m: 14, totalAmount: 67200 },
      { id: 5, name: 'Samsung EU', category: 'Stockage', city: 'Marseille', icon: '💾', status: 'Actif', products: 33, delivery: 'J+2', orders12m: 58, totalAmount: 156780 },
      { id: 6, name: 'Lexar Pro', category: 'Accessoires', city: 'Nantes', icon: '📸', status: 'Inactif', products: 7, delivery: 'J+7', orders12m: 4, totalAmount: 9200 },
    ]
    await storage.setItem('suppliers', JSON.stringify(suppliers))
    await storage.setItem('nextSupplierId', '7')
  }

  // Seed mouvements si vide
  const existingMovements = await storage.getItem('movements')
  if (!existingMovements) {
    const movements = [
      { id: 1, type: 'Entrée', product: 'MacBook Pro M3', sku: 'SKU-0042', supplier: 'AppleDist FR', ref: 'BL: 2024-3892', qty: 15, status: 'Validé', date: '2026-03-08T09:42:00' },
      { id: 2, type: 'Sortie', product: 'Casque Sony XM5', sku: 'SKU-0118', supplier: 'Client: TechStore Lyon', ref: 'CMD: 8834', qty: -8, status: 'Validé', date: '2026-03-08T08:15:00' },
      { id: 3, type: 'Alerte', product: 'Câble HDMI Pro', sku: 'SKU-0203', supplier: '—', ref: 'Seuil critique', qty: 3, status: 'Alerte', date: '2026-03-07T17:30:00' },
      { id: 4, type: 'Entrée', product: 'Écran Dell 4K', sku: 'SKU-0315', supplier: 'DellPro', ref: 'BL: 2024-3891', qty: 30, status: 'Validé', date: '2026-03-07T14:00:00' },
      { id: 5, type: 'Retour', product: 'SSD Samsung 1TB', sku: 'SKU-0407', supplier: 'PC Land', ref: 'Défaut produit', qty: 4, status: 'Validé', date: '2026-03-07T11:22:00' },
      { id: 6, type: 'Transfert', product: 'Souris Logitech MX', sku: 'SKU-0612', supplier: 'Entrepôt A → B', ref: '—', qty: 20, status: 'En attente', date: '2026-03-06T16:05:00' },
    ]
    await storage.setItem('movements', JSON.stringify(movements))
    await storage.setItem('nextMovementId', '7')
  }

  console.log('[StockMaster] Base de données initialisée ✓')
})
