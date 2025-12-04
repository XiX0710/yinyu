// 简化版应用入口 - 用于快速测试和修复加载问题

// 基础工具函数
const utils = {
  // DOM操作工具
  dom: {
    getElement: (id) => document.getElementById(id),
    createElement: (tag, className, innerHTML) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (innerHTML) element.innerHTML = innerHTML;
      return element;
    },
    show: (element) => {
      if (typeof element === 'string') element = utils.dom.getElement(element);
      if (element) element.style.display = 'block';
    },
    hide: (element) => {
      if (typeof element === 'string') element = utils.dom.getElement(element);
      if (element) element.style.display = 'none';
    }
  },
  
  // 事件工具
  events: {
    on: (element, event, handler) => {
      if (typeof element === 'string') element = utils.dom.getElement(element);
      if (element) element.addEventListener(event, handler);
    },
    emit: (eventName, data) => {
      window.dispatchEvent(new CustomEvent(eventName, { detail: data }));
    }
  },
  
  // 存储工具
  storage: {
    get: (key, defaultValue = null) => {
      try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : defaultValue;
      } catch {
        return defaultValue;
      }
    },
    set: (key, value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.warn('存储失败:', error);
      }
    }
  }
};

// 简单的路由管理器
class SimpleRouter {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.init();
  }
  
  init() {
    // 监听hash变化
    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('load', () => this.handleRoute());
    
    // 注册基础路由
    this.registerRoute('', 'home', this.showHomePage);
    this.registerRoute('home', 'home', this.showHomePage);
    this.registerRoute('about', 'about', this.showAboutPage);
    this.registerRoute('rooms', 'rooms', this.showRoomsPage);
    this.registerRoute('room', 'room', this.showRoomPage);
  }
  
  registerRoute(hash, name, handler) {
    this.routes.set(name, { hash, handler });
  }
  
  handleRoute() {
    const hash = window.location.hash.slice(1) || 'home';
    const route = Array.from(this.routes.values()).find(r => r.hash === hash);
    
    if (route) {
      this.currentRoute = route;
      route.handler.call(this);
    } else {
      this.showNotFound();
    }
  }
  
  showHomePage() {
    const mainContent = utils.dom.getElement('main-content');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 flex items-center justify-center">
          <div class="text-center text-white px-6">
            <div class="mb-8">
              <i class="fas fa-music text-6xl mb-4 opacity-80"></i>
              <h1 class="text-5xl font-bold mb-4">MelodyMeet</h1>
              <p class="text-xl opacity-90 mb-8">一起听音乐，分享美好时光</p>
            </div>
            
            <div class="space-y-4 mb-8">
              <button onclick="window.location.hash='rooms'" class="bg-white text-purple-600 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors">
                <i class="fas fa-door-open mr-2"></i>进入房间
              </button>
              <button onclick="window.location.hash='about'" class="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-purple-600 transition-colors">
                <i class="fas fa-info-circle mr-2"></i>了解更多
              </button>
            </div>
            
            <div class="text-sm opacity-75">
              <p>🎵 在线音乐播放 | 💬 弹幕互动 | 🏠 私人房间</p>
            </div>
          </div>
        </div>
      `;
    }
    this.updateTitle('首页 - MelodyMeet');
  }
  
  showAboutPage() {
    const mainContent = utils.dom.getElement('main-content');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
          <div class="max-w-4xl mx-auto px-6">
            <div class="text-center mb-12">
              <h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-4">关于 MelodyMeet</h1>
              <p class="text-xl text-gray-600 dark:text-gray-300">一个现代化的音乐分享平台</p>
            </div>
            
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
              <h2 class="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">功能特色</h2>
              <div class="grid md:grid-cols-2 gap-6">
                <div class="flex items-start space-x-3">
                  <i class="fas fa-music text-purple-600 text-xl mt-1"></i>
                  <div>
                    <h3 class="font-semibold text-gray-900 dark:text-white">在线音乐播放</h3>
                    <p class="text-gray-600 dark:text-gray-300">高品质音乐流媒体播放</p>
                  </div>
                </div>
                <div class="flex items-start space-x-3">
                  <i class="fas fa-comments text-blue-600 text-xl mt-1"></i>
                  <div>
                    <h3 class="font-semibold text-gray-900 dark:text-white">弹幕互动</h3>
                    <p class="text-gray-600 dark:text-gray-300">实时弹幕评论和交流</p>
                  </div>
                </div>
                <div class="flex items-start space-x-3">
                  <i class="fas fa-users text-green-600 text-xl mt-1"></i>
                  <div>
                    <h3 class="font-semibold text-gray-900 dark:text-white">私人房间</h3>
                    <p class="text-gray-600 dark:text-gray-300">创建专属音乐分享空间</p>
                  </div>
                </div>
                <div class="flex items-start space-x-3">
                  <i class="fas fa-mobile-alt text-indigo-600 text-xl mt-1"></i>
                  <div>
                    <h3 class="font-semibold text-gray-900 dark:text-white">响应式设计</h3>
                    <p class="text-gray-600 dark:text-gray-300">完美适配各种设备</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="text-center">
              <button onclick="window.location.hash='home'" class="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                <i class="fas fa-arrow-left mr-2"></i>返回首页
              </button>
            </div>
          </div>
        </div>
      `;
    }
    this.updateTitle('关于我们 - MelodyMeet');
  }
  
  showRoomsPage() {
    const mainContent = utils.dom.getElement('main-content');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
          <div class="max-w-6xl mx-auto px-6">
            <div class="flex justify-between items-center mb-8">
              <h1 class="text-3xl font-bold text-gray-900 dark:text-white">音乐房间</h1>
              <button onclick="window.location.hash='home'" class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                <i class="fas fa-arrow-left mr-2"></i>返回
              </button>
            </div>
            
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div class="flex items-center mb-4">
                  <i class="fas fa-music text-purple-600 text-2xl mr-3"></i>
                  <h3 class="text-xl font-semibold text-gray-900 dark:text-white">流行音乐</h3>
                </div>
                <p class="text-gray-600 dark:text-gray-300 mb-4">最新流行音乐分享</p>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-500">12 人在线</span>
                  <button onclick="alert('进入房间功能开发中...')" class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                    进入
                  </button>
                </div>
              </div>
              
              <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div class="flex items-center mb-4">
                  <i class="fas fa-guitar text-blue-600 text-2xl mr-3"></i>
                  <h3 class="text-xl font-semibold text-gray-900 dark:text-white">经典摇滚</h3>
                </div>
                <p class="text-gray-600 dark:text-gray-300 mb-4">经典摇滚音乐回忆</p>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-500">8 人在线</span>
                  <button onclick="alert('进入房间功能开发中...')" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    进入
                  </button>
                </div>
              </div>
              
              <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div class="flex items-center mb-4">
                  <i class="fas fa-piano text-green-600 text-2xl mr-3"></i>
                  <h3 class="text-xl font-semibold text-gray-900 dark:text-white">轻音乐</h3>
                </div>
                <p class="text-gray-600 dark:text-gray-300 mb-4">放松身心的轻音乐</p>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-500">15 人在线</span>
                  <button onclick="alert('进入房间功能开发中...')" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                    进入
                  </button>
                </div>
              </div>
            </div>
            
            <div class="mt-8 text-center">
              <p class="text-gray-500 dark:text-gray-400">更多房间正在创建中...</p>
            </div>
          </div>
        </div>
      `;
    }
    this.updateTitle('房间列表 - MelodyMeet');
  }
  
  showRoomPage() {
    const mainContent = utils.dom.getElement('main-content');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
          <div class="max-w-4xl mx-auto px-6">
            <div class="flex justify-between items-center mb-8">
              <h1 class="text-3xl font-bold text-gray-900 dark:text-white">音乐房间</h1>
              <button onclick="window.location.hash='rooms'" class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                <i class="fas fa-arrow-left mr-2"></i>返回列表
              </button>
            </div>
            
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
              <div class="text-center mb-8">
                <i class="fas fa-music text-purple-600 text-4xl mb-4"></i>
                <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-2">房间功能开发中</h2>
                <p class="text-gray-600 dark:text-gray-300">完整的房间功能即将上线</p>
              </div>
              
              <div class="grid md:grid-cols-2 gap-6">
                <div class="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <i class="fas fa-play-circle text-blue-600 text-3xl mb-3"></i>
                  <h3 class="font-semibold mb-2">音乐播放</h3>
                  <p class="text-sm text-gray-600 dark:text-gray-300">同步播放控制</p>
                </div>
                <div class="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <i class="fas fa-comments text-green-600 text-3xl mb-3"></i>
                  <h3 class="font-semibold mb-2">实时聊天</h3>
                  <p class="text-sm text-gray-600 dark:text-gray-300">房间成员互动</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }
    this.updateTitle('房间 - MelodyMeet');
  }
  
  showNotFound() {
    const mainContent = utils.dom.getElement('main-content');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div class="text-center">
            <i class="fas fa-exclamation-triangle text-yellow-500 text-6xl mb-4"></i>
            <h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
            <p class="text-xl text-gray-600 dark:text-gray-300 mb-8">页面未找到</p>
            <button onclick="window.location.hash='home'" class="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors">
              返回首页
            </button>
          </div>
        </div>
      `;
    }
    this.updateTitle('页面未找到 - MelodyMeet');
  }
  
  updateTitle(title) {
    document.title = title;
  }
}

