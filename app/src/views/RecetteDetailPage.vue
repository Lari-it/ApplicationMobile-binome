<template>
  <ion-page>
    <ion-content>
      <div v-if="chargement" class="ion-text-center ion-padding haut">
        <ion-spinner />
      </div>

      <div v-else-if="erreur" class="kaly-vide haut">
        <p>{{ erreur }}</p>
        <ion-button class="kaly-btn" @click="charger">Réessayer</ion-button>
        <ion-button class="kaly-btn-contour" @click="retour">Retour</ion-button>
      </div>

      <div v-else-if="recette" class="sheet">
        <div class="sheet-photo">
          <img
            v-if="recette.imageUrl && !imageEnErreur"
            :src="`${BASE_URL}${recette.imageUrl}`"
            :alt="recette.nom"
            loading="lazy"
            @error="imageEnErreur = true"
          />
          <ion-icon v-else :icon="restaurantOutline" class="photo-icone" />
          <button class="close" aria-label="Retour" @click="retour">
            <ion-icon :icon="arrowBack" />
          </button>
          <button class="close coeur" aria-label="Favori" @click="toggleFavori(recette.id, recette.nom)">
            <ion-icon :icon="estFavori(recette.id) ? heart : heartOutline" />
          </button>
        </div>

        <div class="kaly-kicker">Carnet de recettes · {{ recette.region }}</div>
        <h2>{{ recette.nom }}</h2>
        <p v-if="recette.nomMg !== recette.nom" class="nom-mg">{{ recette.nomMg }}</p>
        <p class="desc">{{ recette.description }}</p>

        <div class="sheet-stats">
          <span class="kaly-pastille">◷ {{ recette.tempsMin }} min</span>
          <span class="kaly-pastille">✳ {{ formatAr(recette.coutAr) }}</span>
          <span class="kaly-pastille">{{ recette.region }}</span>
        </div>

        <!-- Boutons admin pour modifier/supprimer -->
        <div v-if="peutModifier" class="admin-actions">
          <ion-button fill="outline" size="small" @click="handleModifier">
            <ion-icon slot="start" :icon="createOutline" />
            Modifier
          </ion-button>
          <ion-button color="danger" fill="outline" size="small" @click="handleSupprimer">
            <ion-icon slot="start" :icon="trashOutline" />
            {{ t('common.delete') }}
          </ion-button>
        </div>

        <div class="bonus-actions ion-margin-bottom">
          <ion-button expand="block" color="success" class="kaly-btn" @click="ouvrirModeCuisine">
            <ion-icon slot="start" :icon="restaurantOutline" />
            {{ t('details.cook_mode') }}
          </ion-button>
          
          <ion-button expand="block" fill="outline" class="kaly-btn-contour" @click="ajouterCourses">
            <ion-icon slot="start" :icon="cartOutline" />
            {{ t('details.add_to_list') }}
          </ion-button>

          <ion-button 
            expand="block" 
            :fill="étranger ? 'solid' : 'outline'" 
            class="kaly-btn-contour" 
            @click="étranger = !étranger"
          >
            <ion-icon slot="start" :icon="airplaneOutline" />
            {{ t('details.abroad_mode') }}
          </ion-button>
        </div>

        <div class="titre-portions">
          <h3>{{ t('details.portions') }}</h3>
          <ion-select
            v-model="portions"
            interface="popover"
            class="portions"
            :aria-label="t('details.portions')"
          >
            <ion-select-option v-for="n in choixPortions" :key="n" :value="n">
              {{ n }} pers.
            </ion-select-option>
          </ion-select>
        </div>
        
        <div v-if="étranger" class="substitute-info ion-margin-bottom">
          <p><strong>{{ t('details.substitutes') }} :</strong></p>
          <ul>
            <li v-for="(ing, idx) in recette.ingredients" :key="idx" v-show="ing.substituts">
              {{ ing.nom }} : {{ lang === 'mg' && ing.substitutsMg ? ing.substitutsMg : ing.substituts }}
            </li>
          </ul>
        </div>

        <div v-for="(ing, index) in recette.ingredients" :key="index" class="ingredient">
          <label><input type="checkbox" />{{ lang === 'mg' && ing.nomMg ? ing.nomMg : ing.nom }}</label>
          <em>{{ formatQuantite(ing, portions / (recette.portions || PORTIONS_BASE)) }}</em>
        </div>

        <div class="equivalence-table ion-margin-top ion-margin-bottom">
          <button class="toggle-equiv" @click="equivOuverte = !equivOuverte">
            {{ equivOuverte ? 'Fermer les équivalences' : 'Tableau des équivalences' }}
          </button>
          <div v-if="equivOuverte" class="equiv-content">
            <p>1 kapoaka ≈ 300g (riz) / 200g (farine)</p>
            <p>1 cuillère à soupe ≈ 15ml / 15g</p>
            <p>1 verre ≈ 200ml</p>
          </div>
        </div>

        <h3>{{ t('details.steps') }}</h3>
        <div v-for="(etape, index) in recette.etapes" :key="index" class="step">
          <b>{{ index + 1 }}</b>
          <div>
            {{ typeof etape === 'string' ? etape : (lang === 'mg' && etape.descriptionMg ? etape.descriptionMg : etape.description) }}
            <ion-badge v-if="typeof etape !== 'string' && etape.dureeMin" color="medium" mode="ios" class="ion-margin-start">
              {{ etape.dureeMin }} min
            </ion-badge>
          </div>
        </div>

        <ion-button expand="block" class="kaly-btn favori" @click="toggleFavori(recette.id, recette.nom)">
          {{ estFavori(recette.id) ? '♥ ' + t('recettes.my_favorites') : '♡ ' + t('recettes.my_favorites') }}
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage, IonContent, IonButton, IonSpinner,
  IonIcon, IonSelect, IonSelectOption, useIonRouter, IonBadge, toastController
} from '@ionic/vue';
import { restaurantOutline, heart, heartOutline, arrowBack, trashOutline, cartOutline, airplaneOutline, createOutline } from 'ionicons/icons';
import api from '@/services/api';
import { formatAr, ajusterQuantite } from '@/utils/format';
import type { Recette, Ingredient } from '@/types/recette';
import { useFavoris } from '@/composables/useFavoris';
import { useAuth } from '@/composables/useAuth';
import { useI18n } from '@/composables/useI18n';
import { useCourses } from '@/composables/useCourses';

