<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="kaly-entete">
        <div class="kaly-brand"><span class="kaly-brand-mark">✳</span>KALY!</div>
        <div class="kaly-kicker">{{ modeEdition ? 'Modifier la recette' : 'Nouvelle recette' }}</div>
        <h2 class="kaly-titre" v-html="titreHtml"></h2>
        <p class="kaly-sous-titre">{{ modeEdition ? 'Apporte tes modifications.' : 'Elle sera visible par toute la communauté.' }}</p>
      </div>
      <ion-input
        v-model="form.nom"
        label="Nom (français)"
        label-placement="floating"
        fill="outline"
        class="kaly-champ ion-margin-bottom"
      />

      <ion-input
        v-model="form.nomMg"
        label="Nom (malagasy)"
        label-placement="floating"
        fill="outline"
        class="kaly-champ ion-margin-bottom"
      />

      <ion-input
        v-model="form.region"
        label="Région"
        label-placement="floating"
        fill="outline"
        class="kaly-champ ion-margin-bottom"
        list="regions-list"
      />
      <datalist id="regions-list">
        <option v-for="region in regions" :key="region" :value="region">
          {{ region }}
        </option>
      </datalist>

      <ion-textarea
        v-model="form.description"
        label="Description"
        label-placement="floating"
        fill="outline"
        :rows="3"
        class="kaly-champ ion-margin-bottom"
      />

      <ion-input
        v-model.number="form.tempsMin"
        type="number"
        label="Temps de préparation (minutes)"
        label-placement="floating"
        fill="outline"
        class="kaly-champ ion-margin-bottom"
      />

      <ion-input
        v-model.number="form.coutAr"
        type="number"
        label="Coût estimé (Ar)"
        label-placement="floating"
        fill="outline"
        class="kaly-champ ion-margin-bottom"
      />

      <h3>{{ t('details.ingredients') }}</h3>
      <div v-for="(ing, index) in form.ingredients" :key="index" class="ligne-ing">
        <ion-input
          v-model="ing.nom"
          :label="t('common.name')"
          label-placement="floating"
          fill="outline"
          class="kaly-champ"
        />
        <div class="quantite-ligne">
          <ion-input
            v-model.number="ing.quantiteNum"
            type="number"
            :label="t('recettes.quantity_num')"
            label-placement="floating"
            fill="outline"
            class="kaly-champ"
          />
          <ion-select
            v-model="ing.unite"
            :label="t('recettes.unit')"
            label-placement="floating"
            fill="outline"
            class="kaly-champ"
          >
            <ion-select-option v-for="u in unitesDisponibles" :key="u" :value="u">
              {{ u }}
            </ion-select-option>
          </ion-select>
        </div>
        <ion-button color="danger" fill="clear" @click="retirerIngredient(index)">
          <ion-icon slot="icon-only" :icon="trashOutline" />
        </ion-button>
      </div>
      <ion-button expand="block" class="kaly-btn-contour" @click="ajouterIngredient">
        <ion-icon slot="start" :icon="addOutline" />
        {{ t('recettes.add_ingredient') }}
      </ion-button>

      <h3>Étapes</h3>
      <div v-for="(etape, index) in form.etapes" :key="index" class="ligne">
        <ion-textarea
          :model-value="typeof etape === 'string' ? etape : etape.description"
          @ion-input="form.etapes[index] = $event.detail.value || ''"
          :label="`Étape ${index + 1}`"
          label-placement="floating"
          fill="outline"
          :rows="2"
          class="kaly-champ"
        />
        <ion-button color="danger" fill="clear" @click="retirerEtape(index)">
          <ion-icon slot="icon-only" :icon="trashOutline" />
        </ion-button>
      </div>
      <ion-button expand="block" class="kaly-btn-contour" @click="ajouterEtape">
        <ion-icon slot="start" :icon="addOutline" />
        Étape
      </ion-button>

      <h3>Photo (optionnelle)</h3>
      <ion-button expand="block" class="kaly-btn-contour" @click="choisirImage">
        <ion-icon slot="start" :icon="imageOutline" />
        {{ imageNom || 'Choisir une photo' }}
      </ion-button>
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        class="champ-fichier"
        @change="onFileChange"
      />
      <div v-if="imagePreview" class="image-preview">
        <img :src="imagePreview" alt="Aperçu" />
        <ion-button color="danger" fill="clear" @click="retirerImage">
          <ion-icon slot="icon-only" :icon="closeOutline" />
        </ion-button>
      </div>

      <div v-if="erreurs.length > 0" class="kaly-erreurs ion-margin-top">
        <ion-text color="danger">
          <p v-for="message in erreurs" :key="message">{{ message }}</p>
        </ion-text>
      </div>

      <ion-button
        expand="block"
        :disabled="chargement"
        class="kaly-btn ion-margin-top"
        @click="sauvegarder"
      >
        <ion-spinner v-if="chargement" slot="start" />
        {{ chargement ? 'Envoi...' : (modeEdition ? 'Mettre à jour' : 'Publier') }}
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage, IonContent,
  IonInput, IonTextarea, IonSelect, IonSelectOption,
  IonButton, IonSpinner, IonIcon, IonText, useIonRouter
} from '@ionic/vue';
import { addOutline, trashOutline, closeOutline, imageOutline } from 'ionicons/icons';
import api from '@/services/api';
import { useNotifications } from '@/composables/useNotifications';
import { useI18n } from '@/composables/useI18n';
import { useAuth } from '@/composables/useAuth';
import type { NouvelleRecette, Recette } from '@/types/recette';

