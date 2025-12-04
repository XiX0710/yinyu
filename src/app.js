// 主应用入口文件 - 集成所有组件和服务

import { RouterService as Router } from './services/router.js';
import { Navbar } from './components/Navbar.js';
import { MusicPlayer } from './components/MusicPlayer.js';
import { Danmaku } from './components/Danmaku.js';
import { AuthService } from './services/AuthService.js';
import { pwaManager, pushNotificationManager } from './services/pwa.js';
import { 
  responsiveManager, 
  uiOptimizer,
  performanceMonitor 
} from './utils/responsive.js';
import {
  resourceOptimizer,
  memoryManager,
  renderOptimizer,
  uxEnhancer
} from './services/optimization.js';
import { 
  storage,
  EventBus,
  debounce,
  throttle,
  detectDevice,
  detectBrowser,
  detectOS
} from './utils/index.js';

/**
 * 主应用类
 */
class MelodyMeetApp {
  constructor() {
    // 应用状态
    this.state = {
      isInitialized: false,
      isOnline: navigator.onLine,
      currentPage: 'home',
      user: null,
      music: {
        isPlaying: false,
        currentTrack: null,
        volume: 0.7,
        isMuted: false
      },
      room: {
        currentRoom: null,
        participants: [],
        messages: []
      },
      preferences: {
        theme: storage.get('theme', 'light'),
        language: storage.get('language', 'zh-CN'),
        autoplay: storage.get('autoplay', false),
        danmaku: storage.get('danmaku-enabled', true),
        notifications: storage.get('notifications-enabled', true)
      }
    };
    
    // 服务实例
    this.router = null;
    this.navbar = null;
    this.musicPlayer = null;
    this.danmaku = null;
    this.authService = null;
    this.eventBus = null;
    
    // DOM元素缓存
    this.elements = {};
    
    // 初始化
    this.init();
  }
  
  /**
   * 初始化应用
   */
  async init() {
    try {
      console.log('🎵 正在初始化 MelodyMeet...');
      
      // 1. 基础设置
      this.setupBasicConfig();
      
      // 2. 初始化事件总线
      this.initEventBus();
      
      // 3. 初始化服务
      await this.initServices();
      
      // 4. 初始化组件
      await this.initComponents();
      
      // 5. 设置事件监听
      this.setupEventListeners();
      
      // 6. 设置键盘快捷键
      this.setupKeyboardShortcuts();
      
      // 7. 注册Service Worker
      await this.registerServiceWorker();
      
      // 8. 性能监控
      this.startPerformanceMonitoring();
      
      // 9. 应用就绪
      this.state.isInitialized = true;
      this.onAppReady();
      
      console.log('✅ MelodyMeet 初始化完成！');
      
    } catch (error) {
      console.error('❌ 应用初始化失败:', error);
      this.showError('应用初始化失败，请刷新页面重试');
    }
  }
  
  /**
   * 基础设置
   */
  setupBasicConfig() {
    // 设置主题
    this.setTheme(this.state.preferences.theme);
    
    // 设置语言
    this.setLanguage(this.state.preferences.language);
    
    // 检测设备信息
    this.state.device = {
      type: detectDevice(),
      browser: detectBrowser(),
      os: detectOS()
    };
    
    // 缓存DOM元素
    this.cacheElements();
    
    // 添加设备类
    document.body.classList.add(`device-${this.state.device.type}`);
    document.body.classList.add(`browser-${this.state.device.browser}`);
    document.body.classList.add(`os-${this.state.device.os}`);
  }
  
  /**
   * 缓存DOM元素
   */
  cacheElements() {
    this.elements = {
      app: document.getElementById('app'),
      navbar: document.getElementById('navbar'),
      mainContent: document.getElementById('main-content'),
      musicPlayer: document.getElementById('music-player'),
      danmakuLayer: document.getElementById('danmaku-layer'),
      loadingOverlay: document.getElementById('loading-overlay'),
      errorOverlay: document.getElementById('error-overlay')
    };
  }
  
  /**
   * 初始化事件总线
   */
  initEventBus() {
    this.eventBus = new EventBus();
    
    // 监听重要事件
    this.eventBus.on('user-login', (user) => {
      this.state.user = user;
      this.onUserLogin(user);
    });
    
    this.eventBus.on('user-logout', () => {
      this.state.user = null;
      this.onUserLogout();
    });
    
    this.eventBus.on('music-play', (track) => {
      this.state.music.currentTrack = track;
      this.state.music.isPlaying = true;
      this.onMusicPlay(track);
    });
    
    this.eventBus.on('music-pause', () => {
      this.state.music.isPlaying = false;
      this.onMusicPause();
    });
    
    this.eventBus.on('room-join', (room) => {
      this.state.room.currentRoom = room;
      this.onRoomJoin(room);
    });
    
    this.eventBus.on('room-leave', () => {
      this.state.room.currentRoom = null;
      this.onRoomLeave();
    });
    
    this.eventBus.on('danmaku-send', (danmaku) => {
      this.onDanmakuSend(danmaku);
    });
    
    this.eventBus.on('error', (error) => {
      this.showError(error.message || '发生未知错误');
    });
  }
  
