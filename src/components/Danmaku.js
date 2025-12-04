/**
 * 弹幕组件
 * 提供实时弹幕功能
 */
export class Danmaku {
    constructor(options = {}) {
        this.props = options.props || {};
        this.container = options.container;
        this.onDanmakuSend = options.onDanmakuSend;
        this.maxDanmaku = options.maxDanmaku || 100;
        this.danmakuSpeed = options.danmakuSpeed || 150; // 像素/秒
        this.danmakuDensity = options.danmakuDensity || 'medium'; // low, medium, high
        this.isEnabled = options.isEnabled !== false;
        
        // 组件状态
        this.state = {
            danmakuList: [],
            isEnabled: this.isEnabled,
            isPaused: false,
            currentTrack: 0,
            channels: [],
            maxChannels: 8,
            danmakuPool: [],
            sentDanmaku: [],
            userSettings: {
                fontSize: 'medium',
                color: '#ffffff',
                opacity: 0.8,
                speed: 1,
                position: 'scroll' // scroll, top, bottom
            }
        };
        
        // 定时器
        this.animationTimer = null;
        this.cleanupTimer = null;
        this.channelManager = null;
        
        // 绑定方法
        this.handleDanmakuSend = this.handleDanmakuSend.bind(this);
        this.handleDanmakuToggle = this.handleDanmakuToggle.bind(this);
        this.handleDanmakuClear = this.handleDanmakuClear.bind(this);
        this.handleSettingsChange = this.handleSettingsChange.bind(this);
        this.animateDanmaku = this.animateDanmaku.bind(this);
        this.cleanupDanmaku = this.cleanupDanmaku.bind(this);
        this.handleKeyPress = this.handleKeyPress.bind(this);
    }

