// 弹幕同步服务
class DanmakuService {
    constructor() {
        this.listeners = new Map(); // 事件监听器
        this.activeRooms = new Set(); // 当前活跃的房间
        this.danmakuColors = [
            '#FFFFFF', '#FF6B6B', '#4ECDC4', '#45B7D1', 
            '#FFA5A5', '#98D8C8', '#F7DC6F', '#BB8FCE',
            '#85C1E9', '#F8B739', '#A2D9CE', '#F1948A'
        ]; // 弹幕颜色池
        this.currentRoomId = null;
        this.isPlaying = false;
        this.currentTime = 0; // 当前播放时间（秒）
        this.playbackInterval = null;
    }

    /**
     * 初始化弹幕服务
     */
    async init() {
        try {
            console.log('弹幕服务初始化中...');
            
            // 验证RoomManager是否已初始化
            if (!globalThis.RoomManager) {
                throw new Error('房间管理器未初始化');
            }
            
            // 验证AuthService是否已初始化
            if (!globalThis.AuthService) {
                throw new Error('认证服务未初始化');
            }
            
            console.log('弹幕服务初始化完成');
        } catch (error) {
            console.error('弹幕服务初始化失败:', error);
            throw error;
        }
    }

    /**
     * 加入弹幕房间
     * @param {string} roomId 房间ID
     */
    joinDanmakuRoom(roomId) {
        if (!roomId) {
            console.error('房间ID不能为空');
            return false;
        }

        // 如果已经在房间中，先离开
        if (this.currentRoomId && this.currentRoomId !== roomId) {
            this.leaveDanmakuRoom();
        }

        // 验证房间是否存在
        const room = RoomManager.getRoom(roomId);
        if (!room) {
            console.error('房间不存在:', roomId);
            return false;
        }

        this.currentRoomId = roomId;
        this.activeRooms.add(roomId);
        
        console.log(`加入弹幕房间: ${roomId}`);
        
        // 触发房间加入事件
        this.emit('roomJoined', { roomId });
        
        // 推送历史弹幕
        this.pushHistoryDanmakus(roomId);
        
        return true;
    }

    /**
     * 离开弹幕房间
     */
    leaveDanmakuRoom() {
        if (!this.currentRoomId) {
            return;
        }

        const roomId = this.currentRoomId;
        this.activeRooms.delete(roomId);
        this.currentRoomId = null;
        this.stopPlayback();
        
        console.log(`离开弹幕房间: ${roomId}`);
        
        // 触发房间离开事件
        this.emit('roomLeft', { roomId });
    }

    /**
     * 发送弹幕
     * @param {string} roomId 房间ID
     * @param {number} timestamp 弹幕时间戳（秒）
     * @param {string} content 弹幕内容
     * @returns {boolean} 是否发送成功
     */
    sendDanmaku(roomId, timestamp, content) {
        if (!roomId || !content) {
            console.error('房间ID和弹幕内容不能为空');
            return false;
        }

        // 验证房间是否存在
        const room = RoomManager.getRoom(roomId);
        if (!room) {
            console.error('房间不存在:', roomId);
            return false;
        }

        // 获取当前用户
        const currentUser = AuthService.getCurrentUser();
        if (!currentUser) {
            console.error('用户未登录');
            return false;
        }

        // 验证内容长度
        if (content.length > 50) {
            console.error('弹幕内容过长');
            return false;
        }

        // 创建弹幕数据
        const danmakuData = {
            roomId,
            userId: currentUser.userId,
            timestamp_sec: timestamp || this.currentTime,
            content: content.trim()
        };

        // 通过RoomManager存储弹幕
        const success = RoomManager.addDanmaku(roomId, danmakuData);
        
        if (success) {
            // 获取完整的弹幕对象
            const fullDanmaku = {
                ...danmakuData,
                danmakuId: this.generateDanmakuId(),
                displayName: currentUser.displayName,
                sentAt: new Date(),
                color: this.getRandomDanmakuColor()
            };

            // 模拟广播弹幕
            this.broadcastDanmaku(roomId, fullDanmaku);
            
            console.log(`发送弹幕成功: ${content}`);
            return true;
        }

        return false;
    }

