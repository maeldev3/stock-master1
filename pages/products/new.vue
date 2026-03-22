<template>
  <div>
    <div style="margin-bottom:1.5rem">
      <h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;font-weight:800">Ajouter un produit</h2>
      <p style="color:var(--muted);font-size:.85rem;margin-top:.25rem">Renseignez les informations du nouveau produit</p>
    </div>

    <div class="grid-2">
      <!-- Colonne gauche -->
      <div class="card">
        <div class="card-head"><div class="card-title">Informations générales</div></div>
        <div class="form-grid">
          <div class="form-group form-full">
            <label class="form-label">Nom du produit *</label>
            <input v-model="form.name" type="text" class="form-input" placeholder="ex: MacBook Pro 14 pouces M3" />
          </div>
          <div class="form-group">
            <label class="form-label">Référence SKU *</label>
            <input v-model="form.sku" type="text" class="form-input" placeholder="SKU-0000" style="font-family:'IBM Plex Mono'" />
          </div>
          <div class="form-group">
            <label class="form-label">Code-barre EAN</label>
            <input v-model="form.ean" type="text" class="form-input" placeholder="3701234567890" style="font-family:'IBM Plex Mono'" />
          </div>
          <div class="form-group">
            <label class="form-label">Catégorie *</label>
            <select v-model="form.category" class="form-select">
              <option value="">Sélectionner…</option>
              <option>Informatique</option>
              <option>Électronique</option>
              <option>Accessoires</option>
              <option>Stockage</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Fournisseur *</label>
            <select v-model="form.supplier" class="form-select">
              <option value="">Sélectionner…</option>
              <option v-for="s in suppliers" :key="s.id" :value="s.name">{{ s.name }}</option>
            </select>
          </div>
          <div class="form-group form-full">
            <label class="form-label">Description</label>
            <textarea v-model="form.description" class="form-input" rows="3" placeholder="Description du produit…"></textarea>
          </div>
        </div>
      </div>

      <!-- Colonne droite -->
      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <div class="card-head"><div class="card-title">Stock & Prix</div></div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Stock initial *</label>
              <input v-model.number="form.stock" type="number" class="form-input" placeholder="0" min="0" />
            </div>
            <div class="form-group">
              <label class="form-label">Seuil alerte *</label>
              <input v-model.number="form.threshold" type="number" class="form-input" placeholder="10" min="0" />
            </div>
            <div class="form-group">
              <label class="form-label">Prix d'achat HT *</label>
              <input v-model.number="form.buyPrice" type="number" class="form-input" placeholder="0.00" step="0.01" />
            </div>
            <div class="form-group">
              <label class="form-label">Prix de vente HT *</label>
              <input v-model.number="form.sellPrice" type="number" class="form-input" placeholder="0.00" step="0.01" />
            </div>
            <div class="form-group">
              <label class="form-label">Emplacement</label>
              <input v-model="form.location" type="text" class="form-input" placeholder="ex: A12-B3" />
            </div>
            <div class="form-group">
              <label class="form-label">Unité</label>
              <select v-model="form.unit" class="form-select">
                <option>Pièce</option><option>Lot</option><option>Boîte</option><option>Palette</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Live preview -->
        <div class="card">
          <div class="card-head"><div class="card-title">Aperçu calculé</div></div>
          <div style="padding:1.2rem 1.4rem">
            <div style="background:var(--surface2);border-radius:10px;padding:1.2rem;border:1px solid var(--border)">
              <div style="font-family:'IBM Plex Mono';font-size:.7rem;color:var(--muted);margin-bottom:.5rem">NOUVEAU PRODUIT</div>
              <div style="font-size:.95rem;font-weight:700;margin-bottom:.6rem">{{ form.name || '—' }}</div>
              <div style="font-family:'IBM Plex Mono';font-size:.75rem;color:var(--cyan)">{{ marginText }}</div>
            </div>
            <div v-if="errors.length" style="margin-top:.8rem">
              <div v-for="e in errors" :key="e" style="color:var(--red);font-size:.78rem;margin-top:.25rem">⚠ {{ e }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div style="display:flex;justify-content:flex-end;gap:.75rem;margin-top:1rem">
      <NuxtLink to="/products"><button class="btn btn-ghost">Annuler</button></NuxtLink>
      <button class="btn btn-ghost" @click="saveDraft">Enregistrer brouillon</button>
      <button class="btn btn-cyan" @click="submit" :disabled="saving || errors.length > 0">
        {{ saving ? '⏳ Création…' : '✓ Créer le produit' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const { suppliers, createProduct } = useStock()
const saving = ref(false)

const form = reactive({
  name: '', sku: '', ean: '', category: '', supplier: '',
  description: '', stock: 0, threshold: 10,
  buyPrice: 0, sellPrice: 0, location: '', unit: 'Pièce'
})

const errors = computed(() => {
  const e: string[] = []
  if (!form.name) e.push('Nom obligatoire')
  if (!form.sku) e.push('SKU obligatoire')
  if (!form.category) e.push('Catégorie obligatoire')
  if (!form.supplier) e.push('Fournisseur obligatoire')
  return e
})

const marginText = computed(() => {
  if (form.buyPrice > 0 && form.sellPrice > 0) {
    const m = ((form.sellPrice - form.buyPrice) / form.sellPrice * 100).toFixed(1)
    const b = (form.sellPrice - form.buyPrice).toFixed(2)
    const val = (form.stock * form.sellPrice).toFixed(0)
    return `Marge : ${m}% · Bénéfice : ${b}€ · Valeur stock : ${val}€`
  }
  return 'Marge : saisir les prix'
})

function saveDraft() {
  if (process.client) localStorage.setItem('product_draft', JSON.stringify(form))
  useToast().add('Brouillon enregistré localement', 'info')
}

async function submit() {
  if (errors.value.length) return
  saving.value = true
  try {
    await createProduct(form)
    router.push('/products')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  if (process.client) {
    const draft = localStorage.getItem('product_draft')
    if (draft) {
      const d = JSON.parse(draft)
      Object.assign(form, d)
    }
  }
})
</script>