// Helper: Convertir un File en base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

const TAILLE_MAX = 3 * 1024 * 1024;
const LARGEUR_MAX = 1080;

const ionRouter = useIonRouter();
const route = useRoute();
const { notifyNewRecipe } = useNotifications();
const { t } = useI18n();
const { user } = useAuth();
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const regions = ['Merina', 'Betsileo', 'Sakalava', 'Antandroy', 'Betsimisaraka'] as const;
const unitesDisponibles = ['g', 'kg', 'kapoaka', 'cuillère à soupe', 'cuillère à café', 'verre', 'pièce', 'L', 'ml', 'selon goût'];

const modeEdition = ref(false);
const recetteId = ref<string | null>(null);

const titreHtml = computed(() => {
  return modeEdition.value 
    ? 'Modifie ta<br /><span class="souligne">recette.</span>'
    : 'Partage ta<br /><span class="souligne">recette.</span>';
});

function formulaireVide(): NouvelleRecette {
  return {
    nom: '',
    nomMg: '',
    region: 'Merina',
    description: '',
    ingredients: [{ nom: '', quantite: '', quantiteNum: 1, unite: 'pièce' }],
    etapes: [''],
    tempsMin: 0,
    coutAr: 0,
    portions: 4,
  };
}

const form = ref<NouvelleRecette>(formulaireVide());
const imageFile = ref<File | null>(null);
const imageNom = ref('');
const imagePreview = ref('');
const fileInput = ref<HTMLInputElement | null>(null);
const chargement = ref(false);
const erreurs = ref<string[]>([]);

function ajouterIngredient() {
  form.value.ingredients.push({ nom: '', quantite: '' });
}

function retirerIngredient(index: number) {
  form.value.ingredients.splice(index, 1);
  if (form.value.ingredients.length === 0) {
    ajouterIngredient();
  }
}

function ajouterEtape() {
  form.value.etapes.push('');
}

function retirerEtape(index: number) {
  form.value.etapes.splice(index, 1);
  if (form.value.etapes.length === 0) {
    ajouterEtape();
  }
}

function choisirImage() {
  fileInput.value?.click();
}

function onFileChange(event: Event) {
  const cible = event.target as HTMLInputElement;
  const fichier = cible.files?.[0];
  if (!fichier) return;

  if (fichier.size > TAILLE_MAX) {
    erreurs.value = ["L'image ne doit pas dépasser 3 Mo."];
    cible.value = '';
    return;
  }

  erreurs.value = [];
  imageFile.value = fichier;
  imageNom.value = fichier.name;
  const lecteur = new FileReader();
  lecteur.onload = () => {
    imagePreview.value = lecteur.result as string;
  };
  lecteur.readAsDataURL(fichier);
}

// redimensionne la photo (largeur max 1080 px) et la convertit en jpeg
function reduireImage(fichier: File): Promise<File> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(fichier);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (img.width <= LARGEUR_MAX) {
        resolve(fichier);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = LARGEUR_MAX;
      canvas.height = Math.round(img.height * LARGEUR_MAX / img.width);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(fichier);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve(fichier);
          return;
        }
        const nom = fichier.name.replace(/\.[^.]+$/, '') + '.jpg';
        resolve(new File([blob], nom, { type: 'image/jpeg' }));
      }, 'image/jpeg', 0.85);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(fichier);
    };
    img.src = url;
  });
}

function retirerImage() {
  imageFile.value = null;
  imageNom.value = '';
  imagePreview.value = '';
  if (fileInput.value) {
    fileInput.value.value = '';
  }
}

function reinitialiser() {
  form.value = formulaireVide();
  erreurs.value = [];
  retirerImage();
}

