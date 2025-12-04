// 性能优化和用户体验增强

import { debounce, throttle, storage } from '../utils/index.js';
import { performanceMonitor } from '../utils/responsive.js';

/**
 * 资源加载优化器
 */
export class ResourceOptimizer {
  constructor() {
    this.lazyLoadObserver = null;
    this.preloadQueue = [];
    this.loadedResources = new Set();
    this.init();
  }
  
  init() {
    this.setupLazyLoading();
    this.setupPreloading();
    this.setupResourceHints();
  }
  
  setupLazyLoading() {
    if ('IntersectionObserver' in window) {
      this.lazyLoadObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.loadElement(entry.target);
            this.lazyLoadObserver.unobserve(entry.target);
          }
        });
      }, {
        rootMargin: '50px 0px',
        threshold: 0.01
      });
    }
  }
  
  setupPreloading() {
    // 监听用户行为预测预加载
    document.addEventListener('mouseover', throttle((event) => {
      const link = event.target.closest('a[href]');
      if (link && link.href) {
        this.preloadResource(link.href);
      }
    }, 200));
    
    // 监听滚动预测预加载
    window.addEventListener('scroll', debounce(() => {
      this.preloadVisibleResources();
    }, 300));
  }
  
  setupResourceHints() {
    // 添加DNS预解析
    const dnsPrefetch = [
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com',
      'https://cdnjs.cloudflare.com'
    ];
    
    dnsPrefetch.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'dns-prefetch';
      link.href = url;
      document.head.appendChild(link);
    });
    
    // 添加预连接
    const preconnect = [
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com'
    ];
    
    preconnect.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = url;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });
  }
  
  observeElement(element) {
    if (this.lazyLoadObserver) {
      this.lazyLoadObserver.observe(element);
    } else {
      // 降级处理
      this.loadElement(element);
    }
  }
  
  loadElement(element) {
    const tagName = element.tagName.toLowerCase();
    
    switch (tagName) {
      case 'img':
        this.loadImage(element);
        break;
      case 'video':
        this.loadVideo(element);
        break;
      case 'audio':
        this.loadAudio(element);
        break;
      case 'iframe':
        this.loadIframe(element);
        break;
      default:
        this.loadResource(element);
    }
  }
  
  loadImage(img) {
    if (img.dataset.src) {
      img.src = img.dataset.src;
      img.onload = () => {
        img.classList.add('loaded');
        this.loadedResources.add(img.src);
      };
      img.onerror = () => {
        img.classList.add('error');
      };
    }
  }
  
  loadVideo(video) {
    if (video.dataset.src) {
      video.src = video.dataset.src;
      video.load();
      this.loadedResources.add(video.src);
    }
  }
  
  loadAudio(audio) {
    if (audio.dataset.src) {
      audio.src = audio.dataset.src;
      audio.load();
      this.loadedResources.add(audio.src);
    }
  }
  
  loadIframe(iframe) {
    if (iframe.dataset.src) {
      iframe.src = iframe.dataset.src;
      this.loadedResources.add(iframe.src);
    }
  }
  
  loadResource(element) {
    if (element.dataset.src) {
      element.src = element.dataset.src;
      this.loadedResources.add(element.src);
    }
  }
  
  preloadResource(url) {
    if (this.loadedResources.has(url) || this.preloadQueue.includes(url)) {
      return;
    }
    
    this.preloadQueue.push(url);
    
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    link.onload = () => {
      this.loadedResources.add(url);
      this.preloadQueue = this.preloadQueue.filter(u => u !== url);
    };
    link.onerror = () => {
      this.preloadQueue = this.preloadQueue.filter(u => u !== url);
    };
    
    document.head.appendChild(link);
  }
  
  preloadVisibleResources() {
    // 获取即将进入视口的元素
    const elements = document.querySelectorAll('[data-src]:not(.loaded)');
    
    elements.forEach(element => {
      const rect = element.getBoundingClientRect();
      const isNearViewport = rect.top <= window.innerHeight * 2; // 提前2屏加载
      
      if (isNearViewport) {
        this.preloadResource(element.dataset.src);
      }
    });
  }
  
  /**
   * 批量优化图片
   * @param {NodeList} images - 图片元素列表
   */
  optimizeImages(images) {
    images.forEach(img => {
      // 添加loading属性
      if (!img.hasAttribute('loading')) {
        img.loading = 'lazy';
      }
      
      // 添加decoding属性
      if (!img.hasAttribute('decoding')) {
        img.decoding = 'async';
      }
      
      // 使用响应式图片
      if (img.dataset.srcset && !img.hasAttribute('srcset')) {
        img.srcset = img.dataset.srcset;
      }
      
      // 观察元素
      this.observeElement(img);
    });
  }
  
  /**
   * 优化脚本加载
   * @param {Array} scripts - 脚本配置
   */
  optimizeScripts(scripts) {
    scripts.forEach(scriptConfig => {
      const script = document.createElement('script');
      
      // 设置基本属性
      Object.keys(scriptConfig).forEach(key => {
        script[key] = scriptConfig[key];
      });
      
      // 添加异步加载属性
      if (!script.hasAttribute('async') && !script.hasAttribute('defer')) {
        script.async = true;
      }
      
      document.head.appendChild(script);
    });
  }
  
  /**
   * 优化样式加载
   * @param {Array} styles - 样式配置
   */
  optimizeStyles(styles) {
    styles.forEach(styleConfig => {
      const link = document.createElement('link');
      
      // 设置基本属性
      Object.keys(styleConfig).forEach(key => {
        link[key] = styleConfig[key];
      });
      
      // 添加预加载
      if (link.rel === 'stylesheet' && !document.querySelector(`link[href="${link.href}"]`)) {
        const preloadLink = document.createElement('link');
        preloadLink.rel = 'preload';
        preloadLink.as = 'style';
        preloadLink.href = link.href;
        document.head.appendChild(preloadLink);
      }
      
      document.head.appendChild(link);
    });
  }
}

