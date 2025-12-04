// 响应式设计和UI优化

import { debounce, throttle } from './utils/index.js';

/**
 * 响应式管理器
 */
export class ResponsiveManager {
  constructor() {
    this.breakpoints = {
      mobile: 640,
      tablet: 768,
      desktop: 1024,
      large: 1280
    };
    
    this.currentBreakpoint = this.getCurrentBreakpoint();
    this.isMobile = this.currentBreakpoint === 'mobile';
    this.isTablet = this.currentBreakpoint === 'tablet';
    this.isDesktop = this.currentBreakpoint === 'desktop';
    this.isLarge = this.currentBreakpoint === 'large';
    
    this.listeners = new Set();
    this.init();
  }
  
  init() {
    // 监听窗口大小变化
    window.addEventListener('resize', debounce(() => {
      this.handleResize();
    }, 100));
    
    // 监听方向变化
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this.handleResize(), 100);
    });
    
    // 监听触摸事件
    if ('ontouchstart' in window) {
      document.body.classList.add('touch-device');
    }
    
    // 监听鼠标事件
    document.addEventListener('mousemove', throttle(() => {
      document.body.classList.add('mouse-device');
      document.body.classList.remove('touch-device');
    }, 100));
  }
  
  getCurrentBreakpoint() {
    const width = window.innerWidth;
    
    if (width < this.breakpoints.tablet) return 'mobile';
    if (width < this.breakpoints.desktop) return 'tablet';
    if (width < this.breakpoints.large) return 'desktop';
    return 'large';
  }
  
  handleResize() {
    const newBreakpoint = this.getCurrentBreakpoint();
    
    if (newBreakpoint !== this.currentBreakpoint) {
      this.currentBreakpoint = newBreakpoint;
      this.isMobile = this.currentBreakpoint === 'mobile';
      this.isTablet = this.currentBreakpoint === 'tablet';
      this.isDesktop = this.currentBreakpoint === 'desktop';
      this.isLarge = this.currentBreakpoint === 'large';
      
      this.updateBodyClasses();
      this.notifyListeners();
    }
  }
  
  updateBodyClasses() {
    document.body.classList.remove('mobile', 'tablet', 'desktop', 'large');
    document.body.classList.add(this.currentBreakpoint);
    
    // 更新设备类型类
    document.body.classList.remove('mobile-device', 'tablet-device', 'desktop-device');
    if (this.isMobile) {
      document.body.classList.add('mobile-device');
    } else if (this.isTablet) {
      document.body.classList.add('tablet-device');
    } else {
      document.body.classList.add('desktop-device');
    }
  }
  
  addListener(callback) {
    this.listeners.add(callback);
  }
  
  removeListener(callback) {
    this.listeners.delete(callback);
  }
  
  notifyListeners() {
    this.listeners.forEach(callback => {
      try {
        callback({
          breakpoint: this.currentBreakpoint,
          isMobile: this.isMobile,
          isTablet: this.isTablet,
          isDesktop: this.isDesktop,
          isLarge: this.isLarge
        });
      } catch (error) {
        console.error('响应式监听器错误:', error);
      }
    });
  }
  
  getBreakpoint() {
    return this.currentBreakpoint;
  }
  
  isBreakpoint(breakpoint) {
    return this.currentBreakpoint === breakpoint;
  }
}

/**
 * UI优化管理器
 */
export class UIOptimizer {
  constructor() {
    this.animationsEnabled = true;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.highContrast = window.matchMedia('(prefers-contrast: high)').matches;
    this.colorScheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    
    this.init();
  }
  
