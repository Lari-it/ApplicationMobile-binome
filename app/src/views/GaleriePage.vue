<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/recettes" :text="t('common.back')" />
        </ion-buttons>
        <ion-title>{{ t('recettes.title') }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="galerie-container">
        <div class="masonry-grid">
          <div
            v-for="recette in recettes"
            :key="recette.id"
            class="masonry-item"
            @click="ouvrir(recette.id)"
          >
            <div class="card">
              <img
                :src="getImageUrl(recette)"
                :alt="recette.nom"
                loading="lazy"
                @error="imageEnErreur.add(recette.id)"
              />
              <div class="card-overlay">
                <h3>{{ lang === 'mg' ? recette.nomMg : recette.nom }}</h3>
                <p class="region-tag">{{ recette.region }}</p>
                <div class="card-meta">
                  <span class="time">◷ {{ recette.tempsMin }} min</span>
                  <span class="cost">✳ {{ formatAr(recette.coutAr) }}</span>
                </div>
                <!-- Boutons admin -->
                <div v-if="peutModifier(recette)" class="admin-actions">
                  <!-- <ion-button size="small" fill="clear" color="light" @click.stop="ionRouter.navigate(`/edit/${recette.id}`, 'forward')">
                    <ion-icon :icon="createOutline" />
                  </ion-button> -->
                  <ion-button size="small" fill="clear" color="danger" @click.stop="supprimerRecette(recette)">
                    <ion-icon :icon="trashOutline" />
                  </ion-button>
                </div>
              </div>
              <button class="heart-btn" @click.stop="toggleFavori(recette.id)">
                <ion-icon :icon="estFavori(recette.id) ? heart : heartOutline" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, computed } from 'vue';
import { useIonRouter } from '@ionic/vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonIcon, IonButton } from '@ionic/vue';
import { heart, heartOutline, createOutline, trashOutline } from 'ionicons/icons';
import api from '@/services/api';
import { formatAr } from '@/utils/format';
import type { Recette } from '@/types/recette';
import { useFavoris } from '@/composables/useFavoris';
import { useI18n } from '@/composables/useI18n';
import { useAuth } from '@/composables/useAuth';

const { t, lang } = useI18n();
const ionRouter = useIonRouter();
const { estFavori, toggleFavori } = useFavoris();
const { user } = useAuth();
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const recettes = ref<Recette[]>([]);
const chargement = ref(true);
const imageEnErreur = reactive(new Set<string>());

// Vérifier si l'utilisateur peut modifier/supprimer une recette
const peutModifier = (recette: Recette) => {
  if (!user.value) return false;
  return user.value.role === 'admin' || user.value.uid === recette.auteurId;
};

async function supprimerRecette(recette: Recette) {
  if (!user.value) return;

  if (!confirm(`Êtes-vous sûr de vouloir supprimer "${recette.nom}"?`)) return;

  try {
    await api.supprimerRecette(recette.id, user.value.uid, user.value.role || 'utilisateur');
    recettes.value = recettes.value.filter(r => r.id !== recette.id);
  } catch (e: unknown) {
    console.error('Erreur suppression:', e);
    alert('Erreur lors de la suppression de la recette.');
  }
}

function getImageUrl(recette: Recette): string {
  if (recette.imageUrl?.startsWith('data:')) {
    return recette.imageUrl;
  }
  return `${BASE_URL}${recette.imageUrl}`;
}

function ouvrir(id: string) {
  ionRouter.navigate(`/recette/${id}`, 'forward');
}

async function charger() {
  try {
    recettes.value = await api.listeRecettes();
  } catch (e) {
    console.error(e);
  } finally {
    chargement.value = false;
  }
}

onMounted(charger);
</script>

<style scoped>
.galerie-container {
  padding: 10px;
}

.masonry-grid {
  column-count: 2;
  column-gap: 10px;
}

.masonry-item {
  break-inside: avoid;
  margin-bottom: 10px;
}

.card {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.card img {
  width: 100%;
  height: auto;
  display: block;
  min-height: 150px;
  object-fit: cover;
}

.card-overlay {
  padding: 12px;
}

.card-overlay h3 {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  color: #1a1a1a;
}

.region-tag {
  margin: 0 0 8px 0;
  font-size: 11px;
  font-weight: 500;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.card-meta {
  display: flex;
  gap: 8px;
  font-size: 11px;
  color: #888;
}

.admin-actions {
  display: flex;
  gap: 4px;
  margin-top: 8px;
}

.heart-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255,255,255,0.9);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.heart-btn ion-icon {
  font-size: 18px;
  color: #e74c3c;
}

@media (min-width: 768px) {
  .masonry-grid {
    column-count: 3;
  }
}

@media (min-width: 1024px) {
  .masonry-grid {
    column-count: 4;
  }
}
</style>
