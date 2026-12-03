import { router, Href } from 'expo-router';

const href = (path: string): Href => path as Href;

export const navigate = {
  push: (path: string) => router.push(href(path)),
  replace: (path: string) => router.replace(href(path)),
  dismiss: () => router.dismiss(),

  // Delivery Tracker Routes
  toLogin: () => router.replace(href('/(auth)/login')),
  toChanges: () => router.push(href('/changes')),

  toDeliveryDetail: (id: string) => router.push(href(`/delivery/${id}`)),

  back: () => (router.canGoBack() ? router.back() : router.replace(href('/'))),
};