const route = useRoute();
const ionRouter = useIonRouter();
const { t, lang } = useI18n();
const { estFavori, toggleFavori } = useFavoris();
const { user } = useAuth();
const { ajouterIngredients } = useCourses();
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const recette = ref<Recette | null>(null);
const chargement = ref(true);
const erreur = ref<string | null>(null);
const imageEnErreur = ref(false);
const étranger = ref(false);
const equivOuverte = ref(false);

const PORTIONS_BASE = 4;
const choixPortions = [1, 2, 3, 4, 5, 6, 8, 10, 20];
const portions = ref(PORTIONS_BASE);

function formatQuantite(ing: Ingredient, facteur: number): string {
  if (ing.quantiteNum) {
    const total = ing.quantiteNum * facteur;
    const valeur = total < 1 ? total.toFixed(2) : Math.round(total * 10) / 10;
    
    if (ing.unite) {
      let unite = ing.unite.replace('(s)', ''); // Nettoyer l'unité (ex: "pièce(s)" -> "pièce")
      if (total > 1) {
        if (unite === 'cuillère à soupe') unite = t('units.plural_cuillère_soupe');
        else if (unite === 'cuillère à café') unite = t('units.plural_cuillère_café');
        else if (unite === 'verre') unite = t('units.plural_verre');
        else if (unite === 'pièce') unite = t('units.plural_pièce');
      } else {
        unite = t(`units.${unite}`);
      }
      return `${valeur} ${unite}`;
    }
    return String(valeur);
  }
  return ajusterQuantite(ing.quantite, facteur);
}

async function ajouterCourses() {
  if (!recette.value) return;
  const facteur = portions.value / (recette.value.portions || PORTIONS_BASE);
  
  const ingsAjustes = recette.value.ingredients.map(ing => ({
    ...ing,
    quantiteNum: ing.quantiteNum ? ing.quantiteNum * facteur : undefined,
    quantite: formatQuantite(ing, facteur)
  }));

  ajouterIngredients(ingsAjustes, recette.value.nom);
  
  const toast = await toastController.create({
    message: t('common.success'),
    duration: 2000,
    position: 'bottom',
    color: 'success'
  });
  await toast.present();
}

function ouvrirModeCuisine() {
  if (!recette.value) return;
  ionRouter.navigate(`/cuisine/${recette.value.id}`, 'forward');
}

const peutModifier = computed(() => {
  if (!user.value || !recette.value) return false;
  return user.value.role === 'admin' || user.value.uid === recette.value.auteurId;
});

async function handleSupprimer() {
  if (!recette.value || !user.value) return;
  if (!confirm(`Supprimer "${recette.value.nom}" ?`)) return;

  try {
    await api.supprimerRecette(recette.value.id, user.value.uid, user.value.role || 'utilisateur');
    ionRouter.navigate('/tabs/recettes', 'back', 'replace');
  } catch (e) {
    console.error(e);
    alert('Erreur lors de la suppression');
  }
}

