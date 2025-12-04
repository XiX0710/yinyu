// 弹幕组件
class DanmakuComponent {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = null;
        this.danmakuContainer = null;
        this.inputContainer = null;
        this.danmakuInput = null;
        this.sendButton = null;
        this.roomId = null;
        this.isInitialized = false;
        this.maxDanmakuQueue = 100; // 最大弹幕队列长度
        this.danmakuQueue = [];
        this.isSending = false;
        this.sendCooldown = 2000; // 发送冷却时间（毫秒）
        this.lastSendTime = 0;
    }

    /**
     * 初始化弹幕组件
     * @param {string} roomId 房间ID
     * @returns {Promise<boolean>} 初始化是否成功
     */
    async init(roomId) {
        try {
            // 验证参数
            if (!roomId) {
                throw new Error('房间ID不能为空');
            }
            
            // 验证DOM元素是否存在
            this.container = document.getElementById(this.containerId);
            if (!this.container) {
                throw new Error(`弹幕容器元素不存在: ${this.containerId}`);
            }
            
            // 验证DanmakuService是否已初始化
            if (!globalThis.DanmakuService) {
                throw new Error('弹幕服务未初始化');
            }
            
            // 验证AuthService是否已初始化
            if (!globalThis.AuthService) {
                throw new Error('认证服务未初始化');
            }
            
            this.roomId = roomId;
            
            // 创建弹幕容器和输入区域
            this.createDanmakuElements();
            
            // 绑定事件监听器
            this.bindEventListeners();
            
            // 注册弹幕服务事件
            this.registerDanmakuEvents();
            
            // 加入弹幕房间
            const joined = DanmakuService.joinDanmakuRoom(roomId);
            if (!joined) {
                throw new Error(`无法加入弹幕房间: ${roomId}`);
            }
            
            this.isInitialized = true;
            console.log('弹幕组件初始化成功');
            return true;
        } catch (error) {
            console.error('弹幕组件初始化失败:', error);
            this.showErrorMessage(`弹幕初始化失败: ${error.message}`);
            return false;
        }
    }

    /**
     * 创建弹幕DOM元素
     */
    createDanmakuElements() {
        // 清空容器
        this.container.innerHTML = '';
        
        // 创建弹幕显示区域
        this.danmakuContainer = document.createElement('div');
        this.danmakuContainer.className = 'danmaku-container';
        this.danmakuContainer.id = `${this.containerId}-display`;
        
        // 创建输入区域容器
        this.inputContainer = document.createElement('div');
        this.inputContainer.className = 'danmaku-input-container';
        
        // 创建弹幕输入框
        this.danmakuInput = document.createElement('input');
        this.danmakuInput.type = 'text';
        this.danmakuInput.placeholder = '发送弹幕...';
        this.danmakuInput.className = 'danmaku-input';
        this.danmakuInput.maxLength = 50;
        
        // 创建发送按钮
        this.sendButton = document.createElement('button');
        this.sendButton.className = 'danmaku-send-btn btn btn-primary';
        this.sendButton.textContent = '发送';
        
        // 组合元素
        this.inputContainer.appendChild(this.danmakuInput);
        this.inputContainer.appendChild(this.sendButton);
        
        this.container.appendChild(this.danmakuContainer);
        this.container.appendChild(this.inputContainer);
        
        // 应用样式
        this.applyStyles();
    }

    /**
     * 应用样式
     */
    applyStyles() {
        // 弹幕容器样式
        Object.assign(this.danmakuContainer.style, {
            position: 'relative',
            width: '100%',
            height: '300px',
            background: 'rgba(0, 0, 0, 0.2)',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            marginBottom: '12px',
            fontSize: '0', // 防止inline-block元素间距问题
        });
        
        // 输入容器样式
        Object.assign(this.inputContainer.style, {
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
        });
        
        // 输入框样式
        Object.assign(this.danmakuInput.style, {
            flex: 1,
            padding: '10px 16px',
            fontSize: '14px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '20px',
            color: '#FFFFFF',
            outline: 'none',
            transition: 'all 0.3s ease',
        });
        
        // 输入框焦点样式
        this.danmakuInput.addEventListener('focus', () => {
            Object.assign(this.danmakuInput.style, {
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                borderColor: '#4ECDC4',
            });
        });
        
        // 输入框失焦样式
        this.danmakuInput.addEventListener('blur', () => {
            Object.assign(this.danmakuInput.style, {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderColor: 'rgba(255, 255, 255, 0.2)',
            });
        });
        
        // 发送按钮样式
        Object.assign(this.sendButton.style, {
            padding: '10px 24px',
            fontSize: '14px',
            fontWeight: '600',
            backgroundColor: '#4ECDC4',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '20px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            minWidth: '80px',
        });
        
        // 发送按钮悬停样式
        this.sendButton.addEventListener('mouseenter', () => {
            if (!this.sendButton.disabled) {
                Object.assign(this.sendButton.style, {
                    backgroundColor: '#45B7D1',
                    transform: 'translateY(-1px)',
                });
            }
        });
        
        // 发送按钮离开样式
        this.sendButton.addEventListener('mouseleave', () => {
            if (!this.sendButton.disabled) {
                Object.assign(this.sendButton.style, {
                    backgroundColor: '#4ECDC4',
                    transform: 'translateY(0)',
                });
            }
        });
        
        // 发送按钮点击样式
        this.sendButton.addEventListener('mousedown', () => {
            if (!this.sendButton.disabled) {
                Object.assign(this.sendButton.style, {
                    transform: 'translateY(0)',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                });
            }
        });
        
        this.sendButton.addEventListener('mouseup', () => {
            if (!this.sendButton.disabled) {
                Object.assign(this.sendButton.style, {
                    boxShadow: 'none',
                });
            }
        });
        
        // 添加弹幕动画样式
        this.addDanmakuAnimationStyle();
    }

    /**
     * 添加弹幕动画样式
     */
    addDanmakuAnimationStyle() {
        // 检查是否已存在样式
        if (!document.getElementById('danmaku-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'danmaku-animation-styles';
            style.textContent = `
                @keyframes danmaku-move {
                    from {
                        transform: translateX(100%);
                    }
                    to {
                        transform: translateX(-100%);
                    }
                }
                
                .danmaku {
                    position: absolute;
                    white-space: nowrap;
                    padding: 4px 8px;
                    background: rgba(0, 0, 0, 0.5);
                    border-radius: 16px;
                    z-index: 10;
                    pointer-events: none;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    max-width: 50%;
                }
                
                .danmaku:hover {
                    background: rgba(0, 0, 0, 0.7);
                    transform: scale(1.05);
                    z-index: 20;
                }
                
                .danmaku-container {
                    position: relative;
                }
                
                .danmaku-input:focus {
                    box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.3);
                }
                
                .danmaku-send-btn:disabled {
                    background-color: #6c757d !important;
                    cursor: not-allowed !important;
                    opacity: 0.7;
                    transform: none !important;
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 发送按钮点击事件
        this.sendButton.addEventListener('click', () => {
            this.handleSendDanmaku();
        });
        
        // 输入框回车事件
        this.danmakuInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.handleSendDanmaku();
            }
        });
        
        // 输入框输入事件（实时验证）
        this.danmakuInput.addEventListener('input', () => {
            this.validateDanmakuInput();
        });
        
        // 窗口调整大小时重排弹幕
        window.addEventListener('resize', () => {
            this.handleResize();
        });
        
        // 容器尺寸变化时的处理
        const resizeObserver = new ResizeObserver(() => {
            this.handleResize();
        });
        resizeObserver.observe(this.container);
    }

    /**
     * 注册弹幕服务事件监听器
     */
    registerDanmakuEvents() {
        const danmakuService = DanmakuService;
        
        // 新弹幕事件
        danmakuService.on('newDanmaku', (danmaku) => {
            this.handleNewDanmaku(danmaku);
        });
        
        // 历史弹幕事件
        danmakuService.on('historyDanmaku', (danmaku) => {
            this.handleHistoryDanmaku(danmaku);
        });
        
        // 弹幕清理事件
        danmakuService.on('clearDanmakus', (data) => {
            if (data.roomId === this.roomId) {
                this.clearDanmakus();
            }
        });
    }

    /**
     * 处理发送弹幕
     */
    async handleSendDanmaku() {
        // 检查是否正在发送
        if (this.isSending) {
            return;
        }
        
        // 检查冷却时间
        const now = Date.now();
        if (now - this.lastSendTime < this.sendCooldown) {
            const remaining = Math.ceil((this.sendCooldown - (now - this.lastSendTime)) / 1000);
            this.showErrorMessage(`发送太频繁，请稍后${remaining}秒再试`);
            return;
        }
        
        // 获取输入内容
        const content = this.danmakuInput.value.trim();
        
        // 验证输入内容
        if (!content) {
            this.showErrorMessage('请输入弹幕内容');
            return;
        }
        
        // 验证内容长度
        if (content.length > 50) {
            this.showErrorMessage('弹幕内容不能超过50个字符');
            return;
        }
        
        // 验证用户状态
        const currentUser = AuthService.getCurrentUser();
        if (!currentUser) {
            this.showErrorMessage('用户未登录');
            return;
        }
        
        try {
            this.isSending = true;
            this.sendButton.disabled = true;
            this.sendButton.textContent = '发送中...';
            
            // 发送弹幕
            const success = DanmakuService.sendDanmaku(
                this.roomId,
                DanmakuService.currentTime || 0,
                content
            );
            
            if (success) {
                // 清空输入框
                this.danmakuInput.value = '';
                this.lastSendTime = now;
                
                // 显示成功消息
                this.showSuccessMessage('弹幕发送成功！');
                
                // 设置冷却
                this.setSendCooldown();
            } else {
                this.showErrorMessage('弹幕发送失败，请重试');
            }
        } catch (error) {
            console.error('发送弹幕错误:', error);
            this.showErrorMessage('发送失败，请稍后重试');
        } finally {
            this.isSending = false;
            this.sendButton.textContent = '发送';
        }
    }

    /**
     * 设置发送冷却
     */
    setSendCooldown() {
        this.sendButton.disabled = true;
        let remaining = this.sendCooldown / 1000;
        
        this.sendButton.textContent = `${remaining}s`;
        
        const interval = setInterval(() => {
            remaining--;
            this.sendButton.textContent = `${remaining}s`;
            
            if (remaining <= 0) {
                clearInterval(interval);
                this.sendButton.disabled = false;
                this.sendButton.textContent = '发送';
            }
        }, 1000);
    }

    /**
     * 处理新弹幕
     * @param {Object} danmaku 弹幕对象
     */
    handleNewDanmaku(danmaku) {
        this.displayDanmaku(danmaku);
    }

    /**
     * 处理历史弹幕
     * @param {Object} danmaku 弹幕对象
     */
    handleHistoryDanmaku(danmaku) {
        // 历史弹幕延迟显示，避免一起出现太多
        setTimeout(() => {
            this.displayDanmaku(danmaku);
        }, Math.random() * 500);
    }

    /**
     * 显示弹幕
     * @param {Object} danmaku 弹幕对象
     */
    displayDanmaku(danmaku) {
        if (!this.danmakuContainer || !danmaku) {
            return;
        }
        
        // 添加到队列
        this.danmakuQueue.push(danmaku);
        
        // 限制队列长度
        if (this.danmakuQueue.length > this.maxDanmakuQueue) {
            this.danmakuQueue.shift();
        }
        
        // 创建弹幕DOM元素
        this.createDanmakuElement(danmaku);
    }

    /**
     * 创建弹幕DOM元素
     * @param {Object} danmaku 弹幕对象
     */
    createDanmakuElement(danmaku) {
        // 检查弹幕容器是否存在
        if (!this.danmakuContainer) {
            return;
        }
        
        const danmakuEl = document.createElement('div');
        danmakuEl.className = 'danmaku';
        
        // 设置弹幕样式
        danmakuEl.style.color = danmaku.color || '#FFFFFF';
        danmakuEl.style.fontSize = '14px';
        
        // 设置内容
        danmakuEl.innerHTML = `
            <span style="font-weight: bold; margin-right: 6px;">${this.escapeHtml(danmaku.displayName)}:</span>
            <span>${this.escapeHtml(danmaku.content)}</span>
        `;
        
        // 随机垂直位置
        const containerHeight = this.danmakuContainer.clientHeight;
        const danmakuHeight = 30;
        const maxTop = Math.max(0, containerHeight - danmakuHeight);
        const top = Math.floor(Math.random() * maxTop);
        danmakuEl.style.top = `${top}px`;
        
        // 根据内容长度计算动画持续时间
        const contentLength = danmaku.content.length;
        const baseDuration = 8;
        const extraDuration = Math.min(contentLength * 0.1, 5);
        const duration = baseDuration + extraDuration;
        
        // 应用动画
        danmakuEl.style.animation = `danmaku-move ${duration}s linear forwards`;
        
        // 添加到容器
        this.danmakuContainer.appendChild(danmakuEl);
        
        // 设置弹幕元素的移除
        setTimeout(() => {
            try {
                if (this.danmakuContainer && this.danmakuContainer.contains(danmakuEl)) {
                    this.danmakuContainer.removeChild(danmakuEl);
                    // 从队列中移除
                    const index = this.danmakuQueue.indexOf(danmaku);
                    if (index > -1) {
                        this.danmakuQueue.splice(index, 1);
                    }
                }
            } catch (error) {
                console.error('移除弹幕元素错误:', error);
            }
        }, duration * 1000);
    }

    /**
     * 验证弹幕输入
     */
    validateDanmakuInput() {
        const value = this.danmakuInput.value.trim();
        
        // 检查内容长度
        if (value.length > 50) {
            this.danmakuInput.value = value.substring(0, 50);
            this.showErrorMessage('弹幕内容不能超过50个字符');
        }
    }

    /**
     * 处理窗口调整
     */
    handleResize() {
        // 可以在这里添加重排弹幕的逻辑
        console.log('弹幕容器尺寸变化');
    }

    /**
     * 清空所有弹幕
     */
    clearDanmakus() {
        if (this.danmakuContainer) {
            this.danmakuContainer.innerHTML = '';
            this.danmakuQueue = [];
        }
    }

    /**
     * 显示错误消息
     * @param {string} message 错误消息
     */
    showErrorMessage(message) {
        this.showNotification(message, 'error');
    }

    /**
     * 显示成功消息
     * @param {string} message 成功消息
     */
    showSuccessMessage(message) {
        this.showNotification(message, 'success');
    }

    /**
     * 显示通知消息
     * @param {string} message 消息内容
     * @param {string} type 消息类型
     */
    showNotification(message, type = 'info') {
        // 检查是否已存在通知容器
        let notificationContainer = document.getElementById('danmaku-notifications');
        if (!notificationContainer) {
            notificationContainer = document.createElement('div');
            notificationContainer.id = 'danmaku-notifications';
            notificationContainer.style.position = 'fixed';
            notificationContainer.style.top = '20px';
            notificationContainer.style.right = '20px';
            notificationContainer.style.zIndex = '1000';
            notificationContainer.style.display = 'flex';
            notificationContainer.style.flexDirection = 'column';
            notificationContainer.style.gap = '10px';
            document.body.appendChild(notificationContainer);
        }
        
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `danmaku-notification notification-${type}`;
        
        // 设置样式
        const bgColors = {
            success: '#28a745',
            error: '#dc3545',
            info: '#17a2b8'
        };
        
        Object.assign(notification.style, {
            backgroundColor: bgColors[type] || bgColors.info,
            color: '#FFFFFF',
            padding: '10px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            transform: 'translateX(100%)',
            opacity: '0',
            transition: 'all 0.3s ease',
            position: 'relative',
            maxWidth: '300px',
        });
        
        // 设置内容
        notification.textContent = message;
        
        // 添加到容器
        notificationContainer.appendChild(notification);
        
        // 显示动画
        setTimeout(() => {
            Object.assign(notification.style, {
                transform: 'translateX(0)',
                opacity: '1',
            });
        }, 10);
        
        // 自动移除
        setTimeout(() => {
            Object.assign(notification.style, {
                transform: 'translateX(100%)',
                opacity: '0',
            });
            
            setTimeout(() => {
                if (notificationContainer.contains(notification)) {
                    notificationContainer.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    /**
     * 转义HTML特殊字符
     * @param {string} text 原始文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 设置播放状态
     * @param {boolean} isPlaying 是否播放中
     */
    setPlayingState(isPlaying) {
        if (DanmakuService) {
            if (isPlaying) {
                DanmakuService.resumePlayback();
            } else {
                DanmakuService.pausePlayback();
            }
        }
    }

    /**
     * 设置播放时间
     * @param {number} time 时间（秒）
     */
    setPlaybackTime(time) {
        if (DanmakuService) {
            DanmakuService.setPlaybackTime(time);
        }
    }

    /**
     * 销毁组件
     */
    destroy() {
        if (this.danmakuService) {
            // 移除事件监听器
            this.danmakuService.off('newDanmaku', this.handleNewDanmaku);
            this.danmakuService.off('historyDanmaku', this.handleHistoryDanmaku);
            this.danmakuService.off('clearDanmakus', this.clearDanmakus);
        }
        
        // 清空容器
        if (this.container) {
            this.container.innerHTML = '';
        }
        
        // 清理变量
        this.danmakuContainer = null;
        this.inputContainer = null;
        this.danmakuInput = null;
        this.sendButton = null;
        this.danmakuQueue = [];
        this.isInitialized = false;
        
        console.log('弹幕组件已销毁');
    }

    /**
     * 检查组件是否初始化
     * @returns {boolean} 是否初始化
     */
    isInit() {
        return this.isInitialized;
    }

    /**
     * 获取当前房间ID
     * @returns {string} 房间ID
     */
    getRoomId() {
        return this.roomId;
    }
}

// 导出类
export { DanmakuComponent };
export default DanmakuComponent;