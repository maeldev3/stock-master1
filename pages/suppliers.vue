<template>
  <div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem">
      <div>
        <h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;font-weight:800">Fournisseurs</h2>
        <p style="color:var(--muted);font-size:.85rem;margin-top:.25rem">
          {{ suppliers.filter(s => s.status === 'Actif').length }} fournisseurs actifs ·
          {{ suppliers.filter(s => s.status === 'Révision').length }} en révision
        </p>
      </div>
      <button class="btn btn-cyan" @click="showModal = true">+ Nouveau fournisseur</button>
    </div>

    <div class="suppliers-grid">
      <div v-for="s in suppliers" :key="s.id" class="supplier-card">
        <div class="sup-head">
          <div class="sup-av" :style="`background:${supBg(s.status)}`">{{ s.icon }}</div>
          <div>
            <div class="sup-name">{{ s.name }}</div>
            <div class="sup-cat">{{ s.category }} · {{ s.city }}</div>
          </div>
          <span class="badge" :class="statusBadge(s.status)" style="margin-left:auto">{{ s.status }}</span>
        </div>
        <div class="sup-stat"><span class="sup-stat-label">Produits</span><span class="sup-stat-val">{{ s.products }}</span></div>
        <div class="sup-stat"><span class="sup-stat-label">Délai livraison</span><span class="sup-stat-val">{{ s.delivery }}</span></div>
        <div class="sup-stat"><span class="sup-stat-label">Commandes (12M)</span><span class="sup-stat-val" style="color:var(--cyan)">{{ s.orders12m }}</span></div>
        <div class="sup-stat"><span class="sup-stat-label">Montant total</span><span class="sup-stat-val" style="color:var(--green)">{{ fmtPrice(s.totalAmount) }}</span></div>
        <div style="margin-top:1rem;display:flex;gap:.5rem">
          <button class="btn btn-ghost" style="flex:1;font-size:.8rem;padding:.5rem">Détails</button>
          <button class="btn" :class="s.status === 'Inactif' ? 'btn-ghost' : 'btn-cyan'" style="flex:1;font-size:.8rem;padding:.5rem" :disabled="s.status === 'Inactif'">
            Commander
          </button>
        </div>
      </div>
    </div>

    <!-- Modal nouveau fournisseur -->
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal">
        <div class="modal-title">Nouveau fournisseur</div>
        <div class="form-grid" style="padding:0;gap:.9rem">
          <div class="form-group form-full">
            <label class="form-label">Nom *</label>
            <input v-model="newSup.name" type="text" class="form-input" placeholder="ex: TechPro Paris" />
          </div>
          <div class="form-group">
            <label class="form-label">Catégorie *</label>
            <select v-model="newSup.category" class="form-select">
              <option>Informatique</option><option>Électronique</option><option>Accessoires</option><option>Stockage</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Ville</label>
            <input v-model="newSup.city" type="text" class="form-input" placeholder="Paris" />
          </div>
          <div class="form-group">
            <label class="form-label">Délai livraison</label>
            <select v-model="newSup.delivery" class="form-select">
              <option>J+1</option><option>J+2</option><option>J+3</option><option>J+5</option><option>J+7</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Statut</label>
            <select v-model="newSup.status" class="form-select">
              <option>Actif</option><option>Révision</option><option>Inactif</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showModal = false">Annuler</button>
          <button class="btn btn-cyan" @click="addSupplier" :disabled="saving || !newSup.name">
            {{ saving ? '…' : '✓ Créer' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { suppliers, createSupplier, fmtPrice } = useStock()
const showModal = ref(false)
const saving = ref(false)
const newSup = reactive({ name: '', category: 'Informatique', city: '', delivery: 'J+3', status: 'Actif' })

function statusBadge(s: string) {
  return s === 'Actif' ? 'badge-green' : s === 'Révision' ? 'badge-amber' : 'badge-red'
}
function supBg(s: string) {
  return s === 'Actif' ? 'rgba(0,212,255,.1)' : s === 'Révision' ? 'rgba(251,191,36,.1)' : 'rgba(255,77,109,.08)'
}

async function addSupplier() {
  if (!newSup.name) return
  saving.value = true
  try {
    await createSupplier({ ...newSup })
    showModal.value = false
    Object.assign(newSup, { name: '', category: 'Informatique', city: '', delivery: 'J+3', status: 'Actif' })
  } finally {
    saving.value = false
  }
}
</script>