    /**
     * 广播弹幕到房间
     * @param {string} roomId 房间ID
     * @param {Object} danmaku 弹幕对象
     */
    broadcastDanmaku(roomId, danmaku) {
        if (!this.activeRooms.has(roomId)) {
            return;
        }

        // 模拟网络延迟
        setTimeout(() => {
            // 触发弹幕接收事件
            this.emit('newDanmaku', danmaku);
            
            console.log(`广播弹幕到房间 ${roomId}: ${danmaku.content}`);
        }, 100 + Math.random() * 300);
    }

    /**
     * 推送历史弹幕
     * @param {string} roomId 房间ID
     */
    pushHistoryDanmakus(roomId) {
        const room = RoomManager.getRoom(roomId);
        if (!room) return;

        const danmakus = room.danmakus;
        const currentUser = AuthService.getCurrentUser();

        // 为历史弹幕添加显示信息并推送
        danmakus.forEach((danmaku, index) => {
            // 错开推送时间，避免一次性推送太多
            setTimeout(() => {
                const displayDanmaku = {
                    ...danmaku,
                    displayName: danmaku.userId === currentUser?.userId 
                        ? currentUser.displayName 
                        : `游客${danmaku.userId.slice(-4)}`,
                    color: this.getDanmakuColorByUserId(danmaku.userId)
                };
                
                this.emit('historyDanmaku', displayDanmaku);
            }, index * 50);
        });
    }

    /**
     * 开始播放，自动显示时间对齐的弹幕
     * @param {number} startTime 开始时间（秒）
     */
    startPlayback(startTime = 0) {
        this.stopPlayback(); // 先停止之前的播放
        
        this.isPlaying = true;
        this.currentTime = startTime;
        
        // 启动播放定时器
        this.playbackInterval = setInterval(() => {
            if (!this.isPlaying) return;
            
            this.currentTime += 0.1; // 每100ms更新一次
            
            // 检查是否有需要显示的弹幕
            if (this.currentRoomId) {
                this.checkTimeAlignedDanmakus();
            }
        }, 100);
        
        console.log('弹幕播放开始，起始时间:', startTime);
    }

    /**
     * 停止播放
     */
    stopPlayback() {
        this.isPlaying = false;
        
        if (this.playbackInterval) {
            clearInterval(this.playbackInterval);
            this.playbackInterval = null;
        }
        
        console.log('弹幕播放停止');
    }

    /**
     * 暂停播放
     */
    pausePlayback() {
        this.isPlaying = false;
        console.log('弹幕播放暂停');
    }

    /**
     * 恢复播放
     */
    resumePlayback() {
        this.isPlaying = true;
        console.log('弹幕播放恢复');
    }

    /**
     * 设置播放时间
     * @param {number} time 时间（秒）
     */
    setPlaybackTime(time) {
        this.currentTime = Math.max(0, time);
        console.log('设置弹幕播放时间:', time);
    }

    /**
     * 检查时间对齐的弹幕
     */
    checkTimeAlignedDanmakus() {
        if (!this.currentRoomId) return;

        const room = RoomManager.getRoom(this.currentRoomId);
        if (!room) return;

        // 查找应该在当前时间显示的弹幕
        const currentTimeRounded = Math.round(this.currentTime * 10) / 10;
        room.danmakus.forEach(danmaku => {
            // 检查弹幕时间戳是否接近当前播放时间（±0.5秒）
            if (Math.abs(danmaku.timestamp_sec - currentTimeRounded) < 0.5) {
                // 检查是否已经显示过
                if (!danmaku._displayed) {
                    danmaku._displayed = true;
                    const currentUser = AuthService.getCurrentUser();
                    
                    const displayDanmaku = {
                        ...danmaku,
                        displayName: danmaku.userId === currentUser?.userId 
                            ? currentUser.displayName 
                            : `游客${danmaku.userId.slice(-4)}`,
                        color: this.getDanmakuColorByUserId(danmaku.userId)
                    };
                    
                    this.emit('timedDanmaku', displayDanmaku);
                }
            }
        });
    }

