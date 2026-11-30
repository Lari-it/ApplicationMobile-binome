<template>
  <ion-page>
    <ion-content>
      <div class="kaly-entete">
        <div class="kaly-brand"><span class="kaly-brand-mark">✳</span>KALY!</div>
        <div class="kaly-kicker">Carnet de fêtes</div>
        <h2 class="kaly-titre">Calendrier<br /><span class="souligne">des fêtes</span></h2>
      </div>

      <div v-if="chargement" class="ion-text-center">
        <ion-spinner />
      </div>

      <div v-else>
        <div v-for="(recettes, fete) in fetesGrouped" :key="fete" class="fete-section ion-margin-bottom">
          <h3 class="kaly-section">{{ fete }}</h3>
          <ion-list class="kaly-carte liste">
            <ion-item v-for="recette in recettes" :key="recette.id" :router-link="`/recette/${recette.id}`" button>
              <ion-thumbnail slot="start">
                <img v-if="recette.imageUrl" :src="`${BASE_URL}${recette.imageUrl}`" />
                <div v-else class="placeholder-thumb"><ion-icon :icon="restaurantOutline" /></div>
              </ion-thumbnail>
              <ion-label>
                <h3>{{ lang === 'mg' ? recette.nomMg : recette.nom }}</h3>
                <p>{{ recette.region }}</p>
              </ion-label>
            </ion-item>
          </ion-list>
        </div>

        <div v-if="Object.keys(fetesGrouped).length === 0" class="kaly-vide">
          <p>{{ t('recettes.no_results') }}</p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import {
  IonPage, IonContent,
  IonList, IonItem, IonLabel,
  IonThumbnail, IonIcon, IonSpinner, useIonRouter
} from '@ionic/vue';
import { restaurantOutline, arrowBack } from 'ionicons/icons';
import api from '@/services/api';
import type { Recette } from '@/types/recette';
import { useI18n } from '@/composables/useI18n';

const ionRouter = useIonRouter();
const { t, lang } = useI18n();
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const toutesRecettes = ref<Recette[]>([]);
const chargement = ref(true);

const fetesGrouped = computed(() => {
  const groups: Record<string, Recette[]> = {};
  
  toutesRecettes.value.forEach(recette => {
    if (recette.fetes) {
      recette.fetes.forEach(fete => {
        if (!groups[fete]) {
          groups[fete] = [];
        }
        groups[fete].push(recette);
      });
    }
  });
  
  return groups;
});

async function charger() {
  chargement.value = true;
  try {
    toutesRecettes.value = await api.listeRecettes();
  } catch (e) {
    console.error(e);
  } finally {
    chargement.value = false;
  }
}

onMounted(charger);
</script>

<style scoped>
.fete-section {
  margin-bottom: 16px;
}

.liste {
  overflow: hidden;
  padding: 0;
}

.placeholder-thumb {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--kaly-blue);
  border-radius: 8px;
}

.placeholder-thumb ion-icon {
  font-size: 32px;
  color: rgba(32, 29, 36, 0.4);
}
</style>