  init() {
    // 监听系统偏好设置
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      this.reducedMotion = e.matches;
      this.updateAnimationSettings();
    });
    
    window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
      this.highContrast = e.matches;
      this.updateContrastSettings();
    });
    
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      this.colorScheme = e.matches ? 'dark' : 'light';
      this.updateColorScheme();
    });
    
    // 监听页面可见性变化
    document.addEventListener('visibilitychange', () => {
      this.handleVisibilityChange();
    });
    
    // 监听网络状态变化
    window.addEventListener('online', () => {
      this.handleNetworkChange(true);
    });
    
    window.addEventListener('offline', () => {
      this.handleNetworkChange(false);
    });
    
    // 初始化设置
    this.updateAnimationSettings();
    this.updateContrastSettings();
    this.updateColorScheme();
  }
  
  updateAnimationSettings() {
    if (this.reducedMotion) {
      document.body.classList.add('reduced-motion');
      this.animationsEnabled = false;
    } else {
      document.body.classList.remove('reduced-motion');
      this.animationsEnabled = true;
    }
  }
  
  updateContrastSettings() {
    if (this.highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }
  
  updateColorScheme() {
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(this.colorScheme);
    
    // 触发颜色方案变化事件
    window.dispatchEvent(new CustomEvent('colorschemechange', {
      detail: { colorScheme: this.colorScheme }
    }));
  }
  
  handleVisibilityChange() {
    if (document.hidden) {
      // 页面不可见时暂停动画和音频
      this.pauseAnimations();
      this.pauseAudio();
    } else {
      // 页面可见时恢复
      this.resumeAnimations();
      this.resumeAudio();
    }
  }
  
  handleNetworkChange(isOnline) {
    if (isOnline) {
      document.body.classList.remove('offline');
      this.enableNetworkFeatures();
    } else {
      document.body.classList.add('offline');
      this.disableNetworkFeatures();
    }
  }
  
  pauseAnimations() {
    document.body.classList.add('animations-paused');
  }
  
  resumeAnimations() {
    document.body.classList.remove('animations-paused');
  }
  
  pauseAudio() {
    // 暂停所有音频元素
    const audioElements = document.querySelectorAll('audio');
    audioElements.forEach(audio => {
      if (!audio.paused) {
        audio.dataset.wasPlaying = 'true';
        audio.pause();
      }
    });
  }
  
  resumeAudio() {
    // 恢复之前播放的音频
    const audioElements = document.querySelectorAll('audio');
    audioElements.forEach(audio => {
      if (audio.dataset.wasPlaying === 'true') {
        audio.play().catch(() => {});
        delete audio.dataset.wasPlaying;
      }
    });
  }
  
  enableNetworkFeatures() {
    // 启用网络相关功能
    document.body.classList.remove('offline-mode');
  }
  
  disableNetworkFeatures() {
    // 禁用网络相关功能
    document.body.classList.add('offline-mode');
  }
  
  /**
   * 平滑滚动到元素
   * @param {HTMLElement} element - 目标元素
   * @param {object} options - 选项
   */
  smoothScrollTo(element, options = {}) {
    const {
      behavior = 'smooth',
      block = 'center',
      inline = 'nearest'
    } = options;
    
    if (this.reducedMotion) {
      element.scrollIntoView({ behavior: 'auto', block, inline });
    } else {
      element.scrollIntoView({ behavior, block, inline });
    }
  }
  
  /**
   * 添加加载动画
   * @param {HTMLElement} element - 元素
   * @param {string} type - 动画类型
   */
  addLoadingAnimation(element, type = 'spinner') {
    if (!this.animationsEnabled) return;
    
    element.classList.add('loading', `loading-${type}`);
    
    // 添加加载指示器
    const loader = document.createElement('div');
    loader.className = 'loader';
    element.appendChild(loader);
  }
  
  /**
   * 移除加载动画
   * @param {HTMLElement} element - 元素
   */
  removeLoadingAnimation(element) {
    element.classList.remove('loading', 'loading-spinner', 'loading-pulse', 'loading-dots');
    
    // 移除加载指示器
    const loader = element.querySelector('.loader');
    if (loader) {
      loader.remove();
    }
  }
  
  /**
   * 添加成功动画
   * @param {HTMLElement} element - 元素
   */
  addSuccessAnimation(element) {
    if (!this.animationsEnabled) return;
    
    element.classList.add('success-animation');
    setTimeout(() => {
      element.classList.remove('success-animation');
    }, 1000);
  }
  
  /**
   * 添加错误动画
   * @param {HTMLElement} element - 元素
   */
  addErrorAnimation(element) {
    if (!this.animationsEnabled) return;
    
    element.classList.add('error-animation');
    setTimeout(() => {
      element.classList.remove('error-animation');
    }, 1000);
  }
}

/**
 * 触摸手势管理器
 */
export class TouchGestureManager {
  constructor(element) {
    this.element = element;
    this.startX = 0;
    this.startY = 0;
    this.startTime = 0;
    this.gestures = new Map();
    
    this.init();
  }
  
