<template>
  <nav class="sidebar">
    <div class="sidebar-logo">
      <div class="logo-mark">Stock<span>Master</span></div>
      <div class="logo-sub">v2.4.1 · Production</div>
    </div>

    <div class="nav-section">Principal</div>
    <NuxtLink to="/" class="nav-item" :class="{ active: route.path === '/' }">
      <span class="nav-icon">⬛</span> Dashboard
    </NuxtLink>
    <NuxtLink to="/products" class="nav-item" :class="{ active: route.path.startsWith('/products') }">
      <span class="nav-icon">📦</span> Produits
      <span class="nav-badge">{{ products.length }}</span>
    </NuxtLink>
    <NuxtLink to="/suppliers" class="nav-item" :class="{ active: route.path === '/suppliers' }">
      <span class="nav-icon">🏭</span> Fournisseurs
    </NuxtLink>
    <NuxtLink to="/movements" class="nav-item" :class="{ active: route.path === '/movements' }">
      <span class="nav-icon">↕️</span> Mouvements
      <span v-if="pendingCount > 0" class="nav-badge amber">{{ pendingCount }}</span>
    </NuxtLink>
    <NuxtLink to="/stats" class="nav-item" :class="{ active: route.path === '/stats' }">
      <span class="nav-icon">📊</span> Statistiques
    </NuxtLink>

    <div class="nav-section">Outils</div>
    <NuxtLink to="/products/new" class="nav-item" :class="{ active: route.path === '/products/new' }">
      <span class="nav-icon">➕</span> Ajouter produit
    </NuxtLink>
    <div class="nav-item" style="opacity:.5;cursor:default">
      <span class="nav-icon">⚙️</span> Paramètres
    </div>

    <div class="sidebar-footer">
      <div class="user-chip">
        <div class="user-av">AM</div>
        <div>
          <div class="user-name">Alex Martin</div>
          <div class="user-role">Gestionnaire stock</div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const { products, movements } = useStock()
const pendingCount = computed(() => movements.value.filter(m => m.status === 'En attente').length)
</script>