  /**
   * 初始化服务
   */
  async initServices() {
    // 初始化认证服务
    this.authService = new AuthService();
    await this.authService.init();
    
    // 检查用户登录状态
    const user = await this.authService.getCurrentUser();
    if (user) {
      this.state.user = user;
      this.eventBus.emit('user-login', user);
    }
    
    // 初始化路由器
    this.router = new Router();
    await this.router.init();
  }
  
  /**
   * 初始化组件
   */
  async initComponents() {
    // 初始化导航栏
    if (this.elements.navbar) {
      this.navbar = new Navbar(this.elements.navbar, {
        user: this.state.user,
        theme: this.state.preferences.theme,
        onNavigate: (page) => this.navigateTo(page),
        onThemeChange: (theme) => this.setTheme(theme),
        onLanguageChange: (lang) => this.setLanguage(lang)
      });
      await this.navbar.init();
    }
    
    // 初始化音乐播放器
    if (this.elements.musicPlayer) {
      this.musicPlayer = new MusicPlayer(this.elements.musicPlayer, {
        autoplay: this.state.preferences.autoplay,
        volume: this.state.music.volume,
        onPlay: (track) => this.eventBus.emit('music-play', track),
        onPause: () => this.eventBus.emit('music-pause'),
        onVolumeChange: (volume) => this.setVolume(volume),
        onTrackChange: (track) => this.onTrackChange(track)
      });
      await this.musicPlayer.init();
    }
    
    // 初始化弹幕系统
    if (this.elements.danmakuLayer) {
      this.danmaku = new Danmaku(this.elements.danmakuLayer, {
        enabled: this.state.preferences.danmaku,
        onSend: (danmaku) => this.eventBus.emit('danmaku-send', danmaku)
      });
      await this.danmaku.init();
    }
  }
  
  /**
   * 设置事件监听
   */
  setupEventListeners() {
    // 窗口大小变化
    window.addEventListener('resize', debounce(() => {
      this.onWindowResize();
    }, 300));
    
    // 在线状态变化
    window.addEventListener('online', () => {
      this.state.isOnline = true;
      this.onNetworkChange(true);
    });
    
    window.addEventListener('offline', () => {
      this.state.isOnline = false;
      this.onNetworkChange(false);
    });
    
    // 页面可见性变化
    document.addEventListener('visibilitychange', () => {
      this.onVisibilityChange();
    });
    
    // 页面加载完成
    window.addEventListener('load', () => {
      this.onPageLoad();
    });
    
    // 页面卸载
    window.addEventListener('beforeunload', () => {
      this.onPageUnload();
    });
    
    // 错误处理
    window.addEventListener('error', (event) => {
      this.onError(event.error);
    });
    
    window.addEventListener('unhandledrejection', (event) => {
      this.onUnhandledRejection(event.reason);
    });
    
    // 触摸事件优化
    if ('ontouchstart' in window) {
      document.addEventListener('touchstart', () => {}, { passive: true });
      document.addEventListener('touchmove', () => {}, { passive: true });
    }
  }
  
