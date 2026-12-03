import { ref } from 'vue';
import firebaseService from '@/services/firebase';

const notificationToken = ref<string | null>(null);
const permissionGranted = ref(false);

export function useNotifications() {
  // Demander la permission et obtenir le token
  async function requestPermission(): Promise<string | null> {
    const token = await firebaseService.requestNotificationPermission();
    if (token) {
      notificationToken.value = token;
      permissionGranted.value = true;
    }
    return token;
  }

  // Écouter les messages entrants
  function onMessage(callback: (payload: any) => void) {
    return firebaseService.onNotificationMessage(callback);
  }

  // Notification locale (pour les rappels)
  function sendLocalNotification(title: string, body: string) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/icon/icon.png',
        badge: '/icon/icon.png',
      });
    }
  }

  // Notification quand une nouvelle recette est ajoutée
  async function notifyNewRecipe(recetteNom: string) {
    if (permissionGranted.value) {
      sendLocalNotification(
        'Nouvelle recette !',
        `${recetteNom} a été ajoutée avec succès.`
      );
    }
  }

  // Notification "Recette du jour"
  function notifyRecipeOfDay(recetteNom: string, region: string) {
    if (permissionGranted.value) {
      sendLocalNotification(
        'Recette du jour 🍽️',
        `Découvrez ${recetteNom} (${region}) !`
      );
    }
  }

  // Notification rappel cuisine
  function notifyCookingReminder(recetteNom: string, etape: string) {
    if (permissionGranted.value) {
      sendLocalNotification(
        'Cuisine en cours 👨‍🍳',
        `${recetteNom}: ${etape}`
      );
    }
  }

  // Notification favori ajouté
  function notifyFavoriteAdded(recetteNom: string) {
    if (permissionGranted.value) {
      sendLocalNotification(
        'Favori ajouté ❤️',
        `${recetteNom} est dans vos favoris !`
      );
    }
  }

  // Notification nouvelle recette de la région préférée
  function notifyNewRegionRecipe(region: string, count: number) {
    if (permissionGranted.value) {
      sendLocalNotification(
        `Nouvelles recettes ${region} 🌍`,
        `${count} nouvelle(s) recette(s) disponible(s) !`
      );
    }
  }

  return {
    notificationToken,
    permissionGranted,
    requestPermission,
    onMessage,
    sendLocalNotification,
    notifyNewRecipe,
    notifyRecipeOfDay,
    notifyCookingReminder,
    notifyFavoriteAdded,
    notifyNewRegionRecipe,
  };
}