// 简单的导航栏
class SimpleNavbar {
  constructor() {
    this.init();
  }
  
  init() {
    const navbar = utils.dom.getElement('navbar');
    if (navbar) {
      navbar.innerHTML = `
        <div class="bg-white dark:bg-gray-800 shadow-lg">
          <div class="max-w-7xl mx-auto px-4">
            <div class="flex justify-between items-center h-16">
              <div class="flex items-center">
                <a href="#home" class="text-xl font-bold text-purple-600 dark:text-purple-400">
                  <i class="fas fa-music mr-2"></i>MelodyMeet
                </a>
              </div>
              
              <div class="hidden md:flex items-center space-x-6">
                <a href="#home" class="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  <i class="fas fa-home mr-1"></i>首页
                </a>
                <a href="#rooms" class="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  <i class="fas fa-door-open mr-1"></i>房间
                </a>
                <a href="#about" class="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  <i class="fas fa-info-circle mr-1"></i>关于
                </a>
              </div>
              
              <div class="flex items-center space-x-4">
                <button onclick="alert('用户功能开发中...')" class="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400">
                  <i class="fas fa-user"></i>
                </button>
                <button onclick="alert('设置功能开发中...')" class="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400">
                  <i class="fas fa-cog"></i>
                </button>
              </div>
            </div>
          </div>
          
          <div class="md:hidden bg-gray-50 dark:bg-gray-700 px-4 py-2">
            <div class="flex space-x-4">
              <a href="#home" class="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400">
                <i class="fas fa-home"></i>
              </a>
              <a href="#rooms" class="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400">
                <i class="fas fa-door-open"></i>
              </a>
              <a href="#about" class="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400">
                <i class="fas fa-info-circle"></i>
              </a>
            </div>
          </div>
        </div>
      `;
    }
  }
}

