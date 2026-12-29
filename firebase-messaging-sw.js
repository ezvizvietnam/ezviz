// Service worker cho Hieutech Support Portal — CHỈ dùng để (1) nhận push thông báo Firebase Cloud Messaging
// lúc trang/app đang đóng hoặc chạy nền, và (2) thỏa điều kiện "có service worker" để cài đặt PWA.
// Cố ý KHÔNG cache bất kỳ file nào (không có offline mode) — vì chủ shop cập nhật index.html thường xuyên
// qua GitHub Pages, cache sẽ khiến máy đã cài app không thấy bản mới nhất.

importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCuh7Y2pf-EMGY7z9Go50LGjfya33UrxII",
  authDomain: "ezviztechnial.firebaseapp.com",
  databaseURL: "https://ezviztechnial-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ezviztechnial",
  storageBucket: "ezviztechnial.firebasestorage.app",
  messagingSenderId: "972490081890",
  appId: "1:972490081890:web:30d71ca97273a88c84f33b"
});

const messaging = firebase.messaging();

// Thông báo đến khi app/tab KHÔNG ở foreground (đóng hẳn hoặc đang ở tab khác) — tin foreground được xử lý
// riêng trong index.html (onMessage) để không hiện 2 lần khi app đang mở.
messaging.onBackgroundMessage((payload) => {
  const title = (payload.notification && payload.notification.title) || 'Hieutech Support';
  const body = (payload.notification && payload.notification.body) || '';
  self.registration.showNotification(title, {
    body,
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: payload.data || {}
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.click_action) || self.registration.scope;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      for (const client of windowClients) {
        if (client.url.indexOf(self.registration.scope) === 0 && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// Fetch handler rỗng (không respondWith) — chỉ để thỏa điều kiện installability của PWA, hành vi mạng giữ nguyên mặc định
self.addEventListener('fetch', () => {});