    /**
     * 生成唯一的弹幕ID
     * @returns {string} 弹幕ID
     */
    generateDanmakuId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 9);
        return `danmaku_${timestamp}_${random}`;
    }

    /**
     * 获取随机弹幕颜色
     * @returns {string} 颜色值
     */
    getRandomDanmakuColor() {
        const randomIndex = Math.floor(Math.random() * this.danmakuColors.length);
        return this.danmakuColors[randomIndex];
    }

    /**
     * 根据用户ID获取固定的弹幕颜色
     * @param {string} userId 用户ID
     * @returns {string} 颜色值
     */
    getDanmakuColorByUserId(userId) {
        // 根据用户ID生成固定的颜色索引
        let hash = 0;
        for (let i = 0; i < userId.length; i++) {
            hash = userId.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % this.danmakuColors.length;
        return this.danmakuColors[index];
    }

    /**
     * 添加事件监听器
     * @param {string} event 事件名
     * @param {Function} callback 回调函数
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);
    }

    /**
     * 移除事件监听器
     * @param {string} event 事件名
     * @param {Function} callback 回调函数
     */
    off(event, callback) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).delete(callback);
        }
    }

    /**
     * 触发事件
     * @param {string} event 事件名
     * @param {any} data 事件数据
     */
    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`弹幕事件处理器错误 (${event}):`, error);
                }
            });
        }
    }

    /**
     * 清空房间的弹幕显示
     * @param {string} roomId 房间ID
     */
    clearDanmakus(roomId) {
        this.emit('clearDanmakus', { roomId });
        console.log(`清空房间弹幕: ${roomId}`);
    }

    /**
     * 创建弹幕DOM元素
     * @param {Object} danmaku 弹幕对象
     * @param {HTMLElement} container 容器元素
     */
    createDanmakuElement(danmaku, container) {
        const danmakuEl = document.createElement('div');
        
        // 设置弹幕样式
        danmakuEl.className = 'danmaku';
        danmakuEl.style.color = danmaku.color || '#FFFFFF';
        danmakuEl.style.fontSize = '16px';
        danmakuEl.style.fontWeight = '500';
        
        // 设置内容（用户名 + 弹幕内容）
        danmakuEl.innerHTML = `
            <span style="font-weight: bold; margin-right: 8px;">${danmaku.displayName}:</span>
            <span>${this.escapeHtml(danmaku.content)}</span>
        `;
        
        // 随机垂直位置
        const containerHeight = container.clientHeight;
        const danmakuHeight = 30; // 估计的弹幕高度
        const maxTop = containerHeight - danmakuHeight;
        const top = Math.max(10, Math.floor(Math.random() * maxTop));
        danmakuEl.style.top = `${top}px`;
        
        // 动画持续时间（根据内容长度调整）
        const duration = 8 + (danmaku.content.length * 0.1);
        danmakuEl.style.animation = `danmaku-move ${duration}s linear forwards`;
        
        // 添加到容器
        container.appendChild(danmakuEl);
        
        // 动画结束后移除元素
        setTimeout(() => {
            if (container.contains(danmakuEl)) {
                container.removeChild(danmakuEl);
            }
        }, duration * 1000);
    }

    /**
     * 转义HTML特殊字符
     * @param {string} text 原始文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    /**
     * 销毁弹幕服务
     */
    destroy() {
        this.stopPlayback();
        this.leaveDanmakuRoom();
        this.listeners.clear();
        this.activeRooms.clear();
        console.log('弹幕服务已销毁');
    }
}

// 创建并导出单例实例
const DanmakuServiceInstance = new DanmakuService();

// 暴露到全局
globalThis.DanmakuService = DanmakuServiceInstance;

// 导出类
export { DanmakuService };
export default DanmakuServiceInstance;