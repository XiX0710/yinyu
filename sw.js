/**
 * Service Worker for MelodyMeet
 * 提供离线缓存、推送通知等功能
 */

const CACHE_NAME = 'melodymeet-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/src/app.js',
  '/src/services/router_new.js',
  '/src/services/AuthService.js',
  '/src/components/Navbar.js',
  '/src/components/MusicPlayer.js',
  '/src/components/Danmaku.js',
  '/src/pages/HomePage.js',
  '/src/pages/RoomPage.js',
  '/src/pages/AboutPage.js',
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// 安装事件 - 缓存资源
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: 缓存文件');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('Service Worker: 安装完成');
        return self.skipWaiting();
      })
  );
});

// 激活事件 - 清理旧缓存
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: 删除旧缓存', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker: 激活完成');
      return self.clients.claim();
    })
  );
});

// 获取事件 - 提供缓存内容
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // 如果缓存中有，直接返回
        if (response) {
          return response;
        }
        
        // 否则从网络获取
        return fetch(event.request).then(response => {
          // 检查是否有效的响应
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // 克隆响应并缓存
          const responseToCache = response.clone();
          
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });
          
          return response;
        });
      })
      .catch(() => {
        // 离线时的回退策略
        console.log('Service Worker: 离线模式，使用缓存');
        return caches.match('/index.html');
      })
  );
});

// 推送事件 - 处理推送通知
self.addEventListener('push', event => {
  console.log('Service Worker: 收到推送消息');
  
  const options = {
    body: '您有新的消息',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now()
    }
  };
  
  event.waitUntil(
    self.registration.showNotification('MelodyMeet', options)
  );
});

// 通知点击事件
self.addEventListener('notificationclick', event => {
  console.log('Service Worker: 通知被点击');
  
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow('/')
  );
});

// 同步事件 - 后台同步
self.addEventListener('sync', event => {
  console.log('Service Worker: 同步事件', event.tag);
  
  if (event.tag === 'sync-messages') {
    event.waitUntil(syncMessages());
  }
});

// 消息事件 - 处理来自页面的消息
self.addEventListener('message', event => {
  console.log('Service Worker: 收到消息', event.data);
  
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({
      version: CACHE_NAME
    });
  }
});

/**
 * 同步消息
 */
async function syncMessages() {
  try {
    // 这里可以实现消息同步逻辑
    console.log('Service Worker: 同步消息');
  } catch (error) {
    console.error('Service Worker: 同步消息失败', error);
  }
}

/**
 * 清理旧缓存
 */
async function cleanOldCaches() {
  const cacheWhitelist = [CACHE_NAME];
  
  const cacheNames = await caches.keys();
  
  return Promise.all(
    cacheNames.map(cacheName => {
      if (!cacheWhitelist.includes(cacheName)) {
        console.log('Service Worker: 删除旧缓存', cacheName);
        return caches.delete(cacheName);
      }
    })
  );
}