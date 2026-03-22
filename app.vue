<template>
  <div style="display:flex;min-height:100vh">
    <AppSidebar />
    <div class="main">
      <AppTopbar :title="pageTitle" :path="pagePath" />
      <div class="content">
        <NuxtPage />
      </div>
    </div>
    <ToastContainer />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchAll } = useStock()

onMounted(() => fetchAll())

const pageMap: Record<string, { title: string; path: string }> = {
  '/': { title: 'Dashboard', path: 'Accueil' },
  '/products': { title: 'Gestion produits', path: 'Produits' },
  '/products/new': { title: 'Ajouter produit', path: 'Produits / Ajouter' },
  '/suppliers': { title: 'Fournisseurs', path: 'Fournisseurs' },
  '/movements': { title: 'Mouvements stock', path: 'Mouvements' },
  '/stats': { title: 'Statistiques ventes', path: 'Statistiques' },
}

const pageTitle = computed(() => pageMap[route.path]?.title || 'StockMaster')
const pagePath = computed(() => pageMap[route.path]?.path || route.path)
</script>
