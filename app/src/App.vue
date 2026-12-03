<template>
  <ion-app>
    <div v-if="estHorsLigne" class="offline-banner">
      <ion-icon :icon="cloudOfflineOutline" />
      {{ t('offline.banner') }}
    </div>
    <ion-router-outlet />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet, IonIcon } from '@ionic/vue';
import { cloudOfflineOutline } from 'ionicons/icons';
import { useOffline } from '@/composables/useOffline';
import { useI18n } from '@/composables/useI18n';

const { estHorsLigne } = useOffline();
const { t } = useI18n();
</script>

<style>
.offline-banner {
  background: var(--ion-color-warning);
  color: var(--ion-color-warning-step-950);
  text-align: center;
  padding: 5px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  position: sticky;
  top: 0;
  z-index: 9999;
}
</style>
