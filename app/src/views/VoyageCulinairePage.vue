<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/recettes" :text="t('common.back')" />
        </ion-buttons>
        <ion-title>Voyage Culinaire</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="voyage-container">
        <div class="hero-section">
          <h1>Explorez Madagascar</h1>
          <p>Un voyage gustatif à travers les 5 régions</p>
        </div>

        <div class="regions-scroll">
          <div
            v-for="region in regions"
            :key="region.id"
            class="region-card"
            :style="{ '--primary-color': region.couleurs[0], '--secondary-color': region.couleurs[1] }"
            @click="ouvrirRegion(region.id)"
          >
            <div class="region-image">
              <img :src="region.image" :alt="region.nom" />
              <div class="region-badge">{{ region.nomMg }}</div>
            </div>
            <div class="region-content">
              <h2>{{ region.nom }}</h2>
              <p class="region-desc">{{ region.description }}</p>
              <div class="region-specialites">
                <span v-for="specialite in region.specialites.slice(0, 3)" :key="specialite" class="specialite-tag">
                  {{ specialite }}
                </span>
              </div>
              <div class="region-stats">
                <span class="stat">
                  <ion-icon :icon="restaurantOutline" />
                  {{ getRecettesCount(region.id) }} recettes
                </span>
                <span class="stat">
                  <ion-icon :icon="heartOutline" />
                  {{ getFavorisCount(region.id) }} favoris
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useIonRouter } from '@ionic/vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonIcon } from '@ionic/vue';
import { restaurantOutline, heartOutline } from 'ionicons/icons';
import { useI18n } from '@/composables/useI18n';
import api from '@/services/api';
import type { Recette } from '@/types/recette';

const { t } = useI18n();
const ionRouter = useIonRouter();

const recettes = ref<Recette[]>([]);

const regions = ref([
  {
    id: 'Merina',
    nom: 'Merina',
    nomMg: 'Merina',
    description: 'Région des hauts plateaux, cuisine à base de riz et brèdes',
    capitale: 'Antananarivo',
    specialites: ['Romazava', 'Mofo gasy', 'Vary amin\'ny vony'],
    couleurs: ['#FFD700', '#FF6B6B'],
    image: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800'
  },
  {
    id: 'Betsileo',
    nom: 'Betsileo',
    nomMg: 'Betsileo',
    description: 'Région du sud des hauts plateaux, cuisine riche en saveurs',
    capitale: 'Fianarantsoa',
    specialites: ['Ravitoto', 'Sakafo betsileo'],
    couleurs: ['#4ECDC4', '#44A08D'],
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'
  },
  {
    id: 'Sakalava',
    nom: 'Sakalava',
    nomMg: 'Sakalava',
    description: 'Région côtière ouest, cuisine au coco et fruits de mer',
    capitale: 'Mahajanga',
    specialites: ['Akoho sy voanio', 'Poisson coco'],
    couleurs: ['#FF9F43', '#EE5A24'],
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'
  },
  {
    id: 'Antandroy',
    nom: 'Antandroy',
    nomMg: 'Antandroy',
    description: 'Région du sud extrême, cuisine de survie et viande séchée',
    capitale: 'Toliara',
    specialites: ['Kitoza', 'Sakay'],
    couleurs: ['#E17055', '#D63031'],
    image: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800'
  },
  {
    id: 'Betsimisaraka',
    nom: 'Betsimisaraka',
    nomMg: 'Betsimisaraka',
    description: 'Région côtière est, cuisine aux fruits exotiques et vanille',
    capitale: 'Toamasina',
    specialites: ['Lasary', 'Ravitoto lasary'],
    couleurs: ['#00B894', '#00CEC9'],
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'
  }
]);

function getRecettesCount(regionId: string): number {
  return recettes.value.filter(r => r.region === regionId).length;
}

function getFavorisCount(regionId: string): number {
  // Pour l'instant, retourne un nombre aléatoire pour la démo
  return Math.floor(Math.random() * 20) + 5;
}

function ouvrirRegion(regionId: string) {
  ionRouter.navigate(`/tabs/recettes?region=${regionId}`, 'forward');
}

async function charger() {
  try {
    recettes.value = await api.listeRecettes();
  } catch (e) {
    console.error(e);
  }
}

onMounted(charger);
</script>

<style scoped>
.voyage-container {
  padding: 0;
}

.hero-section {
  padding: 30px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
}

.hero-section h1 {
  margin: 0 0 10px 0;
  font-size: 28px;
  font-weight: 700;
}

.hero-section p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.regions-scroll {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.region-card {
  border-radius: 20px;
  overflow: hidden;
  background: white;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
}

.region-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0,0,0,0.15);
}

.region-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.region-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.region-card:hover .region-image img {
  transform: scale(1.05);
}

.region-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  background: rgba(255,255,255,0.95);
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: var(--primary-color);
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.region-content {
  padding: 20px;
}

.region-content h2 {
  margin: 0 0 8px 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--primary-color);
}

.region-desc {
  margin: 0 0 15px 0;
  font-size: 14px;
  line-height: 1.5;
  color: #666;
}

.region-specialites {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 15px;
}

.specialite-tag {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 11px;
  font-weight: 500;
}

.region-stats {
  display: flex;
  gap: 20px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.stat {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #888;
}

.stat ion-icon {
  font-size: 16px;
  color: var(--primary-color);
}
</style>
