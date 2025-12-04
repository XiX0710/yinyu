// 工具函数集合

/**
 * 防抖函数
 * @param {Function} func - 要执行的函数
 * @param {number} wait - 等待时间（毫秒）
 * @param {boolean} immediate - 是否立即执行
 * @returns {Function} - 防抖后的函数
 */
export function debounce(func, wait, immediate = false) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      timeout = null;
      if (!immediate) func.apply(this, args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(this, args);
  };
}

/**
 * 节流函数
 * @param {Function} func - 要执行的函数
 * @param {number} limit - 时间限制（毫秒）
 * @returns {Function} - 节流后的函数
 */
export function throttle(func, limit) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * 格式化时间
 * @param {number} seconds - 秒数
 * @returns {string} - 格式化后的时间字符串（MM:SS）
 */
export function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

/**
 * 生成唯一ID
 * @param {string} prefix - ID前缀
 * @returns {string} - 唯一ID
 */
export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 生成随机字符串
 * @param {number} length - 字符串长度
 * @returns {string} - 随机字符串
 */
export function generateRandomString(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * 生成随机颜色
 * @returns {string} - 随机颜色（十六进制）
 */
export function generateRandomColor() {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

/**
 * 生成用户名
 * @returns {string} - 随机用户名
 */
export function generateUsername() {
  const adjectives = ['快乐', '开心', '聪明', '勇敢', '温柔', '可爱', '活泼', '优雅', '帅气', '美丽'];
  const nouns = ['小熊', '小猫', '小狗', '小兔', '小鸟', '小鱼', '小鹿', '小马', '小象', '小虎'];
  const numbers = Math.floor(Math.random() * 1000);
  
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  
  return `${adjective}${noun}${numbers}`;
}

/**
 * 生成房间ID
 * @returns {string} - 房间ID
 */
export function generateRoomId() {
  return 'room-' + generateRandomString(6).toLowerCase();
}

/**
 * 生成房间名称
 * @returns {string} - 随机房间名称
 */
export function generateRoomName() {
  const prefixes = ['音乐', '旋律', '节拍', '和声', '节奏', '音符', '和弦', '音阶'];
  const suffixes = ['天堂', '世界', '空间', '角落', '岛屿', '花园', '城堡', '星球'];
  
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
  
  return `${prefix}${suffix}`;
}

/**
 * 检测设备类型
 * @returns {string} - 设备类型（desktop, tablet, mobile）
 */
export function detectDevice() {
  const userAgent = navigator.userAgent.toLowerCase();
  const isTablet = /ipad|android(?!.*mobile)|tablet/.test(userAgent);
  const isMobile = /iphone|ipod|android|blackberry|windows phone/.test(userAgent);
  
  if (isTablet) return 'tablet';
  if (isMobile) return 'mobile';
  return 'desktop';
}

/**
 * 检测浏览器类型
 * @returns {string} - 浏览器类型
 */
export function detectBrowser() {
  const userAgent = navigator.userAgent.toLowerCase();
  
  if (userAgent.includes('chrome') && !userAgent.includes('edg')) return 'chrome';
  if (userAgent.includes('firefox')) return 'firefox';
  if (userAgent.includes('safari') && !userAgent.includes('chrome')) return 'safari';
  if (userAgent.includes('edg')) return 'edge';
  if (userAgent.includes('opera')) return 'opera';
  
  return 'unknown';
}

/**
 * 检测操作系统
 * @returns {string} - 操作系统类型
 */
export function detectOS() {
  const userAgent = navigator.userAgent.toLowerCase();
  
  if (userAgent.includes('win')) return 'windows';
  if (userAgent.includes('mac')) return 'macos';
  if (userAgent.includes('linux')) return 'linux';
  if (userAgent.includes('android')) return 'android';
  if (userAgent.includes('ios') || userAgent.includes('iphone') || userAgent.includes('ipad')) return 'ios';
  
  return 'unknown';
}

/**
 * 检测网络状态
 * @returns {boolean} - 是否在线
 */
export function isOnline() {
  return navigator.onLine;
}

/**
 * 获取网络类型
 * @returns {string} - 网络类型
 */
export function getNetworkType() {
  if (!isOnline()) return 'offline';
  
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (connection) {
    return connection.effectiveType || 'unknown';
  }
  
  return 'unknown';
}

/**
 * 本地存储操作
 */
export const storage = {
  /**
   * 设置本地存储
   * @param {string} key - 键
   * @param {any} value - 值
   */
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn('本地存储设置失败:', error);
    }
  },
  
  /**
   * 获取本地存储
   * @param {string} key - 键
   * @param {any} defaultValue - 默认值
   * @returns {any} - 存储的值
   */
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.warn('本地存储获取失败:', error);
      return defaultValue;
    }
  },
  
  /**
   * 删除本地存储
   * @param {string} key - 键
   */
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.warn('本地存储删除失败:', error);
    }
  },
  
  /**
   * 清空本地存储
   */
  clear() {
    try {
      localStorage.clear();
    } catch (error) {
      console.warn('本地存储清空失败:', error);
    }
  }
};

/**
 * 事件总线
 */
export class EventBus {
  constructor() {
    this.events = {};
  }
  