function valider(): string[] {
  const f = form.value;
  const messages: string[] = [];

  if (f.nom.trim().length < 3) {
    messages.push('Le nom doit contenir au moins 3 caractères.');
  }
  if (f.nomMg.trim().length < 2) {
    messages.push('Le nom malagasy est obligatoire.');
  }
  if (f.description.trim().length < 10) {
    messages.push('La description doit contenir au moins 10 caractères.');
  }

  const ingredientsRemplis = f.ingredients.filter(i => i.nom.trim() || i.quantiteNum);
  if (ingredientsRemplis.length === 0) {
    messages.push('Ajoutez au moins un ingrédient.');
  } else if (ingredientsRemplis.some(i => !i.nom.trim() || !i.quantiteNum)) {
    messages.push('Chaque ingrédient doit avoir un nom et une quantité.');
  }

  const etapesRemplies = f.etapes.filter(e => {
    const texte = typeof e === 'string' ? e : e.description;
    return texte?.trim();
  });
  if (etapesRemplies.length === 0) {
    messages.push('Ajoutez au moins une étape.');
  }
  if (!(f.tempsMin > 0)) {
    messages.push('Le temps doit être un nombre positif.');
  }
  if (!(f.coutAr > 0)) {
    messages.push('Le coût doit être un nombre positif.');
  }

  return messages;
}

async function chargerRecette(id: string) {
  try {
    const recette = await api.recetteParId(id);
    recetteId.value = id;
    modeEdition.value = true;
    
    form.value = {
      nom: recette.nom,
      nomMg: recette.nomMg,
      region: recette.region,
      description: recette.description,
      ingredients: recette.ingredients.map(i => ({
        nom: i.nom,
        quantite: i.quantite,
        quantiteNum: i.quantiteNum,
        unite: i.unite
      })),
      etapes: recette.etapes.map(e => typeof e === 'string' ? e : e.description),
      tempsMin: recette.tempsMin,
      coutAr: recette.coutAr,
      portions: recette.portions || 4,
    };
    
    if (recette.imageUrl) {
      imagePreview.value = recette.imageUrl.startsWith('data:') ? recette.imageUrl : `${BASE_URL}${recette.imageUrl}`;
      imageNom.value = 'Image existante';
    }
  } catch (e) {
    console.error('Erreur chargement recette:', e);
    ionRouter.navigate('/tabs/recettes', 'back');
  }
}

async function sauvegarder() {
  erreurs.value = valider();
  if (erreurs.value.length > 0) return;

  chargement.value = true;

  try {
    const recetteData: Partial<Recette> = {
      nom: form.value.nom.trim(),
      nomMg: form.value.nomMg.trim(),
      region: form.value.region,
      description: form.value.description.trim(),
      ingredients: form.value.ingredients
        .filter(i => i.nom.trim() && i.quantiteNum)
        .map(i => ({ 
          nom: i.nom.trim(), 
          quantite: (i.quantiteNum || 0).toString(),
          quantiteNum: i.quantiteNum || 0,
          unite: i.unite 
        })),
      etapes: form.value.etapes.map(e => {
        const texte = typeof e === 'string' ? e : e.description;
        return texte?.trim() || '';
      }).filter(e => e),
      tempsMin: form.value.tempsMin,
      coutAr: form.value.coutAr,
      portions: form.value.portions,
    };

    if (modeEdition.value && recetteId.value && user.value) {
      // Mode édition : mettre à jour
      if (imageFile.value) {
        const imageReduite = await reduireImage(imageFile.value);
        recetteData.imageUrl = await fileToBase64(imageReduite);
      }
      await api.mettreAJourRecette(recetteId.value, recetteData, user.value.uid, user.value.role || 'utilisateur');
    } else {
      // Mode création : ajouter
      const image = imageFile.value ? await reduireImage(imageFile.value) : undefined;
      await api.ajouterRecette(recetteData as NouvelleRecette, image);
      if (recetteData.nom) {
        await notifyNewRecipe(recetteData.nom);
      }
    }

    reinitialiser();
    ionRouter.navigate('/tabs/recettes', 'root', 'replace');
  } catch (e: unknown) {
    const err = e as { message?: string; details?: Record<string, string> };
    if (err.details && Object.keys(err.details).length > 0) {
      erreurs.value = Object.values(err.details);
    } else {
      erreurs.value = [err.message || modeEdition.value ? "Erreur lors de la modification de la recette." : "Erreur lors de l'ajout de la recette."];
    }
  } finally {
    chargement.value = false;
  }
}

onMounted(() => {
  const id = route.query.id as string;
  if (id) {
    chargerRecette(id);
  }
});
</script>

<style scoped>
h3 {
  font: 400 19px var(--kaly-font-titre);
  letter-spacing: -0.05em;
  margin: 24px 0 12px 0;
}

.ligne {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
}

.ligne ion-input,
.ligne ion-textarea {
  flex: 1;
}

.champ-fichier {
  display: none;
}

.ligne-ing {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  background: rgba(0,0,0,0.03);
  border-radius: 8px;
  margin-bottom: 12px;
  position: relative;
}

.quantite-ligne {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.ligne-ing ion-button {
  position: absolute;
  top: -5px;
  right: -5px;
}

.image-preview {
  position: relative;
  margin: 16px 0;
  max-width: 300px;
}

.image-preview img {
  width: 100%;
  border: 1.3px solid var(--kaly-ink);
  border-radius: 15px 15px 5px 15px;
}

.image-preview ion-button {
  position: absolute;
  top: 8px;
  right: 8px;
}
</style>
