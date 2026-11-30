<template>
  <ion-page>
    <ion-content>
      <div class="kaly-entete">
        <div class="kaly-brand"><span class="kaly-brand-mark">✳</span>KALY!</div>
        <div class="kaly-kicker">Carnet de courses</div>
        <h2 class="kaly-titre">Ma liste<br /><span class="souligne">de courses</span></h2>
      </div>

      <div v-if="listeCourses.length === 0" class="empty-state">
        <ion-icon :icon="cartOutline" class="large-icon" />
        <p>{{ t('shopping_list.empty') }}</p>
        <ion-button router-link="/tabs/recettes" class="kaly-btn-contour">
          {{ t('recettes.title') }}
        </ion-button>
      </div>

      <ion-list v-else class="kaly-carte liste">
        <div v-for="(item, index) in listeCourses" :key="item.nom + item.unite">
          <ion-item-sliding>
            <ion-item>
              <ion-checkbox slot="start" :checked="item.coche" @ion-change="toggleItem(index)" />
              <ion-label :class="{ 'item-done': item.coche }">
                <h3>{{ item.nom }}</h3>
                <p>{{ item.quantite }}</p>
                <ion-note v-if="item.recetteNom" slot="end" color="medium">{{ item.recetteNom }}</ion-note>
              </ion-label>
            </ion-item>

            <ion-item-options side="end">
              <ion-item-option color="danger" @click="supprimerItem(index)">
                <ion-icon slot="icon-only" :icon="trashOutline" />
              </ion-item-option>
            </ion-item-options>
          </ion-item-sliding>
        </div>
      </ion-list>

      <ion-button
        v-if="listeCourses.length > 0"
        expand="block"
        class="kaly-btn-rouge deconnexion"
        @click="confirmerToutEffacer"
      >
        <ion-icon slot="start" :icon="trashOutline" />
        {{ t('shopping_list.clear_all') }}
      </ion-button>

      <ion-alert
        :is-open="showAlert"
        :header="t('shopping_list.clear_all')"
        :message="'Voulez-vous vraiment vider votre liste ?'"
        :buttons="[
          { text: t('common.cancel'), role: 'cancel', handler: () => showAlert = false },
          { text: t('common.delete'), handler: handleToutEffacer }
        ]"
        @did-dismiss="showAlert = false"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonPage, IonContent,
  IonList, IonItem, IonLabel, IonCheckbox,
  IonButton, IonIcon, IonItemSliding, IonItemOptions, IonItemOption,
  IonNote, IonAlert
} from '@ionic/vue';
import { cartOutline, trashOutline } from 'ionicons/icons';
import { useCourses } from '@/composables/useCourses';
import { useI18n } from '@/composables/useI18n';

const { listeCourses, toggleItem, supprimerItem, toutEffacer } = useCourses();
const { t } = useI18n();

const showAlert = ref(false);

function confirmerToutEffacer() {
  showAlert.value = true;
}

function handleToutEffacer() {
  toutEffacer();
  showAlert.value = false;
}
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.large-icon {
  font-size: 64px;
  margin-bottom: 16px;
  color: var(--kaly-muted);
}

.liste {
  overflow: hidden;
  padding: 0;
}

.deconnexion {
  margin-top: 28px;
}

.item-done h3, .item-done p {
  text-decoration: line-through;
  opacity: 0.6;
}
</style>