  init() {
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: true });
    this.element.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: true });
    this.element.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: true });
  }
  
  handleTouchStart(event) {
    const touch = event.touches[0];
    this.startX = touch.clientX;
    this.startY = touch.clientY;
    this.startTime = Date.now();
    
    this.gestures.clear();
  }
  
  handleTouchMove(event) {
    const touch = event.touches[0];
    const deltaX = touch.clientX - this.startX;
    const deltaY = touch.clientY - this.startY;
    const deltaTime = Date.now() - this.startTime;
    
    // 检测滑动手势
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (Math.abs(deltaX) > 50) {
        this.gestures.set('swipe', {
          direction: deltaX > 0 ? 'right' : 'left',
          distance: Math.abs(deltaX),
          duration: deltaTime
        });
      }
    } else {
      if (Math.abs(deltaY) > 50) {
        this.gestures.set('swipe', {
          direction: deltaY > 0 ? 'down' : 'up',
          distance: Math.abs(deltaY),
          duration: deltaTime
        });
      }
    }
  }
  
  handleTouchEnd(event) {
    const deltaTime = Date.now() - this.startTime;
    
    // 检测点击手势
    if (deltaTime < 300 && this.gestures.size === 0) {
      this.gestures.set('tap', {
        duration: deltaTime
      });
    }
    
    // 触发手势事件
    this.gestures.forEach((data, gesture) => {
      this.element.dispatchEvent(new CustomEvent(gesture, {
        detail: data,
        bubbles: true
      }));
    });
  }
  
  on(gesture, callback) {
    this.element.addEventListener(gesture, callback);
  }
  
  off(gesture, callback) {
    this.element.removeEventListener(gesture, callback);
  }
}

/**
 * 性能监控器
 */
export class PerformanceMonitor {
  constructor() {
    this.metrics = {
      fps: 0,
      memory: 0,
      timing: {}
    };
    
    this.listeners = new Set();
    this.isMonitoring = false;
    this.frameCount = 0;
    this.lastFrameTime = performance.now();
  }
  
  start() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.monitorFPS();
    this.monitorMemory();
    this.monitorTiming();
  }
  
  stop() {
    this.isMonitoring = false;
  }
  
  monitorFPS() {
    if (!this.isMonitoring) return;
    
    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastFrameTime;
    
    this.frameCount++;
    
    if (deltaTime >= 1000) {
      this.metrics.fps = Math.round((this.frameCount * 1000) / deltaTime);
      this.frameCount = 0;
      this.lastFrameTime = currentTime;
      
      this.notifyListeners('fps', this.metrics.fps);
    }
    
    requestAnimationFrame(() => this.monitorFPS());
  }
  
  monitorMemory() {
    if (!this.isMonitoring) return;
    
    if (performance.memory) {
      this.metrics.memory = Math.round(performance.memory.usedJSHeapSize / 1048576); // MB
      this.notifyListeners('memory', this.metrics.memory);
    }
    
    setTimeout(() => this.monitorMemory(), 1000);
  }
  
  monitorTiming() {
    if (!this.isMonitoring) return;
    
    const timing = performance.timing;
    this.metrics.timing = {
      navigationStart: timing.navigationStart,
      loadEventEnd: timing.loadEventEnd,
      domContentLoadedEventEnd: timing.domContentLoadedEventEnd,
      loadTime: timing.loadEventEnd - timing.navigationStart,
      domReadyTime: timing.domContentLoadedEventEnd - timing.navigationStart
    };
    
    this.notifyListeners('timing', this.metrics.timing);
  }
  
  addListener(callback) {
    this.listeners.add(callback);
  }
  
  removeListener(callback) {
    this.listeners.delete(callback);
  }
  
  notifyListeners(type, data) {
    this.listeners.forEach(callback => {
      try {
        callback(type, data);
      } catch (error) {
        console.error('性能监控器监听器错误:', error);
      }
    });
  }
  
  getMetrics() {
    return { ...this.metrics };
  }
}

// 创建全局实例
export const responsiveManager = new ResponsiveManager();
export const uiOptimizer = new UIOptimizer();
export const performanceMonitor = new PerformanceMonitor();

// 导出默认
export default {
  ResponsiveManager,
  UIOptimizer,
  TouchGestureManager,
  PerformanceMonitor,
  responsiveManager,
  uiOptimizer,
  performanceMonitor
};