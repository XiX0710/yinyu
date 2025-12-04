// PWA功能和离线支持

/**
 * PWA管理器
 */
export class PWAManager {
  constructor() {
    this.isInstalled = false;
    this.deferredPrompt = null;
    this.cacheName = 'melody-meet-v1';
    this.offlineResources = [
      '/',
      '/index.html',
      '/src/styles/global.css',
      '/src/app.js',
      '/src/components/Navbar.js',
      '/src/components/MusicPlayer.js',
      '/src/components/Danmaku.js',
      '/src/services/AuthService.js',
      '/src/utils/index.js'
    ];
    
    this.init();
  }
  
  init() {
    // 监听安装提示
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt = event;
      this.showInstallPrompt();
    });
    
    // 监听应用安装
    window.addEventListener('appinstalled', () => {
      this.isInstalled = true;
      this.hideInstallPrompt();
      console.log('PWA已安装');
    });
    
    // 检查是否已安装
    this.checkInstallation();
    
    // 注册Service Worker
    this.registerServiceWorker();
    
    // 监听网络状态
    this.setupNetworkHandling();
  }
  
  async checkInstallation() {
    if ('getInstalledRelatedApps' in navigator) {
      try {
        const relatedApps = await navigator.getInstalledRelatedApps();
        this.isInstalled = relatedApps.length > 0;
      } catch (error) {
        console.warn('检查安装状态失败:', error);
      }
    }
  }
  
  showInstallPrompt() {
    // 显示安装提示UI
    const installBanner = document.createElement('div');
    installBanner.id = 'install-banner';
    installBanner.className = 'install-banner';
    installBanner.innerHTML = `
      <div class="install-banner-content">
        <div class="install-banner-icon">🎵</div>
        <div class="install-banner-text">
          <h3>安装 MelodyMeet</h3>
          <p>享受离线音乐体验和更多功能</p>
        </div>
        <div class="install-banner-actions">
          <button id="install-accept" class="btn btn-primary">安装</button>
          <button id="install-dismiss" class="btn btn-secondary">稍后</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(installBanner);
    
    // 绑定事件
    document.getElementById('install-accept').addEventListener('click', () => {
      this.acceptInstall();
    });
    
    document.getElementById('install-dismiss').addEventListener('click', () => {
      this.dismissInstall();
    });
    
    // 显示动画
    setTimeout(() => {
      installBanner.classList.add('show');
    }, 100);
  }
  
  hideInstallPrompt() {
    const installBanner = document.getElementById('install-banner');
    if (installBanner) {
      installBanner.classList.remove('show');
      setTimeout(() => {
        installBanner.remove();
      }, 300);
    }
  }
  
  async acceptInstall() {
    if (this.deferredPrompt) {
      try {
        this.deferredPrompt.prompt();
        const { outcome } = await this.deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
          console.log('用户接受了安装');
        } else {
          console.log('用户拒绝了安装');
        }
        
        this.deferredPrompt = null;
      } catch (error) {
        console.error('安装失败:', error);
      }
    }
    
    this.hideInstallPrompt();
  }
  
  dismissInstall() {
    this.hideInstallPrompt();
    // 可以设置cookie或本地存储来记住用户的选择
    localStorage.setItem('install-dismissed', Date.now().toString());
  }
  
  async registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker注册成功');
        
        // 监听更新
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              this.showUpdatePrompt();
            }
          });
        });
        
        return registration;
      } catch (error) {
        console.error('Service Worker注册失败:', error);
      }
    }
  }
  
  showUpdatePrompt() {
    const updateBanner = document.createElement('div');
    updateBanner.id = 'update-banner';
    updateBanner.className = 'update-banner';
    updateBanner.innerHTML = `
      <div class="update-banner-content">
        <div class="update-banner-icon">🔄</div>
        <div class="update-banner-text">
          <h3>有新版本可用</h3>
          <p>点击刷新以获取最新功能</p>
        </div>
        <div class="update-banner-actions">
          <button id="update-refresh" class="btn btn-primary">刷新</button>
          <button id="update-dismiss" class="btn btn-secondary">稍后</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(updateBanner);
    
    document.getElementById('update-refresh').addEventListener('click', () => {
      this.acceptUpdate();
    });
    
    document.getElementById('update-dismiss').addEventListener('click', () => {
      this.dismissUpdate();
    });
    
    setTimeout(() => {
      updateBanner.classList.add('show');
    }, 100);
  }
  
  acceptUpdate() {
    // 跳过等待的Service Worker
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
    }
    
    // 刷新页面
    window.location.reload();
  }
  
  dismissUpdate() {
    const updateBanner = document.getElementById('update-banner');
    if (updateBanner) {
      updateBanner.classList.remove('show');
      setTimeout(() => {
        updateBanner.remove();
      }, 300);
    }
  }
  
  setupNetworkHandling() {
    // 监听网络状态变化
    window.addEventListener('online', () => {
      this.handleNetworkChange(true);
    });
    
    window.addEventListener('offline', () => {
      this.handleNetworkChange(false);
    });
    
    // 初始状态
    this.handleNetworkChange(navigator.onLine);
  }
  
  handleNetworkChange(isOnline) {
    if (isOnline) {
      document.body.classList.remove('offline-mode');
      this.syncOfflineData();
    } else {
      document.body.classList.add('offline-mode');
      this.enableOfflineMode();
    }
    
    // 触发网络状态变化事件
    window.dispatchEvent(new CustomEvent('networkchange', {
      detail: { isOnline }
    }));
  }
  
  enableOfflineMode() {
    console.log('进入离线模式');
    
    // 显示离线提示
    this.showOfflineNotification();
    
    // 启用离线功能
    this.enableOfflineFeatures();
  }
  
  showOfflineNotification() {
    const notification = document.createElement('div');
    notification.id = 'offline-notification';
    notification.className = 'offline-notification';
    notification.innerHTML = `
      <div class="offline-notification-content">
        <div class="offline-notification-icon">📡</div>
        <div class="offline-notification-text">
          <p>您已进入离线模式</p>
        </div>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.classList.add('show');
    }, 100);
    
    // 5秒后自动隐藏
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 5000);
  }
  
  enableOfflineFeatures() {
    // 启用离线音乐播放
    this.enableOfflineMusic();
    
    // 启用离线缓存
    this.enableOfflineCache();
  }
  
  enableOfflineMusic() {
    // 缓存已播放的音乐
    const musicCache = JSON.parse(localStorage.getItem('offline-music') || '[]');
    
    // 监听音乐播放
    document.addEventListener('musicplay', (event) => {
      const musicData = event.detail;
      if (musicData && !musicCache.find(m => m.id === musicData.id)) {
        musicCache.push(musicData);
        localStorage.setItem('offline-music', JSON.stringify(musicCache));
      }
    });
  }
  
  enableOfflineCache() {
    // 缓存重要数据
    const importantData = [
      'user-preferences',
      'room-history',
      'music-playlist'
    ];
    
    importantData.forEach(key => {
      const data = localStorage.getItem(key);
      if (data) {
        this.cacheData(key, data);
      }
    });
  }
  
  cacheData(key, data) {
    // 使用IndexedDB进行数据缓存
    if ('indexedDB' in window) {
      this.saveToIndexedDB(key, data);
    } else {
      // 降级到localStorage
      localStorage.setItem(`offline-${key}`, data);
    }
  }
  
  async saveToIndexedDB(key, data) {
    try {
      const db = await this.openIndexedDB();
      const transaction = db.transaction(['offline-data'], 'readwrite');
      const store = transaction.objectStore('offline-data');
      
      await store.put({
        key,
        data,
        timestamp: Date.now()
      });
      
      console.log(`数据已缓存到IndexedDB: ${key}`);
    } catch (error) {
      console.error('IndexedDB缓存失败:', error);
    }
  }
  
  async openIndexedDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('MelodyMeet-Offline', 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('offline-data')) {
          db.createObjectStore('offline-data', { keyPath: 'key' });
        }
      };
    });
  }
  
  async syncOfflineData() {
    console.log('同步离线数据...');
    
    try {
      // 从IndexedDB获取离线数据
      const offlineData = await this.getOfflineData();
      
      // 同步到服务器
      for (const [key, data] of Object.entries(offlineData)) {
        await this.syncDataToServer(key, data);
      }
      
      // 清除已同步的数据
      await this.clearOfflineData();
      
      console.log('离线数据同步完成');
    } catch (error) {
      console.error('离线数据同步失败:', error);
    }
  }
  
  async getOfflineData() {
    try {
      const db = await this.openIndexedDB();
      const transaction = db.transaction(['offline-data'], 'readonly');
      const store = transaction.objectStore('offline-data');
      
      const data = {};
      const request = store.openCursor();
      
      return new Promise((resolve) => {
        request.onsuccess = (event) => {
          const cursor = event.target.result;
          if (cursor) {
            data[cursor.value.key] = cursor.value.data;
            cursor.continue();
          } else {
            resolve(data);
          }
        };
      });
    } catch (error) {
      console.error('获取离线数据失败:', error);
      return {};
    }
  }
  
  async syncDataToServer(key, data) {
    // 这里实现数据同步逻辑
    console.log(`同步数据到服务器: ${key}`);
    
    // 模拟API调用
    return new Promise(resolve => {
      setTimeout(() => {
        console.log(`数据同步完成: ${key}`);
        resolve();
      }, 1000);
    });
  }
  
  async clearOfflineData() {
    try {
      const db = await this.openIndexedDB();
      const transaction = db.transaction(['offline-data'], 'readwrite');
      const store = transaction.objectStore('offline-data');
      
      await store.clear();
      console.log('离线数据已清除');
    } catch (error) {
      console.error('清除离线数据失败:', error);
    }
  }
  
  /**
   * 获取缓存统计
   */
  async getCacheStats() {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        return {
          usage: estimate.usage,
          quota: estimate.quota,
          usageDetails: estimate.usageDetails
        };
      } catch (error) {
        console.error('获取缓存统计失败:', error);
      }
    }
    
    return null;
  }
  
  /**
   * 清除缓存
   */
  async clearCache() {
    try {
      // 清除Service Worker缓存
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }
      
      // 清除IndexedDB
      await this.clearOfflineData();
      
      // 清除localStorage
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('offline-')) {
          localStorage.removeItem(key);
        }
      });
      
      console.log('缓存已清除');
    } catch (error) {
      console.error('清除缓存失败:', error);
    }
  }
}

/**
 * 推送通知管理器
 */
export class PushNotificationManager {
  constructor() {
    this.isSupported = 'Notification' in window && 'serviceWorker' in navigator;
    this.permission = Notification.permission;
    this.swRegistration = null;
  }
  
  async init() {
    if (!this.isSupported) {
      console.warn('推送通知不支持');
      return;
    }
    
    // 获取Service Worker注册
    if (navigator.serviceWorker.controller) {
      this.swRegistration = await navigator.serviceWorker.ready;
    }
  }
  
  async requestPermission() {
    if (!this.isSupported) return false;
    
    if (this.permission === 'default') {
      this.permission = await Notification.requestPermission();
    }
    
    return this.permission === 'granted';
  }
  
  async showNotification(title, options = {}) {
    if (!this.isSupported || this.permission !== 'granted') return;
    
    const defaultOptions = {
      body: '',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/badge-72x72.png',
      vibrate: [200, 100, 200],
      tag: 'melody-meet-notification',
      requireInteraction: false,
      actions: []
    };
    
    const notificationOptions = { ...defaultOptions, ...options };
    
    try {
      if (this.swRegistration && this.swRegistration.showNotification) {
        await this.swRegistration.showNotification(title, notificationOptions);
      } else {
        new Notification(title, notificationOptions);
      }
    } catch (error) {
      console.error('显示通知失败:', error);
    }
  }
  
  async subscribeToPush() {
    if (!this.isSupported || !this.swRegistration) return null;
    
    try {
      const subscription = await this.swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array('YOUR_PUBLIC_VAPID_KEY')
      });
      
      console.log('已订阅推送通知');
      return subscription;
    } catch (error) {
      console.error('订阅推送通知失败:', error);
      return null;
    }
  }
  
  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, '+')
      .replace(/_/g, '/');
    
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }
}

// 创建全局实例
export const pwaManager = new PWAManager();
export const pushNotificationManager = new PushNotificationManager();

// 初始化推送通知管理器
pushNotificationManager.init();

// 导出默认
export default {
  PWAManager,
  PushNotificationManager,
  pwaManager,
  pushNotificationManager
};