/**
 * 内存管理器
 */
export class MemoryManager {
  constructor() {
    this.observers = new Set();
    this.cleanupInterval = null;
    this.memoryThreshold = 100 * 1024 * 1024; // 100MB
    this.init();
  }
  
  init() {
    this.setupMemoryMonitoring();
    this.setupAutomaticCleanup();
  }
  
  setupMemoryMonitoring() {
    if ('memory' in performance) {
      setInterval(() => {
        const usedMemory = performance.memory.usedJSHeapSize;
        
        if (usedMemory > this.memoryThreshold) {
          this.handleMemoryPressure();
        }
        
        // 触发内存使用事件
        window.dispatchEvent(new CustomEvent('memoryusage', {
          detail: {
            used: usedMemory,
            total: performance.memory.totalJSHeapSize,
            limit: performance.memory.jsHeapSizeLimit
          }
        }));
      }, 5000);
    }
  }
  
  setupAutomaticCleanup() {
    this.cleanupInterval = setInterval(() => {
      this.performCleanup();
    }, 30000); // 每30秒清理一次
  }
  
  handleMemoryPressure() {
    console.warn('内存使用过高，执行清理');
    
    // 执行内存清理
    this.performCleanup();
    
    // 通知观察者
    this.observers.forEach(callback => {
      try {
        callback('memory-pressure');
      } catch (error) {
        console.error('内存压力观察者错误:', error);
      }
    });
  }
  
  performCleanup() {
    // 清理图片缓存
    this.cleanupImageCache();
    
    // 清理音频缓存
    this.cleanupAudioCache();
    
    // 清理DOM缓存
    this.cleanupDOMCache();
    
    // 强制垃圾回收（如果可用）
    if ('gc' in window) {
      window.gc();
    }
  }
  
  cleanupImageCache() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      if (!img.complete || img.naturalWidth === 0) {
        // 移除未加载的图片
        img.removeAttribute('src');
        img.removeAttribute('srcset');
      }
    });
  }
  
  cleanupAudioCache() {
    const audioElements = document.querySelectorAll('audio');
    audioElements.forEach(audio => {
      if (audio.paused && audio.readyState >= 2) {
        // 暂停的音频可以清理缓存
        audio.removeAttribute('src');
        audio.load();
      }
    });
  }
  
  cleanupDOMCache() {
    // 清理隐藏的DOM元素
    const hiddenElements = document.querySelectorAll('[data-temp]');
    hiddenElements.forEach(element => {
      if (!element.offsetParent) {
        element.remove();
      }
    });
  }
  
  addObserver(callback) {
    this.observers.add(callback);
  }
  
  removeObserver(callback) {
    this.observers.delete(callback);
  }
  
  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    
    this.observers.clear();
  }
}

/**
 * 渲染优化器
 */
export class RenderOptimizer {
  constructor() {
    this.frameCallbacks = new Set();
    this.rafId = null;
    this.isRunning = false;
  }
  
  /**
   * 批量DOM更新
   * @param {Function} updateFn - 更新函数
   */
  batchUpdate(updateFn) {
    this.scheduleFrame(() => {
      updateFn();
    });
  }
  