function handleModifier() {
  if (!recette.value) return;
  ionRouter.navigate(`/tabs/ajouter?id=${recette.value.id}`, 'forward');
}

function retour() {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.navigate('/tabs/recettes', 'back', 'replace');
  }
}

async function charger() {
  chargement.value = true;
  portions.value = PORTIONS_BASE;
  imageEnErreur.value = false;
  erreur.value = null;
  try {
    const id = route.params.id as string;
    recette.value = await api.recetteParId(id);
    
    // Parser les étapes si elles sont des chaînes JSON
    if (recette.value && recette.value.etapes) {
      recette.value.etapes = recette.value.etapes.map(etape => {
        if (typeof etape === 'string') {
          try {
            return JSON.parse(etape);
          } catch {
            return etape;
          }
        }
        return etape;
      });
    }
  } catch (e: unknown) {
    const err = e as { statut?: number };
    if (err.statut === 404) {
      erreur.value = 'Recette introuvable.';
    } else {
      erreur.value = 'Impossible de charger la recette.';
    }
    console.error(e);
  } finally {
    chargement.value = false;
  }
}

onMounted(charger);
</script>

<style scoped>
.haut {
  padding-top: calc(env(safe-area-inset-top) + 40px);
}

.sheet {
  padding: 0 18px 40px;
}

.sheet-photo {
  height: 260px;
  margin: 0 -18px 15px;
  position: relative;
  background: var(--kaly-red);
  border-bottom: 1.6px solid var(--kaly-ink);
  border-radius: 0 0 27px 27px;
  overflow: hidden;
  display: grid;
  place-items: center;
}

.sheet-photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-icone {
  font-size: 90px;
  color: rgba(255, 255, 255, 0.4);
}

.close {
  position: absolute;
  top: calc(env(safe-area-inset-top) + 13px);
  left: 15px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1.3px solid #201d24;
  background: #fff6df;
  color: #201d24;
  display: grid;
  place-items: center;
  font-size: 19px;
  cursor: pointer;
}

.close.coeur {
  left: auto;
  right: 15px;
  color: #c92e26;
}

h2 {
  font: 400 31px/0.94 var(--kaly-font-titre);
  letter-spacing: -0.06em;
  margin: 6px 0 6px;
}

.nom-mg {
  margin: 0 0 8px;
  font-style: italic;
  color: var(--kaly-red-dark);
  font-weight: 700;
}

.desc {
  font-size: 13px;
  line-height: 1.55;
  color: var(--kaly-muted);
  margin: 0 0 14px;
}

.sheet-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

h3 {
  font: 400 19px var(--kaly-font-titre);
  letter-spacing: -0.05em;
  margin: 19px 0 10px;
}

.titre-portions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.portions {
  flex: 0 0 auto;
  max-width: 130px;
  border: 1.3px solid var(--kaly-ink);
  border-radius: 30px;
  padding: 0 12px;
  min-height: 34px;
  background: var(--kaly-yellow);
  color: var(--kaly-on-accent);
  font: 700 11px var(--kaly-font-mono);
}

.ingredient {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px dashed var(--kaly-line);
  font-size: 13px;
}

.ingredient label {
  display: flex;
  align-items: center;
  gap: 9px;
}

.ingredient input {
  accent-color: var(--kaly-red);
  width: 16px;
  height: 16px;
}

.ingredient em {
  font: normal 11px var(--kaly-font-mono);
  color: var(--kaly-muted);
  white-space: nowrap;
}

.step {
  display: grid;
  grid-template-columns: 27px 1fr;
  gap: 10px;
  margin: 13px 0;
  font-size: 13px;
  line-height: 1.5;
}

.step b {
  height: 26px;
  width: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--kaly-green);
  border: 1px solid var(--kaly-ink);
  font: 700 11px var(--kaly-font-mono);
  color: var(--kaly-on-accent);
}

.favori {
  margin-top: 20px;
}

.admin-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.bonus-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.substitute-info {
  background: var(--kaly-yellow-light);
  padding: 10px 15px;
  border-radius: 12px;
  border: 1px dashed var(--kaly-ink);
  font-size: 12px;
}

.substitute-info ul {
  margin: 5px 0 0;
  padding-left: 20px;
}

.equivalence-table {
  text-align: center;
}

.toggle-equiv {
  font: 700 11px var(--kaly-font-mono);
  color: var(--kaly-muted);
  text-decoration: underline;
  background: none;
  border: none;
}

.equiv-content {
  margin-top: 8px;
  padding: 10px;
  background: #f9f9f9;
  border-radius: 8px;
  font-size: 11px;
}
</style>