// 简单的音乐播放器
class SimpleMusicPlayer {
  constructor() {
    this.isPlaying = false;
    this.currentTrack = null;
    this.volume = 0.7;
    this.init();
  }
  
  init() {
    const player = utils.dom.getElement('music-player');
    if (player) {
      player.innerHTML = `
        <div class="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div class="max-w-7xl mx-auto px-4 py-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-4">
                <button onclick="app.musicPlayer.togglePlay()" class="bg-purple-600 text-white w-10 h-10 rounded-full hover:bg-purple-700 transition-colors flex items-center justify-center">
                  <i id="play-icon" class="fas fa-play"></i>
                </button>
                
                <div class="hidden md:block">
                  <h4 id="track-title" class="font-semibold text-gray-900 dark:text-white">暂无播放</h4>
                  <p id="track-artist" class="text-sm text-gray-600 dark:text-gray-300">-</p>
                </div>
              </div>
              
              <div class="flex items-center space-x-4">
                <button onclick="app.musicPlayer.previousTrack()" class="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400">
                  <i class="fas fa-step-backward"></i>
                </button>
                <button onclick="app.musicPlayer.nextTrack()" class="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400">
                  <i class="fas fa-step-forward"></i>
                </button>
                
                <div class="flex items-center space-x-2">
                  <i class="fas fa-volume-down text-gray-600 dark:text-gray-300"></i>
                  <input type="range" min="0" max="100" value="70" onchange="app.musicPlayer.setVolume(this.value)" class="w-20">
                  <i class="fas fa-volume-up text-gray-600 dark:text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }
  }
  
  togglePlay() {
    this.isPlaying = !this.isPlaying;
    const icon = document.getElementById('play-icon');
    if (icon) {
      icon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
    }
    
    if (this.isPlaying) {
      this.loadTrack({
        title: '示例音乐',
        artist: '示例艺术家'
      });
    }
  }
  
  loadTrack(track) {
    this.currentTrack = track;
    const title = document.getElementById('track-title');
    const artist = document.getElementById('track-artist');
    
    if (title) title.textContent = track.title;
    if (artist) artist.textContent = track.artist;
  }
  
  setVolume(value) {
    this.volume = value / 100;
  }
  
  previousTrack() {
    console.log('上一首');
  }
  
  nextTrack() {
    console.log('下一首');
  }
}

// 简单的弹幕系统
class SimpleDanmaku {
  constructor() {
    this.danmakuContainer = utils.dom.getElement('danmaku-layer');
    this.init();
  }
  
  init() {
    if (this.danmakuContainer) {
      // 添加一些示例弹幕
      setTimeout(() => {
        this.sendDanmaku('欢迎来到 MelodyMeet! 🎵');
        setTimeout(() => {
          this.sendDanmaku('这里可以听音乐和发送弹幕 💬');
        }, 2000);
        setTimeout(() => {
          this.sendDanmaku('点击导航栏探索更多功能 ✨');
        }, 4000);
      }, 1000);
    }
  }
  
  sendDanmaku(text) {
    if (!this.danmakuContainer) return;
    
    const danmaku = utils.dom.createElement('div', 'absolute text-white text-lg font-medium whitespace-nowrap pointer-events-none');
    danmaku.textContent = text;
    danmaku.style.top = Math.random() * 80 + 10 + '%';
    danmaku.style.right = '-300px';
    danmaku.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
    danmaku.style.zIndex = '1000';
    
    this.danmakuContainer.appendChild(danmaku);
    
    // 动画效果
    let position = window.innerWidth + 300;
    const speed = 2 + Math.random() * 2;
    
    const animate = () => {
      position -= speed;
      danmaku.style.right = (window.innerWidth - position) + 'px';
      
      if (position > -300) {
        requestAnimationFrame(animate);
      } else {
        danmaku.remove();
      }
    };
    
    requestAnimationFrame(animate);
  }
}

// 主应用类
class SimpleMelodyMeetApp {
  constructor() {
    this.router = new SimpleRouter();
    this.navbar = new SimpleNavbar();
    this.musicPlayer = new SimpleMusicPlayer();
    this.danmaku = new SimpleDanmaku();
    this.state = {
      theme: utils.storage.get('theme', 'light')
    };
    
    this.init();
  }
  
  init() {
    // 设置主题
    this.setTheme(this.state.theme);
    
    // 设置主题切换按钮
    this.setupThemeToggle();
    
    // 隐藏加载动画
    setTimeout(() => {
      const loadingOverlay = document.getElementById('loading-overlay');
      if (loadingOverlay) {
        loadingOverlay.style.opacity = '0';
        setTimeout(() => {
          loadingOverlay.style.display = 'none';
        }, 300);
      }
    }, 1000);
    
    console.log('✅ MelodyMeet 简化版加载完成！');
  }
  
  setTheme(theme) {
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(theme);
    utils.storage.set('theme', theme);
    this.state.theme = theme;
  }
  
  setupThemeToggle() {
    // 等待DOM加载完成
    setTimeout(() => {
      // 在导航栏添加主题切换按钮
      const navbar = utils.dom.getElement('navbar');
      if (navbar) {
        const themeButton = utils.dom.createElement('button', 'text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 ml-4');
        themeButton.innerHTML = '<i class="fas fa-moon"></i>';
        themeButton.onclick = () => {
          const newTheme = this.state.theme === 'light' ? 'dark' : 'light';
          this.setTheme(newTheme);
          themeButton.innerHTML = newTheme === 'light' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
        };
        
        // 添加到导航栏的末尾
        const navContainer = navbar.querySelector('.flex.items-center.space-x-4');
        if (navContainer) {
          navContainer.appendChild(themeButton);
        }
      }
    }, 100);
  }
}

// 全局错误处理
window.addEventListener('error', (event) => {
  console.error('全局错误:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('未处理的Promise拒绝:', event.reason);
});

// 创建全局应用实例
window.app = new SimpleMelodyMeetApp();

// 导出默认实例
export default window.app;