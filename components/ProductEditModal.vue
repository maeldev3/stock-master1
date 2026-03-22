<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-title">{{ product ? 'Modifier le produit' : 'Mouvement de stock' }}</div>

      <template v-if="product">
        <div class="form-grid" style="padding:0;gap:.9rem">
          <div class="form-group">
            <label class="form-label">Stock actuel</label>
            <input v-model.number="form.stock" type="number" class="form-input" min="0" />
          </div>
          <div class="form-group">
            <label class="form-label">Seuil alerte</label>
            <input v-model.number="form.threshold" type="number" class="form-input" min="0" />
          </div>
          <div class="form-group">
            <label class="form-label">Prix d'achat HT</label>
            <input v-model.number="form.buyPrice" type="number" class="form-input" step="0.01" />
          </div>
          <div class="form-group">
            <label class="form-label">Prix de vente HT</label>
            <input v-model.number="form.sellPrice" type="number" class="form-input" step="0.01" />
          </div>
          <div class="form-group">
            <label class="form-label">Emplacement</label>
            <input v-model="form.location" type="text" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Statut fournisseur</label>
            <select v-model="form.supplier" class="form-select">
              <option v-for="s in supplierNames" :key="s">{{ s }}</option>
            </select>
          </div>
        </div>
        <div style="background:var(--surface2);border-radius:8px;padding:.8rem 1rem;margin-top:.8rem;font-size:.82rem">
          <strong>{{ product.name }}</strong> · {{ product.sku }}
          <span v-if="form.sellPrice > 0 && form.buyPrice > 0" style="color:var(--cyan);margin-left:.8rem">
            Marge : {{ ((form.sellPrice - form.buyPrice) / form.sellPrice * 100).toFixed(1) }}%
          </span>
        </div>
      </template>

      <div class="modal-actions">
        <button class="btn btn-ghost" @click="$emit('close')">Annuler</button>
        <button class="btn btn-red btn-sm" @click="$emit('delete', product?.id)" v-if="product">
          🗑 Supprimer
        </button>
        <button class="btn btn-cyan" @click="save" :disabled="saving">
          {{ saving ? '…' : '✓ Enregistrer' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '~/composables/useStock'

const props = defineProps<{ product: Product | null }>()
const emit = defineEmits(['close', 'saved', 'delete'])
const { updateProduct, suppliers } = useStock()

const saving = ref(false)
const supplierNames = computed(() => suppliers.value.map(s => s.name))

const form = reactive({
  stock: props.product?.stock ?? 0,
  threshold: props.product?.threshold ?? 10,
  buyPrice: props.product?.buyPrice ?? 0,
  sellPrice: props.product?.sellPrice ?? 0,
  location: props.product?.location ?? '',
  supplier: props.product?.supplier ?? ''
})

async function save() {
  if (!props.product) return
  saving.value = true
  try {
    await updateProduct(props.product.id, { ...form })
    emit('saved')
    emit('close')
  } finally {
    saving.value = false
  }
}
</script>
