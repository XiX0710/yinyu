// 界面优化工具类
export class UIOptimizer {
    constructor() {
        this.animations = new Map();
        this.observers = new Map();
        this.optimizations = new Map();
    }

    /**
     * 初始化界面优化
     */
    init() {
        this.setupSmoothScrolling();
        this.setupLazyLoading();
        this.setupAnimationOptimization();
        this.setupTouchOptimization();
        this.setupAccessibility();
        this.setupPerformanceMonitoring();
        
        console.log('🎨 UI优化器已初始化');
    }

    /**
     * 设置平滑滚动
     */
    setupSmoothScrolling() {
        // 为所有内部链接添加平滑滚动
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (link) {
                e.preventDefault();
                const targetId = link.getAttribute('href').slice(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });

        // CSS平滑滚动
        document.documentElement.style.scrollBehavior = 'smooth';
    }

    /**
     * 设置懒加载
     */
    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const lazyObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const element = entry.target;
                        
                        // 图片懒加载
                        if (element.tagName === 'IMG' && element.dataset.src) {
                            element.src = element.dataset.src;
                            element.classList.add('loaded');
                            lazyObserver.unobserve(element);
                        }
                        
                        // 组件懒加载
                        if (element.dataset.lazyComponent) {
                            this.loadLazyComponent(element);
                            lazyObserver.unobserve(element);
                        }
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });

            // 观察所有需要懒加载的元素
            document.querySelectorAll('[data-src], [data-lazy-component]').forEach(element => {
                lazyObserver.observe(element);
            });

            this.observers.set('lazy', lazyObserver);
        }
    }

    /**
     * 加载懒加载组件
     */
    async loadLazyComponent(element) {
        const componentType = element.dataset.lazyComponent;
        
        try {
            // 添加加载状态
            element.classList.add('loading');
            
            // 模拟组件加载延迟
            await new Promise(resolve => setTimeout(resolve, 300));
            
            // 根据组件类型加载内容
            switch (componentType) {
                case 'chat':
                    element.innerHTML = this.getChatComponentHTML();
                    break;
                case 'playlist':
                    element.innerHTML = this.getPlaylistComponentHTML();
                    break;
                case 'members':
                    element.innerHTML = this.getMembersComponentHTML();
                    break;
                default:
                    element.innerHTML = '<div class="lazy-component-loaded">组件已加载</div>';
            }
            
            element.classList.remove('loading');
            element.classList.add('loaded');
            
        } catch (error) {
            console.error('懒加载组件失败:', error);
            element.innerHTML = '<div class="lazy-component-error">加载失败</div>';
            element.classList.remove('loading');
        }
    }

    /**
     * 获取聊天组件HTML
     */
    getChatComponentHTML() {
        return `
            <div class="chat-component">
                <div class="chat-header">
                    <h3>聊天室</h3>
                    <span class="online-count">在线: 0</span>
                </div>
                <div class="chat-messages" id="chatMessages"></div>
                <div class="chat-input">
                    <input type="text" placeholder="输入消息..." maxlength="200">
                    <button onclick="this.parentElement.querySelector('input').value=''">发送</button>
                </div>
            </div>
        `;
    }

    /**
     * 获取播放列表组件HTML
     */
    getPlaylistComponentHTML() {
        return `
            <div class="playlist-component">
                <div class="playlist-header">
                    <h3>播放列表</h3>
                    <button class="add-song-btn">+ 添加歌曲</button>
                </div>
                <div class="playlist-items" id="playlistItems">
                    <div class="playlist-item">
                        <span class="song-title">暂无歌曲</span>
                        <span class="song-duration">--:--</span>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 获取成员列表组件HTML
     */
    getMembersComponentHTML() {
        return `
            <div class="members-component">
                <div class="members-header">
                    <h3>房间成员</h3>
                    <span class="member-count">0 人</span>
                </div>
                <div class="members-list" id="membersList">
                    <div class="member-item">
                        <div class="member-avatar">👤</div>
                        <span class="member-name">暂无成员</span>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 设置动画优化
     */
    setupAnimationOptimization() {
        // 使用 requestAnimationFrame 优化动画
        const optimizedAnimation = (callback) => {
            let ticking = false;
            
            return function() {
                if (!ticking) {
                    ticking = true;
                    requestAnimationFrame(() => {
                        callback();
                        ticking = false;
                    });
                }
            };
        };

        // 优化滚动事件
        let scrollTimeout;
        window.addEventListener('scroll', optimizedAnimation(() => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                document.body.classList.remove('scrolling');
            }, 100);
            
            document.body.classList.add('scrolling');
        }));

        // 优化窗口大小调整
        let resizeTimeout;
        window.addEventListener('resize', optimizedAnimation(() => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.handleResize();
            }, 250);
        }));
    }

    /**
     * 处理窗口大小调整
     */
    handleResize() {
        // 重新计算布局
        this.recalculateLayouts();
        
        // 触发自定义事件
        window.dispatchEvent(new CustomEvent('layoutresized'));
    }

    /**
     * 重新计算布局
     */
    recalculateLayouts() {
        // 重新计算弹幕区域大小
        const danmakuContainers = document.querySelectorAll('.danmaku-container');
        danmakuContainers.forEach(container => {
            const rect = container.getBoundingClientRect();
            container.style.setProperty('--container-width', rect.width + 'px');
            container.style.setProperty('--container-height', rect.height + 'px');
        });

        // 重新计算房间列表网格
        const roomGrid = document.querySelector('.room-grid');
        if (roomGrid) {
            const containerWidth = roomGrid.offsetWidth;
            const itemWidth = 300; // 最小项目宽度
            const columns = Math.floor(containerWidth / itemWidth);
            roomGrid.style.setProperty('--grid-columns', columns);
        }
    }

    /**
     * 设置触摸优化
     */
    setupTouchOptimization() {
        if ('ontouchstart' in window) {
            document.body.classList.add('touch-device');
            
            // 优化触摸滚动
            let touchStartY = 0;
            let touchStartX = 0;
            
            document.addEventListener('touchstart', (e) => {
                touchStartY = e.touches[0].clientY;
                touchStartX = e.touches[0].clientX;
            }, { passive: true });
            
            document.addEventListener('touchmove', (e) => {
                const touchEndY = e.touches[0].clientY;
                const touchEndX = e.touches[0].clientX;
                const deltaY = touchStartY - touchEndY;
                const deltaX = touchStartX - touchEndX;
                
                // 防止水平滚动时的意外垂直滚动
                if (Math.abs(deltaX) > Math.abs(deltaY)) {
                    e.preventDefault();
                }
            }, { passive: false });
            
            // 优化触摸反馈
            this.setupTouchFeedback();
        }
    }

    /**
     * 设置触摸反馈
     */
    setupTouchFeedback() {
        document.addEventListener('touchstart', (e) => {
            const target = e.target.closest('button, .clickable, .interactive');
            if (target) {
                target.classList.add('touch-active');
                
                setTimeout(() => {
                    target.classList.remove('touch-active');
                }, 150);
            }
        }, { passive: true });
    }

    /**
     * 设置可访问性
     */
    setupAccessibility() {
        // 键盘导航优化
        document.addEventListener('keydown', (e) => {
            // Tab键导航高亮
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
            
            // Escape键关闭弹窗
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            
            // 方向键控制播放器
            if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
                this.handleKeyboardControls(e);
            }
        });

        // 移除键盘导航类
        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });

        // 设置ARIA标签
        this.setupARIALabels();
        
        // 设置焦点管理
        this.setupFocusManagement();
    }

    /**
     * 处理键盘控制
     */
    handleKeyboardControls(e) {
        const player = document.querySelector('.music-player');
        if (!player) return;
        
        switch (e.key) {
            case ' ':
                e.preventDefault();
                this.togglePlayPause();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.seekBackward();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.seekForward();
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.increaseVolume();
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.decreaseVolume();
                break;
        }
    }

    /**
     * 设置ARIA标签
     */
    setupARIALabels() {
        // 为交互元素添加ARIA标签
        const buttons = document.querySelectorAll('button:not([aria-label])');
        buttons.forEach(button => {
            if (!button.getAttribute('aria-label')) {
                const text = button.textContent || button.title || '按钮';
                button.setAttribute('aria-label', text);
            }
        });

        // 为表单元素添加标签
        const inputs = document.querySelectorAll('input:not([aria-label])');
        inputs.forEach(input => {
            const label = input.previousElementSibling;
            if (label && label.tagName === 'LABEL') {
                input.setAttribute('aria-label', label.textContent);
            }
        });

        // 设置角色
        const navigation = document.querySelector('nav, .navigation');
        if (navigation) {
            navigation.setAttribute('role', 'navigation');
        }

        const main = document.querySelector('main, .main-content');
        if (main) {
            main.setAttribute('role', 'main');
        }
    }

    /**
     * 设置焦点管理
     */
    setupFocusManagement() {
        // 焦点陷阱（用于模态框）
        const trapFocus = (container) => {
            const focusableElements = container.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            container.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    if (e.shiftKey) {
                        if (document.activeElement === firstElement) {
                            lastElement.focus();
                            e.preventDefault();
                        }
                    } else {
                        if (document.activeElement === lastElement) {
                            firstElement.focus();
                            e.preventDefault();
                        }
                    }
                }
            });
        };

        // 为所有模态框设置焦点陷阱
        const modals = document.querySelectorAll('.modal, .dialog');
        modals.forEach(modal => trapFocus(modal));
    }

    /**
     * 设置性能监控
     */
    setupPerformanceMonitoring() {
        if ('PerformanceObserver' in window) {
            // 监控长任务
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.duration > 50) {
                        console.warn('检测到长任务:', entry.name, entry.duration + 'ms');
                    }
                }
            });
            
            observer.observe({ entryTypes: ['longtask'] });
            
            // 监控布局抖动
            let resizeTimeout;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimeout);
                resizeTimeout = setTimeout(() => {
                    console.log('窗口大小调整完成');
                }, 100);
            });
        }

        // 监控内存使用
        if ('memory' in performance) {
            setInterval(() => {
                const memoryInfo = performance.memory;
                if (memoryInfo.usedJSHeapSize > 100 * 1024 * 1024) { // 100MB
                    console.warn('内存使用过高:', (memoryInfo.usedJSHeapSize / 1024 / 1024).toFixed(2) + 'MB');
                }
            }, 30000); // 每30秒检查一次
        }
    }

    /**
     * 关闭所有模态框
     */
    closeAllModals() {
        const modals = document.querySelectorAll('.modal.active, .dialog.active');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
        
        // 恢复背景滚动
        document.body.style.overflow = '';
    }

    /**
     * 播放器控制方法
     */
    togglePlayPause() {
        const playButton = document.querySelector('.play-pause-btn');
        if (playButton) {
            playButton.click();
        }
    }

    seekBackward() {
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            const currentTime = parseFloat(progressBar.value) || 0;
            progressBar.value = Math.max(0, currentTime - 10);
        }
    }

    seekForward() {
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            const currentTime = parseFloat(progressBar.value) || 0;
            const maxTime = parseFloat(progressBar.max) || 100;
            progressBar.value = Math.min(maxTime, currentTime + 10);
        }
    }

    increaseVolume() {
        const volumeSlider = document.querySelector('.volume-slider');
        if (volumeSlider) {
            const currentVolume = parseFloat(volumeSlider.value) || 0;
            volumeSlider.value = Math.min(1, currentVolume + 0.1);
        }
    }

    decreaseVolume() {
        const volumeSlider = document.querySelector('.volume-slider');
        if (volumeSlider) {
            const currentVolume = parseFloat(volumeSlider.value) || 0;
            volumeSlider.value = Math.max(0, currentVolume - 0.1);
        }
    }

    /**
     * 显示加载动画
     */
    showLoadingAnimation(container, message = '加载中...') {
        const loadingHTML = `
            <div class="loading-animation">
                <div class="loading-spinner"></div>
                <p class="loading-text">${message}</p>
            </div>
        `;
        
        if (typeof container === 'string') {
            container = document.querySelector(container);
        }
        
        if (container) {
            container.innerHTML = loadingHTML;
            container.classList.add('loading');
        }
    }

    /**
     * 隐藏加载动画
     */
    hideLoadingAnimation(container) {
        if (typeof container === 'string') {
            container = document.querySelector(container);
        }
        
        if (container) {
            const loadingElement = container.querySelector('.loading-animation');
            if (loadingElement) {
                loadingElement.remove();
            }
            container.classList.remove('loading');
        }
    }

    /**
     * 显示通知
     */
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getNotificationIcon(type)}</span>
                <span class="notification-message">${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // 添加动画类
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // 自动移除
        if (duration > 0) {
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.parentElement.removeChild(notification);
                    }
                }, 300);
            }, duration);
        }
        
        return notification;
    }

    /**
     * 获取通知图标
     */
    getNotificationIcon(type) {
        const icons = {
            info: 'ℹ️',
            success: '✅',
            warning: '⚠️',
            error: '❌'
        };
        return icons[type] || icons.info;
    }

    /**
     * 显示工具提示
     */
    showTooltip(element, message, position = 'top') {
        const tooltip = document.createElement('div');
        tooltip.className = `tooltip tooltip-${position}`;
        tooltip.textContent = message;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        
        let left, top;
        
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
        
        tooltip.style.left = Math.max(8, Math.min(window.innerWidth - tooltipRect.width - 8, left)) + 'px';
        tooltip.style.top = Math.max(8, Math.min(window.innerHeight - tooltipRect.height - 8, top)) + 'px';
        
        tooltip.classList.add('show');
        
        // 自动隐藏
        setTimeout(() => {
            tooltip.classList.remove('show');
            setTimeout(() => {
                if (tooltip.parentElement) {
                    tooltip.parentElement.removeChild(tooltip);
                }
            }, 200);
        }, 2000);
        
        return tooltip;
    }

    /**
     * 优化滚动性能
     */
    optimizeScrollPerformance() {
        // 使用 will-change 优化滚动元素
        const scrollableElements = document.querySelectorAll('.scrollable, .chat-messages, .danmaku-container');
        
        scrollableElements.forEach(element => {
            element.style.willChange = 'transform';
            
            element.addEventListener('scroll', () => {
                element.style.willChange = 'transform';
                
                clearTimeout(element.scrollTimeout);
                element.scrollTimeout = setTimeout(() => {
                    element.style.willChange = 'auto';
                }, 150);
            });
        });
    }

    /**
     * 清理优化器
     */
    destroy() {
        // 清理所有观察者
        this.observers.forEach((observer, key) => {
            if (observer.disconnect) {
                observer.disconnect();
            }
        });
        
        // 清理动画
        this.animations.forEach((animation, key) => {
            if (animation.cancel) {
                animation.cancel();
            }
        });
        
        // 清理事件监听器
        document.removeEventListener('click', this.handleClick);
        document.removeEventListener('keydown', this.handleKeydown);
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);
        
        console.log('🧹 UI优化器已清理');
    }
}

// 创建全局实例
const uiOptimizer = new UIOptimizer();

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
    uiOptimizer.init();
});

// 暴露到全局作用域
window.UIOptimizer = UIOptimizer;
window.uiOptimizer = uiOptimizer;

export default UIOptimizer;