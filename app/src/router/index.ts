import { createRouter, createWebHashHistory } from '@ionic/vue-router';
import TabsPage from '@/views/TabsPage.vue';
import { useAuth } from '@/composables/useAuth';

const routes = [
  { path: '/', redirect: '/tabs/recettes' },
  { path: '/login', component: () => import('@/views/LoginPage.vue') },
  { path: '/register', component: () => import('@/views/RegisterPage.vue') },
  { path: '/recette/:id', component: () => import('@/views/RecetteDetailPage.vue') },
  { path: '/cuisine/:id', component: () => import('@/views/ModeCuisinePage.vue') },
  { path: '/galerie', component: () => import('@/views/GaleriePage.vue') },
  { path: '/voyage', component: () => import('@/views/VoyageCulinairePage.vue') },
  {
    path: '/tabs/',
    component: TabsPage,
    children: [
      { path: '', redirect: '/tabs/recettes' },
      { path: 'recettes', component: () => import('@/views/RecettesPage.vue') },
      { path: 'voyage', component: () => import('@/views/VoyageCulinairePage.vue') },
      { path: 'calendrier', component: () => import('@/views/CalendrierFetesPage.vue') },
      { path: 'galerie', component: () => import('@/views/GaleriePage.vue') },
      { path: 'ajouter', component: () => import('@/views/AjoutRecettePage.vue') },
      { path: 'profil', component: () => import('@/views/ProfilPage.vue') },
      { path: 'courses', component: () => import('@/views/ListeCoursesPage.vue') },
      { path: 'fetes', component: () => import('@/views/CalendrierFetesPage.vue') },
      { path: 'recherche-ing', component: () => import('@/views/RechercheIngredientsPage.vue') },
      // Routes existantes conservées
      { path: 'menu', component: () => import('@/views/MenuPage.vue') },
      { path: 'menu/:id', component: () => import('@/views/PlatDetailPage.vue') },
      { path: 'panier', component: () => import('@/views/PanierPage.vue') },
      { path: 'commandes', component: () => import('@/views/CommandesPage.vue') },
    ],
  },
];

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
});

// Guard d'authentification
router.beforeEach((to, from) => {
  const { estConnecte } = useAuth();
  const publicRoutes = ['/login', '/register'];
  
  if (!estConnecte.value && !publicRoutes.includes(to.path)) {
    return '/login';
  } else if (estConnecte.value && publicRoutes.includes(to.path)) {
    return '/tabs/recettes';
  }
  // Pas besoin de return ou return undefined pour laisser passer
});

export default router;