  /**
   * 防抖渲染
   * @param {Function} renderFn - 渲染函数
   * @param {number} delay - 延迟时间
   */
  debounceRender(renderFn, delay = 16) {
    return debounce(() => {
      this.scheduleFrame(renderFn);
    }, delay);
  }
  
  /**
   * 节流渲染
   * @param {Function} renderFn - 渲染函数
   * @param {number} interval - 间隔时间
   */
  throttleRender(renderFn, interval = 16) {
    return throttle(() => {
      this.scheduleFrame(renderFn);
    }, interval);
  }
  
  scheduleFrame(callback) {
    this.frameCallbacks.add(callback);
    this.startFrameLoop();
  }
  
  startFrameLoop() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.rafId = requestAnimationFrame(() => {
      this.executeFrameCallbacks();
    });
  }
  
  executeFrameCallbacks() {
    const callbacks = Array.from(this.frameCallbacks);
    this.frameCallbacks.clear();
    
    callbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('帧回调执行错误:', error);
      }
    });
    
    this.isRunning = false;
    
    if (this.frameCallbacks.size > 0) {
      this.startFrameLoop();
    }
  }
  
  /**
   * 虚拟滚动
   * @param {HTMLElement} container - 容器元素
   * @param {Array} items - 数据项
   * @param {Function} renderItem - 渲染函数
   * @param {number} itemHeight - 项目高度
   */
  virtualScroll(container, items, renderItem, itemHeight) {
    const totalHeight = items.length * itemHeight;
    const visibleCount = Math.ceil(container.clientHeight / itemHeight);
    
    // 创建占位符
    const placeholder = document.createElement('div');
    placeholder.style.height = `${totalHeight}px`;
    container.appendChild(placeholder);
    
    // 创建可视区域
    const viewport = document.createElement('div');
    viewport.className = 'virtual-scroll-viewport';
    viewport.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: ${container.clientHeight}px;
      overflow: hidden;
    `;
    container.appendChild(viewport);
    
    // 渲染函数
    const render = () => {
      const scrollTop = container.scrollTop;
      const startIndex = Math.floor(scrollTop / itemHeight);
      const endIndex = Math.min(startIndex + visibleCount + 2, items.length); // 多渲染2个作为缓冲
      
      // 更新视口位置
      viewport.style.transform = `translateY(${startIndex * itemHeight}px)`;
      
      // 清空并重新渲染
      viewport.innerHTML = '';
      for (let i = startIndex; i < endIndex; i++) {
        const item = renderItem(items[i], i);
        viewport.appendChild(item);
      }
    };
    
    // 监听滚动事件
    container.addEventListener('scroll', throttle(render, 16));
    
    // 初始渲染
    render();
    
    return {
      update: render,
      destroy: () => {
        container.removeEventListener('scroll', render);
        placeholder.remove();
        viewport.remove();
      }
    };
  }
  
  /**
   * 批量DOM操作
   * @param {Array} operations - DOM操作数组
   */
  batchDOMOperations(operations) {
    // 使用DocumentFragment进行批量操作
    const fragment = document.createDocumentFragment();
    
    operations.forEach(operation => {
      switch (operation.type) {
        case 'create':
          const element = document.createElement(operation.tagName);
          if (operation.attributes) {
            Object.keys(operation.attributes).forEach(key => {
              element.setAttribute(key, operation.attributes[key]);
            });
          }
          if (operation.textContent) {
            element.textContent = operation.textContent;
          }
          fragment.appendChild(element);
          break;
        case 'append':
          fragment.appendChild(operation.element);
          break;
        case 'remove':
          operation.element.remove();
          break;
      }
    });
    
    // 一次性插入到DOM
    if (fragment.children.length > 0) {
      document.body.appendChild(fragment);
    }
  }
  
  destroy() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    
    this.frameCallbacks.clear();
    this.isRunning = false;
  }
}

/**
 * 用户体验增强器
 */
export class UXEnhancer {
  constructor() {
    this.loadingIndicators = new Map();
    this.skeletons = new Set();
    this.transitions = new Map();
  }
  
  /**
   * 显示加载指示器
   * @param {HTMLElement} container - 容器元素
   * @param {object} options - 选项
   */
  showLoading(container, options = {}) {
    const {
      type = 'spinner',
      text = '加载中...',
      overlay = true
    } = options;
    
    const loadingId = generateId('loading');
    const loadingElement = document.createElement('div');
    loadingElement.className = `loading-indicator loading-${type}`;
    loadingElement.id = loadingId;
    
    if (overlay) {
      loadingElement.classList.add('loading-overlay');
    }
    
    let content = '';
    switch (type) {
      case 'spinner':
        content = `
          <div class="spinner"></div>
          <span class="loading-text">${text}</span>
        `;
        break;
      case 'dots':
        content = `
          <div class="loading-dots">
            <span></span><span></span><span></span>
          </div>
          <span class="loading-text">${text}</span>
        `;
        break;
      case 'pulse':
        content = `
          <div class="loading-pulse"></div>
          <span class="loading-text">${text}</span>
        `;
        break;
    }
    
    loadingElement.innerHTML = content;
    container.appendChild(loadingElement);
    
    this.loadingIndicators.set(loadingId, {
      element: loadingElement,
      container,
      startTime: performance.now()
    });
    
    return loadingId;
  }
  
  /**
   * 隐藏加载指示器
   * @param {string} loadingId - 加载指示器ID
   */
  hideLoading(loadingId) {
    const loadingData = this.loadingIndicators.get(loadingId);
    if (loadingData) {
      const { element, container } = loadingData;
      const duration = performance.now() - loadingData.startTime;
      
      // 最小显示时间500ms
      const minDuration = 500;
      const delay = Math.max(0, minDuration - duration);
      
      setTimeout(() => {
        element.classList.add('fade-out');
        setTimeout(() => {
          element.remove();
          this.loadingIndicators.delete(loadingId);
        }, 300);
      }, delay);
    }
  }
  
  /**
   * 显示骨架屏
   * @param {HTMLElement} container - 容器元素
   * @param {object} options - 选项
   */
  showSkeleton(container, options = {}) {
    const {
      count = 3,
      template = 'card'
    } = options;
    
    const skeletonId = generateId('skeleton');
    const skeletonContainer = document.createElement('div');
    skeletonContainer.className = 'skeleton-container';
    skeletonContainer.id = skeletonId;
    
    let templateHTML = '';
    switch (template) {
      case 'card':
        templateHTML = `
          <div class="skeleton-card">
            <div class="skeleton-image"></div>
            <div class="skeleton-content">
              <div class="skeleton-title"></div>
              <div class="skeleton-text"></div>
              <div class="skeleton-text short"></div>
            </div>
          </div>
        `;
        break;
      case 'list':
        templateHTML = `
          <div class="skeleton-list-item">
            <div class="skeleton-avatar"></div>
            <div class="skeleton-content">
              <div class="skeleton-title"></div>
              <div class="skeleton-text"></div>
            </div>
          </div>
        `;
        break;
    }
    
    for (let i = 0; i < count; i++) {
      skeletonContainer.innerHTML += templateHTML;
    }
    
    container.appendChild(skeletonContainer);
    this.skeletons.add(skeletonId);
    
    return skeletonId;
  }
  
  /**
   * 隐藏骨架屏
   * @param {string} skeletonId - 骨架屏ID
   */
  hideSkeleton(skeletonId) {
    const skeletonElement = document.getElementById(skeletonId);
    if (skeletonElement) {
      skeletonElement.classList.add('fade-out');
      setTimeout(() => {
        skeletonElement.remove();
        this.skeletons.delete(skeletonId);
      }, 300);
    }
  }
  
  /**
   * 显示成功消息
   * @param {string} message - 消息内容
   * @param {object} options - 选项
   */
  showSuccess(message, options = {}) {
    const {
      duration = 3000,
      position = 'top-right'
    } = options;
    
    this.showNotification(message, 'success', position, duration);
  }
  
  /**
   * 显示错误消息
   * @param {string} message - 消息内容
   * @param {object} options - 选项
   */
  showError(message, options = {}) {
    const {
      duration = 5000,
      position = 'top-right'
    } = options;
    
    this.showNotification(message, 'error', position, duration);
  }
  
  /**
   * 显示警告消息
   * @param {string} message - 消息内容
   * @param {object} options - 选项
   */
  showWarning(message, options = {}) {
    const {
      duration = 4000,
      position = 'top-right'
    } = options;
    
    this.showNotification(message, 'warning', position, duration);
  }
  
  /**
   * 显示信息消息
   * @param {string} message - 消息内容
   * @param {object} options - 选项
   */
  showInfo(message, options = {}) {
    const {
      duration = 3000,
      position = 'top-right'
    } = options;
    
    this.showNotification(message, 'info', position, duration);
  }
  
  showNotification(message, type, position, duration) {
    const notificationId = generateId('notification');
    const notification = document.createElement('div');
    notification.className = `notification notification-${type} notification-${position}`;
    notification.id = notificationId;
    
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };
    
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">${icons[type]}</span>
        <span class="notification-message">${message}</span>
        <button class="notification-close">&times;</button>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // 绑定关闭事件
    notification.querySelector('.notification-close').addEventListener('click', () => {
      this.hideNotification(notificationId);
    });
    
    // 自动隐藏
    setTimeout(() => {
      this.hideNotification(notificationId);
    }, duration);
    
    // 显示动画
    setTimeout(() => {
      notification.classList.add('show');
    }, 100);
    
    return notificationId;
  }
  
  hideNotification(notificationId) {
    const notification = document.getElementById(notificationId);
    if (notification) {
      notification.classList.remove('show');
      setTimeout(() => {
        notification.remove();
      }, 300);
    }
  }
  
  /**
   * 显示确认对话框
   * @param {string} message - 消息内容
   * @param {object} options - 选项
   */
  async showConfirm(message, options = {}) {
    const {
      title = '确认',
      confirmText = '确认',
      cancelText = '取消'
    } = options;
    
    return new Promise(resolve => {
      const modalId = generateId('confirm');
      const modal = document.createElement('div');
      modal.className = 'confirm-modal';
      modal.id = modalId;
      modal.innerHTML = `
        <div class="confirm-modal-content">
          <div class="confirm-modal-header">
            <h3>${title}</h3>
          </div>
          <div class="confirm-modal-body">
            <p>${message}</p>
          </div>
          <div class="confirm-modal-footer">
            <button class="btn btn-secondary" id="confirm-cancel">${cancelText}</button>
            <button class="btn btn-primary" id="confirm-ok">${confirmText}</button>
          </div>
        </div>
      `;
      
      document.body.appendChild(modal);
      
      document.getElementById('confirm-ok').addEventListener('click', () => {
        this.hideModal(modalId);
        resolve(true);
      });
      
      document.getElementById('confirm-cancel').addEventListener('click', () => {
        this.hideModal(modalId);
        resolve(false);
      });
      
      // 显示动画
      setTimeout(() => {
        modal.classList.add('show');
      }, 100);
    });
  }
  
  hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('show');
      setTimeout(() => {
        modal.remove();
      }, 300);
    }
  }
  
  /**
   * 显示工具提示
   * @param {HTMLElement} element - 目标元素
   * @param {string} text - 提示文本
   * @param {object} options - 选项
   */
  showTooltip(element, text, options = {}) {
    const {
      position = 'top',
      delay = 500
    } = options;
    
    const tooltipId = generateId('tooltip');
    const tooltip = document.createElement('div');
    tooltip.className = `tooltip tooltip-${position}`;
    tooltip.id = tooltipId;
    tooltip.textContent = text;
    
    document.body.appendChild(tooltip);
    
    // 计算位置
    const rect = element.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    
    let left = 0;
    let top = 0;
    
    switch (position) {
      case 'top':
        left = rect.left + (rect.width - tooltipRect.width) / 2;
        top = rect.top - tooltipRect.height - 8;
        break;
      case 'bottom':
        left = rect.left + (rect.width - tooltipRect.width) / 2;
        top = rect.bottom + 8;
        break;
      case 'left':
        left = rect.left - tooltipRect.width - 8;
        top = rect.top + (rect.height - tooltipRect.height) / 2;
        break;
      case 'right':
        left = rect.right + 8;
        top = rect.top + (rect.height - tooltipRect.height) / 2;
        break;
    }
    
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
    
    // 显示动画
    setTimeout(() => {
      tooltip.classList.add('show');
    }, delay);
    
    return tooltipId;
  }
  
  hideTooltip(tooltipId) {
    const tooltip = document.getElementById(tooltipId);
    if (tooltip) {
      tooltip.classList.remove('show');
      setTimeout(() => {
        tooltip.remove();
      }, 300);
    }
  }
}

// 创建全局实例
export const resourceOptimizer = new ResourceOptimizer();
export const memoryManager = new MemoryManager();
export const renderOptimizer = new RenderOptimizer();
export const uxEnhancer = new UXEnhancer();

// 监听性能监控
performanceMonitor.addListener((type, data) => {
  if (type === 'memory' && data > 100) { // 超过100MB
    memoryManager.handleMemoryPressure();
  }
});

// 导出默认
export default {
  ResourceOptimizer,
  MemoryManager,
  RenderOptimizer,
  UXEnhancer,
  resourceOptimizer,
  memoryManager,
  renderOptimizer,
  uxEnhancer
};