  /**
   * 设置键盘快捷键
   */
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (event) => {
      // 空格键：播放/暂停音乐
      if (event.code === 'Space' && !event.target.matches('input, textarea')) {
        event.preventDefault();
        this.toggleMusic();
      }
      
      // 左右箭头：上一首/下一首
      if (event.code === 'ArrowLeft' && event.ctrlKey) {
        event.preventDefault();
        this.previousTrack();
      }
      
      if (event.code === 'ArrowRight' && event.ctrlKey) {
        event.preventDefault();
        this.nextTrack();
      }
      
      // 上下箭头：音量调节
      if (event.code === 'ArrowUp' && event.ctrlKey) {
        event.preventDefault();
        this.adjustVolume(0.1);
      }
      
      if (event.code === 'ArrowDown' && event.ctrlKey) {
        event.preventDefault();
        this.adjustVolume(-0.1);
      }
      
      // M键：静音
      if (event.code === 'KeyM' && event.ctrlKey) {
        event.preventDefault();
        this.toggleMute();
      }
      
      // D键：开关弹幕
      if (event.code === 'KeyD' && event.ctrlKey) {
        event.preventDefault();
        this.toggleDanmaku();
      }
      
      // F键：全屏
      if (event.code === 'KeyF' && event.ctrlKey) {
        event.preventDefault();
        this.toggleFullscreen();
      }
    });
  }
  
  /**
   * 注册Service Worker
   */
  async registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker 注册成功');
        
        // 监听更新
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              this.showUpdateNotification();
            }
          });
        });
        
      } catch (error) {
        console.error('Service Worker 注册失败:', error);
      }
    }
  }
  
  /**
   * 开始性能监控
   */
  startPerformanceMonitoring() {
    performanceMonitor.start();
    
    // 监听性能指标
    performanceMonitor.addListener((type, data) => {
      if (type === 'fps' && data < 30) {
        console.warn('FPS过低:', data);
        this.onLowFPS(data);
      }
      
      if (type === 'memory' && data > 200) {
        console.warn('内存使用过高:', data, 'MB');
        this.onHighMemoryUsage(data);
      }
    });
  }
  
  /**
   * 导航到指定页面
   */
  navigateTo(page) {
    if (this.router) {
      this.router.navigate(page);
      this.state.currentPage = page;
    }
  }
  
  /**
   * 设置主题
   */
  setTheme(theme) {
    this.state.preferences.theme = theme;
    storage.set('theme', theme);
    
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(theme);
    
    if (this.navbar) {
      this.navbar.setTheme(theme);
    }
  }
  
  /**
   * 设置语言
   */
  setLanguage(language) {
    this.state.preferences.language = language;
    storage.set('language', language);
    document.documentElement.lang = language;
  }
  
  /**
   * 设置音量
   */
  setVolume(volume) {
    this.state.music.volume = Math.max(0, Math.min(1, volume));
    storage.set('volume', this.state.music.volume);
    
    if (this.musicPlayer) {
      this.musicPlayer.setVolume(this.state.music.volume);
    }
  }
  
  /**
   * 播放/暂停音乐
   */
  toggleMusic() {
    if (this.musicPlayer) {
      this.musicPlayer.togglePlay();
    }
  }
  
  /**
   * 上一首
   */
  previousTrack() {
    if (this.musicPlayer) {
      this.musicPlayer.previousTrack();
    }
  }
  
  /**
   * 下一首
   */
  nextTrack() {
    if (this.musicPlayer) {
      this.musicPlayer.nextTrack();
    }
  }
  
  /**
   * 调节音量
   */
  adjustVolume(delta) {
    const newVolume = this.state.music.volume + delta;
    this.setVolume(newVolume);
  }
  
  /**
   * 静音/取消静音
   */
  toggleMute() {
    this.state.music.isMuted = !this.state.music.isMuted;
    
    if (this.musicPlayer) {
      this.musicPlayer.setMute(this.state.music.isMuted);
    }
  }
  
  /**
   * 开关弹幕
   */
  toggleDanmaku() {
    this.state.preferences.danmaku = !this.state.preferences.danmaku;
    storage.set('danmaku-enabled', this.state.preferences.danmaku);
    
    if (this.danmaku) {
      this.danmaku.toggle(this.state.preferences.danmaku);
    }
  }
  
  /**
   * 全屏切换
   */
  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }
  
  /**
   * 显示错误信息
   */
  showError(message) {
    uxEnhancer.showError(message);
  }
  
  /**
   * 显示成功信息
   */
  showSuccess(message) {
    uxEnhancer.showSuccess(message);
  }
  
  /**
   * 显示更新通知
   */
  showUpdateNotification() {
    uxEnhancer.showInfo('有新版本可用，请刷新页面');
  }
  
  /**
   * 用户登录事件
   */
  onUserLogin(user) {
    console.log('用户登录:', user);
    
    if (this.navbar) {
      this.navbar.updateUser(user);
    }
    
    // 显示欢迎消息
    this.showSuccess(`欢迎回来，${user.username}！`);
  }
  
  /**
   * 用户登出事件
   */
  onUserLogout() {
    console.log('用户登出');
    
    if (this.navbar) {
      this.navbar.updateUser(null);
    }
    
    // 离开房间
    if (this.state.room.currentRoom) {
      this.eventBus.emit('room-leave');
    }
    
    // 停止音乐
    if (this.musicPlayer && this.state.music.isPlaying) {
      this.musicPlayer.pause();
    }
  }
  
  /**
   * 音乐播放事件
   */
  onMusicPlay(track) {
    console.log('音乐播放:', track);
    
    // 更新页面标题
    if (track) {
      document.title = `${track.title} - ${track.artist} | MelodyMeet`;
    }
  }
  
  /**
   * 音乐暂停事件
   */
  onMusicPause() {
    console.log('音乐暂停');
    
    // 恢复页面标题
    document.title = 'MelodyMeet - 一起听音乐';
  }
  
  /**
   * 音乐切换事件
   */
  onTrackChange(track) {
    console.log('音乐切换:', track);
    
    // 发送弹幕通知
    if (this.danmaku && track) {
      this.danmaku.sendSystemMessage(`正在播放: ${track.title} - ${track.artist}`);
    }
  }
  
  /**
   * 加入房间事件
   */
  onRoomJoin(room) {
    console.log('加入房间:', room);
    
    // 显示房间信息
    this.showSuccess(`已加入房间: ${room.name}`);
    
    // 发送欢迎弹幕
    if (this.danmaku) {
      this.danmaku.sendSystemMessage(`欢迎来到 ${room.name}！`);
    }
  }
  
  /**
   * 离开房间事件
   */
  onRoomLeave() {
    console.log('离开房间');
    
    // 清空房间消息
    this.state.room.messages = [];
    this.state.room.participants = [];
    
    // 显示提示
    this.showInfo('已离开房间');
  }
  
  /**
   * 发送弹幕事件
   */
  onDanmakuSend(danmaku) {
    console.log('发送弹幕:', danmaku);
    
    // 添加到房间消息
    if (this.state.room.currentRoom) {
      this.state.room.messages.push({
        id: Date.now(),
        type: 'danmaku',
        content: danmaku.content,
        sender: this.state.user?.username || '匿名用户',
        timestamp: Date.now()
      });
    }
  }
  
  /**
   * 窗口大小变化事件
   */
  onWindowResize() {
    // 重新计算布局
    if (this.musicPlayer) {
      this.musicPlayer.handleResize();
    }
    
    if (this.danmaku) {
      this.danmaku.handleResize();
    }
  }
  
  /**
   * 网络状态变化事件
   */
  onNetworkChange(isOnline) {
    console.log('网络状态变化:', isOnline ? '在线' : '离线');
    
    if (isOnline) {
      this.showSuccess('网络已连接');
      // 同步离线数据
      pwaManager.syncOfflineData();
    } else {
      this.showWarning('网络已断开，进入离线模式');
    }
  }
  
  /**
   * 页面可见性变化事件
   */
  onVisibilityChange() {
    if (document.hidden) {
      // 页面隐藏时暂停非必要操作
      if (this.musicPlayer && !this.state.music.isPlaying) {
        // 可以暂停音频处理等
      }
    } else {
      // 页面显示时恢复操作
      console.log('页面可见');
    }
  }
  
  /**
   * 页面加载完成事件
   */
  onPageLoad() {
    console.log('页面加载完成');
    
    // 隐藏加载动画
    if (this.elements.loadingOverlay) {
      this.elements.loadingOverlay.style.display = 'none';
    }
    
    // 显示欢迎消息
    if (this.state.isInitialized) {
      this.showSuccess('欢迎来到 MelodyMeet！');
    }
  }
  
  /**
   * 页面卸载事件
   */
  onPageUnload() {
    console.log('页面卸载');
    
    // 保存用户偏好
    this.savePreferences();
    
    // 停止音乐
    if (this.musicPlayer) {
      this.musicPlayer.stop();
    }
  }
  
  /**
   * 错误处理事件
   */
  onError(error) {
    console.error('应用错误:', error);
    this.showError('发生错误，请稍后重试');
  }
  
  /**
   * 未处理的Promise拒绝事件
   */
  onUnhandledRejection(reason) {
    console.error('未处理的Promise拒绝:', reason);
    this.showError('发生未知错误');
  }
  
  /**
   * 应用就绪事件
   */
  onAppReady() {
    console.log('应用就绪');
    
    // 显示PWA安装提示
    if (!pwaManager.isInstalled) {
      pwaManager.showInstallPrompt();
    }
    
    // 请求通知权限
    if (this.state.preferences.notifications) {
      pushNotificationManager.requestPermission();
    }
  }
  
  /**
   * FPS过低事件
   */
  onLowFPS(fps) {
    console.warn('FPS过低:', fps);
    
    // 降低动画质量
    if (this.danmaku) {
      this.danmaku.reduceQuality();
    }
  }
  
  /**
   * 内存使用过高事件
   */
  onHighMemoryUsage(usage) {
    console.warn('内存使用过高:', usage, 'MB');
    
    // 执行内存清理
    memoryManager.performCleanup();
  }
  
  /**
   * 保存用户偏好
   */
  savePreferences() {
    storage.set('preferences', this.state.preferences);
  }
}

// 创建全局应用实例
window.MelodyMeet = new MelodyMeetApp();

// 导出应用实例
export default window.MelodyMeet;