    /**
     * 渲染组件
     */
    async render() {
        console.log('ℹ️ 渲染弹幕组件');
        
        return `
            <div class="danmaku-container" id="danmaku-container">
                <!-- 弹幕显示区域 -->
                <div class="danmaku-screen" id="danmaku-screen">
                    <div class="danmaku-overlay"></div>
                </div>
                
                <!-- 弹幕输入区域 -->
                <div class="danmaku-input-area" id="danmaku-input-area">
                    <div class="danmaku-controls">
                        <button class="danmaku-toggle-btn" id="danmaku-toggle-btn" title="开关弹幕">
                            <i class="fas fa-comment"></i>
                        </button>
                        
                        <button class="danmaku-clear-btn" id="danmaku-clear-btn" title="清空弹幕">
                            <i class="fas fa-trash"></i>
                        </button>
                        
                        <button class="danmaku-settings-btn" id="danmaku-settings-btn" title="弹幕设置">
                            <i class="fas fa-cog"></i>
                        </button>
                    </div>
                    
                    <div class="danmaku-input-group">
                        <input type="text" 
                               class="danmaku-input" 
                               id="danmaku-input" 
                               placeholder="发个弹幕吧..."
                               maxlength="50"
                               autocomplete="off">
                        
                        <div class="danmaku-color-picker" id="danmaku-color-picker">
                            <input type="color" 
                                   class="color-input" 
                                   id="danmaku-color" 
                                   value="${this.state.userSettings.color}">
                        </div>
                        
                        <button class="danmaku-send-btn" id="danmaku-send-btn">
                            <i class="fas fa-paper-plane"></i>
                            <span>发送</span>
                        </button>
                    </div>
                </div>
                
                <!-- 弹幕设置面板 -->
                <div class="danmaku-settings-panel" id="danmaku-settings-panel">
                    <div class="settings-header">
                        <h3>弹幕设置</h3>
                        <button class="settings-close" id="settings-close">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="settings-content">
                        <div class="settings-group">
                            <label class="settings-label">弹幕开关</label>
                            <div class="settings-control">
                                <label class="toggle-switch">
                                    <input type="checkbox" id="danmaku-enabled" ${this.state.isEnabled ? 'checked' : ''}>
                                    <span class="toggle-slider"></span>
                                </label>
                            </div>
                        </div>
                        
                        <div class="settings-group">
                            <label class="settings-label">字体大小</label>
                            <div class="settings-control">
                                <select class="settings-select" id="font-size-select">
                                    <option value="small" ${this.state.userSettings.fontSize === 'small' ? 'selected' : ''}>小</option>
                                    <option value="medium" ${this.state.userSettings.fontSize === 'medium' ? 'selected' : ''}>中</option>
                                    <option value="large" ${this.state.userSettings.fontSize === 'large' ? 'selected' : ''}>大</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="settings-group">
                            <label class="settings-label">弹幕密度</label>
                            <div class="settings-control">
                                <select class="settings-select" id="density-select">
                                    <option value="low" ${this.danmakuDensity === 'low' ? 'selected' : ''}>低</option>
                                    <option value="medium" ${this.danmakuDensity === 'medium' ? 'selected' : ''}>中</option>
                                    <option value="high" ${this.danmakuDensity === 'high' ? 'selected' : ''}>高</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="settings-group">
                            <label class="settings-label">透明度</label>
                            <div class="settings-control">
                                <input type="range" 
                                       class="settings-range" 
                                       id="opacity-range" 
                                       min="0.1" 
                                       max="1" 
                                       step="0.1" 
                                       value="${this.state.userSettings.opacity}">
                                <span class="range-value">${Math.round(this.state.userSettings.opacity * 100)}%</span>
                            </div>
                        </div>
                        
                        <div class="settings-group">
                            <label class="settings-label">弹幕速度</label>
                            <div class="settings-control">
                                <input type="range" 
                                       class="settings-range" 
                                       id="speed-range" 
                                       min="0.5" 
                                       max="2" 
                                       step="0.1" 
                                       value="${this.state.userSettings.speed}">
                                <span class="range-value">${this.state.userSettings.speed}x</span>
                            </div>
                        </div>
                        
                        <div class="settings-group">
                            <label class="settings-label">弹幕位置</label>
                            <div class="settings-control">
                                <div class="radio-group">
                                    <label class="radio-label">
                                        <input type="radio" name="position" value="scroll" ${this.state.userSettings.position === 'scroll' ? 'checked' : ''}>
                                        <span>滚动</span>
                                    </label>
                                    <label class="radio-label">
                                        <input type="radio" name="position" value="top" ${this.state.userSettings.position === 'top' ? 'checked' : ''}>
                                        <span>顶部</span>
                                    </label>
                                    <label class="radio-label">
                                        <input type="radio" name="position" value="bottom" ${this.state.userSettings.position === 'bottom' ? 'checked' : ''}>
                                        <span>底部</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="settings-footer">
                        <button class="btn btn-primary" id="settings-save">保存设置</button>
                        <button class="btn btn-outline" id="settings-reset">重置默认</button>
                    </div>
                </div>
                
                <!-- 弹幕统计 -->
                <div class="danmaku-stats" id="danmaku-stats">
                    <span class="stats-item">
                        <i class="fas fa-comment"></i>
                        <span id="danmaku-count">0</span>
                    </span>
                    <span class="stats-item">
                        <i class="fas fa-users"></i>
                        <span id="online-users">1</span>
                    </span>
                </div>
            </div>
        `;
    }

    /**
     * 组件挂载
     */
    async mount() {
        console.log('ℹ️ 弹幕组件挂载');
        
        // 初始化通道管理
        this.initializeChannels();
        
        // 绑定事件监听器
        this.bindEventListeners();
        
        // 添加样式
        this.addStyles();
        
        // 开始动画循环
        this.startAnimation();
        
        // 开始清理循环
        this.startCleanup();
        
        // 加载用户设置
        this.loadUserSettings();
    }

    /**
     * 初始化通道管理
     */
    initializeChannels() {
        const screen = document.getElementById('danmaku-screen');
        if (!screen) return;
        
        const screenHeight = screen.clientHeight;
        const channelHeight = 30; // 每个通道的高度
        const maxChannels = Math.floor(screenHeight / channelHeight);
        
        this.state.channels = [];
        for (let i = 0; i < Math.min(maxChannels, this.state.maxChannels); i++) {
            this.state.channels.push({
                id: i,
                y: i * channelHeight,
                isOccupied: false,
                lastDanmaku: null
            });
        }
        
        console.log(`ℹ️ 初始化 ${this.state.channels.length} 个弹幕通道`);
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 弹幕开关
        const toggleBtn = document.getElementById('danmaku-toggle-btn');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', this.handleDanmakuToggle);
        }
        
