<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-title">Nouveau mouvement de stock</div>

      <div class="form-grid" style="padding:0;gap:.9rem">
        <div class="form-group">
          <label class="form-label">Type *</label>
          <select v-model="form.type" class="form-select">
            <option>Entrée</option>
            <option>Sortie</option>
            <option>Retour</option>
            <option>Transfert</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Produit (SKU) *</label>
          <select v-model="form.sku" class="form-select">
            <option value="">Sélectionner…</option>
            <option v-for="p in products" :key="p.sku" :value="p.sku">{{ p.sku }} — {{ p.name }}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Quantité *</label>
          <input v-model.number="form.qty" type="number" class="form-input" min="1" placeholder="0" />
        </div>
        <div class="form-group">
          <label class="form-label">Référence</label>
          <input v-model="form.ref" type="text" class="form-input" placeholder="BL: 2024-XXXX" />
        </div>
        <div class="form-group form-full">
          <label class="form-label">Note / Fournisseur</label>
          <input v-model="form.supplier" type="text" class="form-input" placeholder="ex: AppleDist FR" />
        </div>
      </div>

      <!-- Preview stock -->
      <div v-if="selectedProduct" style="margin-top:.8rem;background:var(--surface2);border-radius:8px;padding:.8rem 1rem;font-size:.82rem;display:flex;justify-content:space-between">
        <span>Stock actuel : <strong :style="`color:${stockColor(selectedProduct)}`">{{ selectedProduct.stock }} u.</strong></span>
        <span v-if="form.qty > 0">
          → Nouveau stock :
          <strong :style="`color:var(--cyan)`">
            {{ form.type === 'Sortie' ? selectedProduct.stock - form.qty : selectedProduct.stock + form.qty }} u.
          </strong>
        </span>
      </div>

      <div class="modal-actions">
        <button class="btn btn-ghost" @click="$emit('close')">Annuler</button>
        <button class="btn btn-cyan" @click="save" :disabled="saving || !form.sku || !form.qty">
          {{ saving ? '…' : '✓ Enregistrer' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits(['close', 'saved'])
const { products, createMovement, stockColor } = useStock()
const saving = ref(false)

const form = reactive({
  type: 'Entrée',
  sku: '',
  qty: 0,
  ref: '',
  supplier: ''
})

const selectedProduct = computed(() => products.value.find(p => p.sku === form.sku) || null)

async function save() {
  if (!form.sku || !form.qty) return
  saving.value = true
  try {
    await createMovement({ type: form.type, sku: form.sku, qty: form.qty, supplier: form.supplier, ref: form.ref })
    emit('saved')
    emit('close')
  } finally {
    saving.value = false
  }
}
</script>