  /**
   * 监听事件
   * @param {string} event - 事件名
   * @param {Function} callback - 回调函数
   */
  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }
  
  /**
   * 取消监听事件
   * @param {string} event - 事件名
   * @param {Function} callback - 回调函数
   */
  off(event, callback) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
  }
  
  /**
   * 触发事件
   * @param {string} event - 事件名
   * @param {...any} args - 参数
   */
  emit(event, ...args) {
    if (this.events[event]) {
      this.events[event].forEach(callback => {
        try {
          callback(...args);
        } catch (error) {
          console.error(`事件 ${event} 回调错误:`, error);
        }
      });
    }
  }
  
  /**
   * 只监听一次事件
   * @param {string} event - 事件名
   * @param {Function} callback - 回调函数
   */
  once(event, callback) {
    const onceCallback = (...args) => {
      callback(...args);
      this.off(event, onceCallback);
    };
    this.on(event, onceCallback);
  }
}

/**
 * 音频工具函数
 */
export const audioUtils = {
  /**
   * 创建音频上下文
   * @returns {AudioContext} - 音频上下文
   */
  createAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    return new AudioContext();
  },
  
  /**
   * 加载音频文件
   * @param {string} url - 音频文件URL
   * @returns {Promise<AudioBuffer>} - 音频缓冲区
   */
  async loadAudio(url) {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioContext = this.createAudioContext();
      return await audioContext.decodeAudioData(arrayBuffer);
    } catch (error) {
      console.error('加载音频失败:', error);
      throw error;
    }
  },
  
  /**
   * 创建音频可视化
   * @param {HTMLAudioElement} audioElement - 音频元素
   * @param {HTMLCanvasElement} canvas - 画布元素
   */
  createVisualizer(audioElement, canvas) {
    const audioContext = this.createAudioContext();
    const source = audioContext.createMediaElementSource(audioElement);
    const analyser = audioContext.createAnalyser();
    const canvasContext = canvas.getContext('2d');
    
    analyser.fftSize = 256;
    source.connect(analyser);
    analyser.connect(audioContext.destination);
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    function draw() {
      requestAnimationFrame(draw);
      
      analyser.getByteFrequencyData(dataArray);
      
      canvasContext.fillStyle = 'rgb(0, 0, 0)';
      canvasContext.fillRect(0, 0, canvas.width, canvas.height);
      
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;
      
      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2;
        
        canvasContext.fillStyle = `rgb(${barHeight + 100}, 50, 50)`;
        canvasContext.fillRect(x, canvas.height - barHeight / 2, barWidth, barHeight);
        
        x += barWidth + 1;
      }
    }
    
    draw();
  }
};

/**
 * 动画工具函数
 */
export const animationUtils = {
  /**
   * 淡入效果
   * @param {HTMLElement} element - 元素
   * @param {number} duration - 持续时间（毫秒）
   * @returns {Promise} - Promise
   */
  fadeIn(element, duration = 300) {
    return new Promise(resolve => {
      element.style.opacity = '0';
      element.style.display = 'block';
      
      const start = performance.now();
      
      function animate(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        
        element.style.opacity = progress;
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      }
      
      requestAnimationFrame(animate);
    });
  },
  
  /**
   * 淡出效果
   * @param {HTMLElement} element - 元素
   * @param {number} duration - 持续时间（毫秒）
   * @returns {Promise} - Promise
   */
  fadeOut(element, duration = 300) {
    return new Promise(resolve => {
      element.style.opacity = '1';
      
      const start = performance.now();
      
      function animate(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        
        element.style.opacity = 1 - progress;
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          element.style.display = 'none';
          resolve();
        }
      }
      
      requestAnimationFrame(animate);
    });
  },
  
  /**
   * 滑动效果
   * @param {HTMLElement} element - 元素
   * @param {object} options - 选项
   * @returns {Promise} - Promise
   */
  slide(element, options = {}) {
    const {
      from = { x: 0, y: 0 },
      to = { x: 0, y: 0 },
      duration = 300,
      easing = 'ease-out'
    } = options;
    
    return new Promise(resolve => {
      const start = performance.now();
      
      function animate(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        
        const x = from.x + (to.x - from.x) * progress;
        const y = from.y + (to.y - from.y) * progress;
        
        element.style.transform = `translate(${x}px, ${y}px)`;
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      }
      
      requestAnimationFrame(animate);
    });
  }
};

/**
 * 验证工具函数
 */
export const validationUtils = {
  /**
   * 验证邮箱
   * @param {string} email - 邮箱地址
   * @returns {boolean} - 是否有效
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
  
  /**
   * 验证用户名
   * @param {string} username - 用户名
   * @returns {boolean} - 是否有效
   */
  isValidUsername(username) {
    const usernameRegex = /^[a-zA-Z0-9_\u4e00-\u9fa5]{3,20}$/;
    return usernameRegex.test(username);
  },
  
  /**
   * 验证密码
   * @param {string} password - 密码
   * @returns {boolean} - 是否有效
   */
  isValidPassword(password) {
    return password.length >= 6;
  },
  
  /**
   * 验证房间名称
   * @param {string} roomName - 房间名称
   * @returns {boolean} - 是否有效
   */
  isValidRoomName(roomName) {
    return roomName.length >= 2 && roomName.length <= 50;
  },
  
  /**
   * 验证弹幕内容
   * @param {string} content - 弹幕内容
   * @returns {boolean} - 是否有效
   */
  isValidDanmaku(content) {
    return content.length > 0 && content.length <= 100;
  }
};

/**
 * 导出所有工具函数
 */
export default {
  debounce,
  throttle,
  formatTime,
  generateId,
  generateRandomString,
  generateRandomColor,
  generateUsername,
  generateRoomId,
  generateRoomName,
  detectDevice,
  detectBrowser,
  detectOS,
  isOnline,
  getNetworkType,
  storage,
  EventBus,
  audioUtils,
  animationUtils,
  validationUtils
};