        // 清空弹幕
        const clearBtn = document.getElementById('danmaku-clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', this.handleDanmakuClear);
        }
        
        // 设置按钮
        const settingsBtn = document.getElementById('danmaku-settings-btn');
        const settingsClose = document.getElementById('settings-close');
        
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                const panel = document.getElementById('danmaku-settings-panel');
                if (panel) {
                    panel.classList.toggle('show');
                }
            });
        }
        
        if (settingsClose) {
            settingsClose.addEventListener('click', () => {
                const panel = document.getElementById('danmaku-settings-panel');
                if (panel) {
                    panel.classList.remove('show');
                }
            });
        }
        
        // 发送弹幕
        const sendBtn = document.getElementById('danmaku-send-btn');
        const input = document.getElementById('danmaku-input');
        
        if (sendBtn) {
            sendBtn.addEventListener('click', this.handleDanmakuSend);
        }
        
        if (input) {
            input.addEventListener('keypress', this.handleKeyPress);
            input.addEventListener('input', (e) => {
                const maxLength = parseInt(e.target.getAttribute('maxlength'));
                const currentLength = e.target.value.length;
                
                // 显示字符计数
                let counter = document.getElementById('char-counter');
                if (!counter) {
                    counter = document.createElement('div');
                    counter.id = 'char-counter';
                    counter.className = 'char-counter';
                    e.target.parentNode.appendChild(counter);
                }
                
                counter.textContent = `${currentLength}/${maxLength}`;
                counter.classList.toggle('warning', currentLength >= maxLength * 0.9);
            });
        }
        
        // 设置面板事件
        this.bindSettingsEvents();
        
        // 窗口大小改变
        window.addEventListener('resize', () => {
            this.initializeChannels();
        });
    }

    /**
     * 绑定设置面板事件
     */
    bindSettingsEvents() {
        // 弹幕开关
        const enabledCheckbox = document.getElementById('danmaku-enabled');
        if (enabledCheckbox) {
            enabledCheckbox.addEventListener('change', (e) => {
                this.state.isEnabled = e.target.checked;
                this.updateToggleButton();
            });
        }
        
        // 字体大小
        const fontSizeSelect = document.getElementById('font-size-select');
        if (fontSizeSelect) {
            fontSizeSelect.addEventListener('change', (e) => {
                this.state.userSettings.fontSize = e.target.value;
            });
        }
        
        // 弹幕密度
        const densitySelect = document.getElementById('density-select');
        if (densitySelect) {
            densitySelect.addEventListener('change', (e) => {
                this.danmakuDensity = e.target.value;
                this.updateDensity();
            });
        }
        
        // 透明度
        const opacityRange = document.getElementById('opacity-range');
        const opacityValue = document.querySelector('.range-value');
        
        if (opacityRange && opacityValue) {
            opacityRange.addEventListener('input', (e) => {
                this.state.userSettings.opacity = parseFloat(e.target.value);
                opacityValue.textContent = `${Math.round(e.target.value * 100)}%`;
            });
        }
        
        // 速度
        const speedRange = document.getElementById('speed-range');
        const speedValue = document.querySelectorAll('.range-value')[1];
        
        if (speedRange && speedValue) {
            speedRange.addEventListener('input', (e) => {
                this.state.userSettings.speed = parseFloat(e.target.value);
                speedValue.textContent = `${e.target.value}x`;
            });
        }
        
        // 位置
        const positionRadios = document.querySelectorAll('input[name="position"]');
        positionRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.state.userSettings.position = e.target.value;
            });
        });
        
        // 保存设置
        const saveBtn = document.getElementById('settings-save');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.saveUserSettings();
                
                const panel = document.getElementById('danmaku-settings-panel');
                if (panel) {
                    panel.classList.remove('show');
                }
                
                if (window.App && window.App.showNotification) {
                    window.App.showNotification('设置已保存', 'success');
                }
            });
        }
        
        // 重置默认
        const resetBtn = document.getElementById('settings-reset');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetUserSettings();
            });
        }
    }

    /**
     * 处理弹幕发送
     */
    handleDanmakuSend() {
        const input = document.getElementById('danmaku-input');
        const colorInput = document.getElementById('danmaku-color');
        
        if (!input || !this.state.isEnabled) return;
        
        const text = input.value.trim();
        if (!text) return;
        
        // 创建弹幕对象
        const danmaku = {
            id: Date.now() + Math.random(),
            text: text,
            color: colorInput ? colorInput.value : this.state.userSettings.color,
            fontSize: this.state.userSettings.fontSize,
            opacity: this.state.userSettings.opacity,
            speed: this.state.userSettings.speed,
            position: this.state.userSettings.position,
            timestamp: Date.now(),
            user: this.getCurrentUser(),
            channel: null
        };
        
        // 添加到已发送列表
        this.state.sentDanmaku.push(danmaku);
        
        // 显示弹幕
        this.showDanmaku(danmaku);
        
        // 清空输入框
        input.value = '';
        
        // 触发回调
        if (this.onDanmakuSend) {
            this.onDanmakuSend(danmaku);
        }
        
        // 发送统计
        this.updateStats();
        
        console.log('ℹ️ 发送弹幕:', text);
    }

    /**
     * 处理弹幕开关
     */
    handleDanmakuToggle() {
        this.state.isEnabled = !this.state.isEnabled;
        this.updateToggleButton();
        
        if (!this.state.isEnabled) {
            this.clearAllDanmaku();
        }
        
        console.log('ℹ️ 弹幕开关:', this.state.isEnabled ? '开启' : '关闭');
    }

    /**
     * 处理清空弹幕
     */
    handleDanmakuClear() {
        this.clearAllDanmaku();
        
        if (window.App && window.App.showNotification) {
            window.App.showNotification('弹幕已清空', 'info');
        }
        
        console.log('ℹ️ 清空弹幕');
    }

    /**
     * 处理键盘事件
     */
    handleKeyPress(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.handleDanmakuSend();
        }
    }

    /**
     * 显示弹幕
     */
    showDanmaku(danmaku) {
        if (!this.state.isEnabled) return;
        
        const screen = document.getElementById('danmaku-screen');
        if (!screen) return;
        
        // 创建弹幕元素
        const danmakuElement = document.createElement('div');
        danmakuElement.className = 'danmaku-item';
        danmakuElement.dataset.id = danmaku.id;
        danmakuElement.textContent = danmaku.text;
        
        // 设置样式
        this.applyDanmakuStyles(danmakuElement, danmaku);
        
        // 添加到屏幕
        screen.appendChild(danmakuElement);
        
        // 添加到状态列表
        this.state.danmakuList.push({
            element: danmakuElement,
            data: danmaku,
            startTime: Date.now()
        });
        
        // 开始动画
        this.animateDanmakuItem(danmakuElement, danmaku);
        
        // 添加到池中
        this.state.danmakuPool.push({
            element: danmakuElement,
            data: danmaku
        });
    }

    /**
     * 应用弹幕样式
     */
    applyDanmakuStyles(element, danmaku) {
        const styles = {
            color: danmaku.color,
            opacity: danmaku.opacity,
            fontSize: this.getFontSize(danmaku.fontSize),
            position: 'absolute',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 1000,
            fontWeight: '500',
            textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8)'
        };
        
        // 根据位置设置初始位置
        switch (danmaku.position) {
            case 'scroll':
                styles.right = '-100%';
                styles.top = this.getRandomChannel() + 'px';
                break;
            case 'top':
                styles.left = '50%';
                styles.top = '10%';
                styles.transform = 'translateX(-50%)';
                break;
            case 'bottom':
                styles.left = '50%';
                styles.bottom = '10%';
                styles.transform = 'translateX(-50%)';
                break;
        }
        
        Object.assign(element.style, styles);
    }

    /**
     * 动画单个弹幕
     */
    animateDanmakuItem(element, danmaku) {
        if (danmaku.position !== 'scroll') {
            // 顶部/底部弹幕，显示5秒后消失
            setTimeout(() => {
                if (element.parentNode) {
                    element.style.opacity = '0';
                    setTimeout(() => {
                        element.remove();
                    }, 500);
                }
            }, 5000);
            return;
        }
        
        // 滚动弹幕动画
        const screen = document.getElementById('danmaku-screen');
        if (!screen) return;
        
        const screenWidth = screen.clientWidth;
        const elementWidth = element.offsetWidth;
        const distance = screenWidth + elementWidth;
        const duration = distance / (this.danmakuSpeed * danmaku.speed);
        
        // 使用CSS动画
        element.style.transition = `transform ${duration}s linear`;
        element.style.transform = `translateX(-${distance}px)`;
        
        // 动画结束后移除元素
        setTimeout(() => {
            if (element.parentNode) {
                element.remove();
            }
        }, duration * 1000);
    }

    /**
     * 获取字体大小
     */
    getFontSize(size) {
        const sizes = {
            small: '14px',
            medium: '16px',
            large: '20px'
        };
        return sizes[size] || sizes.medium;
    }

    /**
     * 获取随机通道
     */
    getRandomChannel() {
        const availableChannels = this.state.channels.filter(channel => !channel.isOccupied);
        if (availableChannels.length === 0) {
            // 如果没有可用通道，随机选择一个
            return Math.floor(Math.random() * this.state.channels.length) * 30;
        }
        
        const randomChannel = availableChannels[Math.floor(Math.random() * availableChannels.length)];
        randomChannel.isOccupied = true;
        
        // 一段时间后释放通道
        setTimeout(() => {
            randomChannel.isOccupied = false;
        }, 3000);
        
        return randomChannel.y;
    }

    /**
     * 清除所有弹幕
     */
    clearAllDanmaku() {
        const screen = document.getElementById('danmaku-screen');
        if (!screen) return;
        
        // 移除所有弹幕元素
        const danmakuElements = screen.querySelectorAll('.danmaku-item');
        danmakuElements.forEach(element => {
            element.remove();
        });
        
        // 清空状态
        this.state.danmakuList = [];
        this.state.danmakuPool = [];
        
        // 重置通道
        this.state.channels.forEach(channel => {
            channel.isOccupied = false;
        });
        
        this.updateStats();
    }

    /**
     * 更新弹幕密度
     */
    updateDensity() {
        const densityMap = {
            low: 2000,
            medium: 1000,
            high: 500
        };
        
        this.danmakuSpeed = densityMap[this.danmakuDensity] || 1000;
    }

    /**
     * 更新开关按钮
     */
    updateToggleButton() {
        const toggleBtn = document.getElementById('danmaku-toggle-btn');
        if (toggleBtn) {
            toggleBtn.classList.toggle('active', this.state.isEnabled);
            const icon = toggleBtn.querySelector('i');
            if (icon) {
                icon.className = `fas fa-comment${this.state.isEnabled ? '' : '-slash'}`;
            }
        }
    }

    /**
     * 更新统计信息
     */
    updateStats() {
        const countElement = document.getElementById('danmaku-count');
        const usersElement = document.getElementById('online-users');
        
        if (countElement) {
            countElement.textContent = this.state.danmakuList.length;
        }
        
        if (usersElement) {
            // 模拟在线用户数
            const onlineUsers = Math.max(1, Math.floor(this.state.danmakuList.length / 10) + 1);
            usersElement.textContent = onlineUsers;
        }
    }

    /**
     * 开始动画循环
     */
    startAnimation() {
        this.stopAnimation();
        
        this.animationTimer = setInterval(() => {
            this.animateDanmaku();
        }, 50); // 20fps
    }

    /**
     * 停止动画循环
     */
    stopAnimation() {
        if (this.animationTimer) {
            clearInterval(this.animationTimer);
            this.animationTimer = null;
        }
    }

    /**
     * 开始清理循环
     */
    startCleanup() {
        this.stopCleanup();
        
        this.cleanupTimer = setInterval(() => {
            this.cleanupDanmaku();
        }, 5000); // 每5秒清理一次
    }

    /**
     * 停止清理循环
     */
    stopCleanup() {
        if (this.cleanupTimer) {
            clearInterval(this.cleanupTimer);
            this.cleanupTimer = null;
        }
    }

    /**
     * 动画循环
     */
    animateDanmaku() {
        if (!this.state.isEnabled || this.state.isPaused) return;
        
        // 检查是否有需要处理的弹幕
        this.state.danmakuList.forEach(danmaku => {
            if (!danmaku.element.parentNode) {
                // 移除已消失的弹幕
                const index = this.state.danmakuList.indexOf(danmaku);
                if (index > -1) {
                    this.state.danmakuList.splice(index, 1);
                }
            }
        });
        
        // 更新统计
        this.updateStats();
    }

    /**
     * 清理循环
     */
    cleanupDanmaku() {
        // 限制弹幕数量
        if (this.state.danmakuList.length > this.maxDanmaku) {
            const toRemove = this.state.danmakuList.slice(0, this.state.danmakuList.length - this.maxDanmaku);
            toRemove.forEach(danmaku => {
                if (danmaku.element.parentNode) {
                    danmaku.element.remove();
                }
            });
            
            this.state.danmakuList = this.state.danmakuList.slice(-this.maxDanmaku);
        }
        
        // 清理已发送弹幕记录（保留最近100条）
        if (this.state.sentDanmaku.length > 100) {
            this.state.sentDanmaku = this.state.sentDanmaku.slice(-100);
        }
    }

    /**
     * 处理设置变更
     */
    handleSettingsChange(setting, value) {
        this.state.userSettings[setting] = value;
        
        // 保存设置
        this.saveUserSettings();
        
        console.log(`ℹ️ 弹幕设置变更: ${setting} = ${value}`);
    }

    /**
     * 加载用户设置
     */
    loadUserSettings() {
        const savedSettings = localStorage.getItem('danmaku_settings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                this.state.userSettings = { ...this.state.userSettings, ...settings };
                
                // 更新UI
                this.updateSettingsUI();
            } catch (error) {
                console.error('❌ 加载弹幕设置失败:', error);
            }
        }
    }

    /**
     * 保存用户设置
     */
    saveUserSettings() {
        try {
            localStorage.setItem('danmaku_settings', JSON.stringify(this.state.userSettings));
        } catch (error) {
            console.error('❌ 保存弹幕设置失败:', error);
        }
    }

    /**
     * 重置用户设置
     */
    resetUserSettings() {
        this.state.userSettings = {
            fontSize: 'medium',
            color: '#ffffff',
            opacity: 0.8,
            speed: 1,
            position: 'scroll'
        };
        
        this.danmakuDensity = 'medium';
        this.updateSettingsUI();
        this.saveUserSettings();
        
        if (window.App && window.App.showNotification) {
            window.App.showNotification('设置已重置为默认值', 'info');
        }
    }

    /**
     * 更新设置UI
     */
    updateSettingsUI() {
        const colorInput = document.getElementById('danmaku-color');
        const fontSizeSelect = document.getElementById('font-size-select');
        const densitySelect = document.getElementById('density-select');
        const opacityRange = document.getElementById('opacity-range');
        const speedRange = document.getElementById('speed-range');
        
        if (colorInput) {
            colorInput.value = this.state.userSettings.color;
        }
        if (fontSizeSelect) {
            fontSizeSelect.value = this.state.userSettings.fontSize;
        }
        if (densitySelect) {
            densitySelect.value = this.danmakuDensity;
        }
        if (opacityRange) {
            opacityRange.value = this.state.userSettings.opacity;
            const opacityValue = document.querySelector('.range-value');
            if (opacityValue) {
                opacityValue.textContent = `${Math.round(this.state.userSettings.opacity * 100)}%`;
            }
        }
        if (speedRange) {
            speedRange.value = this.state.userSettings.speed;
            const speedValue = document.querySelectorAll('.range-value')[1];
            if (speedValue) {
                speedValue.textContent = `${this.state.userSettings.speed}x`;
            }
        }
    }

    /**
     * 获取当前用户
     */
    getCurrentUser() {
        // 从本地存储或应用状态获取当前用户信息
        const userData = localStorage.getItem('user');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                return {
                    id: user.id || 'anonymous',
                    name: user.name || '匿名用户',
                    avatar: user.avatar || null
                };
            } catch (error) {
                console.error('❌ 获取用户信息失败:', error);
            }
        }
        
        return {
            id: 'anonymous',
            name: '匿名用户',
            avatar: null
        };
    }

    /**
     * 接收外部弹幕（来自其他用户）
     */
    receiveDanmaku(danmakuData) {
        if (!this.state.isEnabled) return;
        
        // 添加到弹幕池
        this.state.danmakuPool.push(danmakuData);
        
        // 显示弹幕
        this.showDanmaku(danmakuData);
        
        console.log('ℹ️ 接收外部弹幕:', danmakuData.text);
    }

    /**
     * 暂停弹幕
     */
    pauseDanmaku() {
        this.state.isPaused = true;
        
        // 暂停所有动画
        const danmakuElements = document.querySelectorAll('.danmaku-item');
        danmakuElements.forEach(element => {
            element.style.animationPlayState = 'paused';
        });
    }

    /**
     * 恢复弹幕
     */
    resumeDanmaku() {
        this.state.isPaused = false;
        
        // 恢复所有动画
        const danmakuElements = document.querySelectorAll('.danmaku-item');
        danmakuElements.forEach(element => {
            element.style.animationPlayState = 'running';
        });
    }

    /**
     * 添加样式
     */
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .danmaku-container {
                position: relative;
                width: 100%;
                height: 100%;
                overflow: hidden;
            }
            
            .danmaku-screen {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 60px; /* 为输入区域留出空间 */
                overflow: hidden;
                pointer-events: none;
            }
            
            .danmaku-overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(
                    to bottom,
                    rgba(0, 0, 0, 0.1) 0%,
                    transparent 20%,
                    transparent 80%,
                    rgba(0, 0, 0, 0.1) 100%
                );
                pointer-events: none;
            }
            
            .danmaku-input-area {
                position: absolute;
                bottom: 0;
                left: 0;
                right: 0;
                height: 60px;
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border-top: 1px solid var(--glass-border);
                display: flex;
                align-items: center;
                padding: 0 1rem;
                gap: 1rem;
            }
            
            .danmaku-controls {
                display: flex;
                gap: 0.5rem;
            }
            
            .danmaku-toggle-btn,
            .danmaku-clear-btn,
            .danmaku-settings-btn {
                background: transparent;
                border: 1px solid var(--glass-border);
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 6px;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 40px;
                height: 40px;
            }
            
            .danmaku-toggle-btn:hover,
            .danmaku-clear-btn:hover,
            .danmaku-settings-btn:hover {
                background: var(--glass-bg-hover);
                color: var(--primary);
                border-color: var(--primary);
            }
            
            .danmaku-toggle-btn.active {
                background: var(--primary);
                color: white;
                border-color: var(--primary);
            }
            
            .danmaku-input-group {
                flex: 1;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                position: relative;
            }
            
            .danmaku-input {
                flex: 1;
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                border-radius: 6px;
                padding: 0.75rem 1rem;
                color: var(--text-primary);
                font-size: 0.875rem;
                transition: all 0.3s ease;
            }
            
            .danmaku-input:focus {
                outline: none;
                border-color: var(--primary);
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
            }
            
            .danmaku-input::placeholder {
                color: var(--text-secondary);
            }
            
            .danmaku-color-picker {
                position: relative;
            }
            
            .color-input {
                width: 40px;
                height: 40px;
                border: 1px solid var(--glass-border);
                border-radius: 6px;
                cursor: pointer;
                background: transparent;
                padding: 0;
            }
            
            .danmaku-send-btn {
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                border: none;
                color: white;
                cursor: pointer;
                padding: 0.75rem 1rem;
                border-radius: 6px;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-size: 0.875rem;
                font-weight: 500;
            }
            
            .danmaku-send-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
            }
            
            .danmaku-send-btn:active {
                transform: translateY(0);
            }
            
            .danmaku-send-btn:disabled {
                opacity: 0.6;
                cursor: not-allowed;
                transform: none;
            }
            
            .char-counter {
                position: absolute;
                bottom: -20px;
                right: 0;
                font-size: 0.75rem;
                color: var(--text-secondary);
                transition: color 0.3s ease;
            }
            
            .char-counter.warning {
                color: var(--warning);
            }
            
            .danmaku-settings-panel {
                position: absolute;
                bottom: 100%;
                right: 1rem;
                width: 320px;
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 12px;
                box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.1);
                opacity: 0;
                visibility: hidden;
                transform: translateY(10px);
                transition: all 0.3s ease;
                z-index: 1001;
                display: flex;
                flex-direction: column;
                max-height: 400px;
            }
            
            .danmaku-settings-panel.show {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }
            
            .settings-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 1rem;
                border-bottom: 1px solid var(--glass-border);
            }
            
            .settings-header h3 {
                margin: 0;
                font-size: 1.125rem;
                font-weight: 600;
                color: var(--text-primary);
            }
            
            .settings-close {
                background: transparent;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 6px;
                transition: all 0.3s ease;
            }
            
            .settings-close:hover {
                background: var(--glass-bg-hover);
                color: var(--primary);
            }
            
            .settings-content {
                flex: 1;
                overflow-y: auto;
                padding: 1rem;
            }
            
            .settings-group {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 1rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid var(--glass-border);
            }
            
            .settings-group:last-child {
                margin-bottom: 0;
                padding-bottom: 0;
                border-bottom: none;
            }
            
            .settings-label {
                font-weight: 500;
                color: var(--text-primary);
                font-size: 0.875rem;
            }
            
            .settings-control {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .toggle-switch {
                position: relative;
                display: inline-block;
                width: 48px;
                height: 24px;
            }
            
            .toggle-switch input {
                opacity: 0;
                width: 0;
                height: 0;
            }
            
            .toggle-slider {
                position: absolute;
                cursor: pointer;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: var(--glass-border);
                transition: 0.3s;
                border-radius: 24px;
            }
            
            .toggle-slider:before {
                position: absolute;
                content: "";
                height: 18px;
                width: 18px;
                left: 3px;
                bottom: 3px;
                background-color: white;
                transition: 0.3s;
                border-radius: 50%;
            }
            
            .toggle-switch input:checked + .toggle-slider {
                background-color: var(--primary);
            }
            
            .toggle-switch input:checked + .toggle-slider:before {
                transform: translateX(24px);
            }
            
            .settings-select {
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                border-radius: 6px;
                padding: 0.5rem;
                color: var(--text-primary);
                font-size: 0.875rem;
                cursor: pointer;
            }
            
            .settings-range {
                width: 100px;
                margin-right: 0.5rem;
            }
            
            .range-value {
                font-size: 0.875rem;
                color: var(--text-secondary);
                min-width: 40px;
            }
            
            .radio-group {
                display: flex;
                gap: 1rem;
            }
            
            .radio-label {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                cursor: pointer;
                font-size: 0.875rem;
                color: var(--text-secondary);
            }
            
            .radio-label input[type="radio"] {
                margin: 0;
            }
            
            .radio-label input[type="radio"]:checked + span {
                color: var(--primary);
                font-weight: 500;
            }
            
            .settings-footer {
                display: flex;
                gap: 0.5rem;
                padding: 1rem;
                border-top: 1px solid var(--glass-border);
            }
            
            .settings-footer .btn {
                flex: 1;
            }
            
            .danmaku-stats {
                position: absolute;
                top: 1rem;
                right: 1rem;
                display: flex;
                gap: 1rem;
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 20px;
                padding: 0.5rem 1rem;
                font-size: 0.875rem;
                color: var(--text-secondary);
            }
            
            .stats-item {
                display: flex;
                align-items: center;
                gap: 0.25rem;
            }
            
            .danmaku-item {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                line-height: 1.2;
                user-select: none;
            }
            
            @media (max-width: 768px) {
                .danmaku-input-area {
                    padding: 0.75rem;
                    gap: 0.5rem;
                }
                
                .danmaku-controls {
                    gap: 0.25rem;
                }
                
                .danmaku-toggle-btn,
                .danmaku-clear-btn,
                .danmaku-settings-btn {
                    width: 36px;
                    height: 36px;
                    padding: 0.375rem;
                }
                
                .danmaku-input-group {
                    gap: 0.25rem;
                }
                
                .danmaku-input {
                    padding: 0.625rem 0.75rem;
                    font-size: 0.8125rem;
                }
                
                .danmaku-send-btn {
                    padding: 0.625rem 0.75rem;
                    font-size: 0.8125rem;
                }
                
                .danmaku-send-btn span {
                    display: none;
                }
                
                .danmaku-settings-panel {
                    right: 0.5rem;
                    left: 0.5rem;
                    width: auto;
                    max-width: none;
                }
                
                .danmaku-stats {
                    top: 0.5rem;
                    right: 0.5rem;
                    padding: 0.375rem 0.75rem;
                    font-size: 0.8125rem;
                }
            }
            
            @media (max-width: 480px) {
                .danmaku-input-area {
                    flex-direction: column;
                    height: auto;
                    padding: 0.75rem;
                }
                
                .danmaku-controls {
                    width: 100%;
                    justify-content: space-between;
                }
                
                .danmaku-input-group {
                    width: 100%;
                }
                
                .danmaku-screen {
                    bottom: 120px; /* 调整底部距离 */
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 销毁组件
     */
    destroy() {
        console.log('ℹ️ 弹幕组件销毁');
        
        // 停止动画和清理
        this.stopAnimation();
        this.stopCleanup();
        
        // 清除所有弹幕
        this.clearAllDanmaku();
        
        // 移除事件监听器
        window.removeEventListener('resize', this.initializeChannels);
        
        // 移除样式
        const style = document.querySelector('style[data-danmaku-styles]');
        if (style) {
            style.remove();
        }
        
        // 保存用户设置
        this.saveUserSettings();
    }
}

export default Danmaku;