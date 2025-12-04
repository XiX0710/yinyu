// 房间详情页面组件
class RoomDetailPage {
    constructor(pageId) {
        this.pageId = pageId;
        this.pageContainer = null;
        this.roomId = null;
        this.roomData = null;
        this.isJoined = false;
        this.currentUser = null;
        this.danmakuComponent = null;
        this.player = null;
        this.membersList = null;
        this.messageInput = null;
        this.sendButton = null;
        this.leaveButton = null;
        this.roomSettingsButton = null;
        this.shareButton = null;
        this.isLoading = false;
        this.errorMessage = null;
        this.notificationContainer = null;
        this.roomInfoContainer = null;
        this.playerContainer = null;
        this.danmakuContainer = null;
        this.membersContainer = null;
        this.chatContainer = null;
        this.messageContainer = null;
        this.messageInputContainer = null;
    }

    /**
     * 初始化房间详情页面
     * @param {string} roomId 房间ID
     * @returns {Promise<boolean>} 初始化是否成功
     */
    async init(roomId) {
        try {
            this.roomId = roomId;
            
            // 验证页面容器是否存在
            this.pageContainer = document.getElementById(this.pageId);
            if (!this.pageContainer) {
                throw new Error(`页面容器不存在: ${this.pageId}`);
            }
            
            // 验证必要的服务是否已初始化
            if (!globalThis.RoomManager) {
                throw new Error('房间管理器未初始化');
            }
            
            if (!globalThis.AuthService) {
                throw new Error('认证服务未初始化');
            }
            
            if (!globalThis.DanmakuService) {
                throw new Error('弹幕服务未初始化');
            }
            
            if (!globalThis.App) {
                throw new Error('应用实例未初始化');
            }
            
            // 获取当前用户
            this.currentUser = AuthService.getCurrentUser();
            if (!this.currentUser) {
                throw new Error('用户未登录');
            }
            
            // 加载房间数据
            await this.loadRoomData();
            
            // 创建页面元素
            this.createPageElements();
            
            // 绑定事件监听器
            this.bindEventListeners();
            
            // 初始化弹幕组件
            await this.initDanmakuComponent();
            
            // 初始化音乐播放器
            await this.initMusicPlayer();
            
            // 加入房间
            await this.joinRoom();
            
            // 开始监听房间更新
            this.startRoomUpdateListener();
            
            console.log('房间详情页面初始化成功');
            return true;
        } catch (error) {
            console.error('房间详情页面初始化失败:', error);
            this.showError(`初始化失败: ${error.message}`);
            return false;
        }
    }

    /**
     * 加载房间数据
     */
    async loadRoomData() {
        try {
            this.setLoading(true);
            
            // 获取房间数据
            this.roomData = RoomManager.getRoom(this.roomId);
            
            if (!this.roomData) {
                throw new Error('房间不存在');
            }
            
            // 检查用户是否已在房间中
            this.isJoined = RoomManager.isUserInRoom(this.roomId, this.currentUser.userId);
            
            console.log('房间数据加载成功:', this.roomData);
        } catch (error) {
            console.error('加载房间数据失败:', error);
            throw error;
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * 创建页面元素
     */
    createPageElements() {
        // 清空页面容器
        this.pageContainer.innerHTML = '';
        
        // 设置页面样式
        this.pageContainer.className = 'room-detail-page';
        
        // 页面结构
        const pageStructure = `
            <div class="room-detail-container">
                <!-- 页面头部 -->
                <div class="room-header">
                    <div class="room-header-left">
                        <button id="back-button" class="back-button">
                            <i class="fas fa-arrow-left"></i>
                        </button>
                        <div class="room-info">
                            <h1 class="room-title">${this.escapeHtml(this.roomData.roomName)}</h1>
                            <p class="room-description">${this.escapeHtml(this.roomData.description || '暂无描述')}</p>
                            <div class="room-meta">
                                <span class="room-creator">
                                    <i class="fas fa-user"></i>
                                    ${this.escapeHtml(this.roomData.creatorName || '匿名用户')}
                                </span>
                                <span class="room-members-count">
                                    <i class="fas fa-users"></i>
                                    <span id="members-count">${this.roomData.members ? this.roomData.members.length : 0}</span>人
                                </span>
                                <span class="room-status ${this.roomData.isActive ? 'active' : 'inactive'}">
                                    <i class="fas fa-circle"></i>
                                    ${this.roomData.isActive ? '活跃' : '空闲'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="room-header-right">
                        <button id="share-room" class="header-button" title="分享房间">
                            <i class="fas fa-share-alt"></i>
                        </button>
                        <button id="room-settings" class="header-button" title="房间设置">
                            <i class="fas fa-cog"></i>
                        </button>
                        <button id="leave-room" class="header-button leave-button" title="离开房间">
                            <i class="fas fa-sign-out-alt"></i>
                        </button>
                    </div>
                </div>
                
                <!-- 主要内容区域 -->
                <div class="room-main-content">
                    <!-- 左侧：播放器和弹幕 -->
                    <div class="room-left-panel">
                        <!-- 音乐播放器 -->
                        <div id="player-container" class="player-container">
                            <div class="player-placeholder">
                                <i class="fas fa-music"></i>
                                <h3>音乐播放器</h3>
                                <p>正在加载播放器...</p>
                            </div>
                        </div>
                        
                        <!-- 弹幕容器 -->
                        <div id="danmaku-container" class="danmaku-container">
                            <div class="danmaku-header">
                                <h3>弹幕互动</h3>
                                <div class="danmaku-controls">
                                    <button id="toggle-danmaku" class="control-button active" title="显示/隐藏弹幕">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button id="clear-danmaku" class="control-button" title="清空弹幕">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                    <button id="danmaku-settings" class="control-button" title="弹幕设置">
                                        <i class="fas fa-cog"></i>
                                    </button>
                                </div>
                            </div>
                            <div id="danmaku-display" class="danmaku-display">
                                <!-- 弹幕将在这里显示 -->
                            </div>
                            <div class="danmaku-input-container">
                                <input 
                                    type="text" 
                                    id="danmaku-input" 
                                    placeholder="发送弹幕，分享您的想法..."
                                    maxlength="100"
                                >
                                <button id="send-danmaku" class="send-button">
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 右侧：成员列表和聊天 -->
                    <div class="room-right-panel">
                        <!-- 成员列表 -->
                        <div id="members-container" class="members-container">
                            <div class="members-header">
                                <h3>房间成员</h3>
                                <span class="members-count">(${this.roomData.members ? this.roomData.members.length : 0})</span>
                            </div>
                            <div id="members-list" class="members-list">
                                <!-- 成员列表将在这里显示 -->
                            </div>
                        </div>
                        
                        <!-- 聊天区域 -->
                        <div id="chat-container" class="chat-container">
                            <div class="chat-header">
                                <h3>房间聊天</h3>
                                <div class="chat-controls">
                                    <button id="clear-chat" class="control-button" title="清空聊天记录">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                            <div id="message-container" class="message-container">
                                <!-- 聊天消息将在这里显示 -->
                            </div>
                            <div class="message-input-container">
                                <input 
                                    type="text" 
                                    id="message-input" 
                                    placeholder="输入消息..."
                                    maxlength="200"
                                >
                                <button id="send-message" class="send-button">
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- 加载状态 -->
                <div id="loading-indicator" class="loading-indicator">
                    <div class="loading-spinner"></div>
                    <p>正在加载房间...</p>
                </div>
                
                <!-- 错误提示 -->
                <div id="error-message" class="error-message" style="display: none;">
                    <i class="fas fa-exclamation-circle"></i>
                    <p></p>
                </div>
            </div>
        `;
        
        // 设置页面内容
        this.pageContainer.innerHTML = pageStructure;
        
        // 获取DOM引用
        this.roomInfoContainer = document.querySelector('.room-info');
        this.playerContainer = document.getElementById('player-container');
        this.danmakuContainer = document.getElementById('danmaku-container');
        this.membersContainer = document.getElementById('members-container');
        this.chatContainer = document.getElementById('chat-container');
        this.messageContainer = document.getElementById('message-container');
        this.messageInputContainer = document.querySelector('.message-input-container');
        this.messageInput = document.getElementById('message-input');
        this.sendButton = document.getElementById('send-message');
        this.leaveButton = document.getElementById('leave-room');
        this.roomSettingsButton = document.getElementById('room-settings');
        this.shareButton = document.getElementById('share-room');
        
        // 应用样式
        this.applyStyles();
    }

    /**
     * 应用页面样式
     */
    applyStyles() {
        // 检查是否已存在样式
        if (!document.getElementById('room-detail-styles')) {
            const style = document.createElement('style');
            style.id = 'room-detail-styles';
            style.textContent = `
                /* 房间详情页面样式 */
                .room-detail-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    color: #ffffff;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    overflow: hidden;
                }
                
                .room-detail-container {
                    height: 100vh;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                }
                
                /* 页面头部 */
                .room-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px 24px;
                    background: rgba(255, 255, 255, 0.05);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(10px);
                    position: relative;
                    z-index: 10;
                }
                
                .room-header-left {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    flex: 1;
                }
                
                .room-header-right {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                
                .back-button {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    color: #ffffff;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .back-button:hover {
                    background: rgba(255, 255, 255, 0.15);
                    border-color: #4ECDC4;
                    transform: translateX(-2px);
                }
                
                .room-info {
                    flex: 1;
                    min-width: 0;
                }
                
                .room-title {
                    font-size: 20px;
                    font-weight: 600;
                    margin: 0 0 4px 0;
                    color: #ffffff;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                
                .room-description {
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.7);
                    margin: 0 0 8px 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                
                .room-meta {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.6);
                }
                
                .room-meta span {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }
                
                .room-status {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    padding: 4px 8px;
                    border-radius: 12px;
                    font-size: 11px;
                    font-weight: 500;
                }
                
                .room-status.active {
                    background: rgba(40, 167, 69, 0.2);
                    color: #28a745;
                }
                
                .room-status.inactive {
                    background: rgba(108, 117, 125, 0.2);
                    color: #6c757d;
                }
                
                .header-button {
                    width: 36px;
                    height: 36px;
                    border-radius: 8px;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    color: rgba(255, 255, 255, 0.8);
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .header-button:hover {
                    background: rgba(255, 255, 255, 0.15);
                    color: #ffffff;
                    border-color: #4ECDC4;
                }
                
                .header-button.leave-button:hover {
                    background: rgba(220, 53, 69, 0.2);
                    border-color: #dc3545;
                    color: #dc3545;
                }
                
                /* 主要内容区域 */
                .room-main-content {
                    flex: 1;
                    display: flex;
                    overflow: hidden;
                    min-height: 0;
                }
                
                .room-left-panel {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                    border-right: 1px solid rgba(255, 255, 255, 0.1);
                }
                
                .room-right-panel {
                    width: 320px;
                    display: flex;
                    flex-direction: column;
                    background: rgba(255, 255, 255, 0.02);
                    min-width: 0;
                }
                
                /* 音乐播放器 */
                .player-container {
                    height: 320px;
                    background: rgba(255, 255, 255, 0.05);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                }
                
                .player-placeholder {
                    text-align: center;
                    color: rgba(255, 255, 255, 0.6);
                }
                
                .player-placeholder i {
                    font-size: 64px;
                    margin-bottom: 16px;
                    opacity: 0.5;
                }
                
                .player-placeholder h3 {
                    margin: 0 0 8px 0;
                    font-size: 18px;
                    color: rgba(255, 255, 255, 0.8);
                }
                
                .player-placeholder p {
                    margin: 0;
                    font-size: 14px;
                }
                
                /* 弹幕容器 */
                .danmaku-container {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                    background: rgba(0, 0, 0, 0.2);
                }
                
                .danmaku-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    background: rgba(255, 255, 255, 0.05);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }
                
                .danmaku-header h3 {
                    margin: 0;
                    font-size: 16px;
                    color: #ffffff;
                }
                
                .danmaku-controls {
                    display: flex;
                    gap: 8px;
                }
                
                .control-button {
                    width: 32px;
                    height: 32px;
                    border-radius: 6px;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    color: rgba(255, 255, 255, 0.8);
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .control-button:hover {
                    background: rgba(255, 255, 255, 0.15);
                    color: #ffffff;
                }
                
                .control-button.active {
                    background: #4ECDC4;
                    color: #ffffff;
                    border-color: #4ECDC4;
                }
                
                .danmaku-display {
                    flex: 1;
                    position: relative;
                    overflow: hidden;
                    background: rgba(0, 0, 0, 0.3);
                    min-height: 200px;
                }
                
                .danmaku-input-container {
                    display: flex;
                    padding: 12px 16px;
                    background: rgba(255, 255, 255, 0.05);
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    gap: 12px;
                }
                
                .danmaku-input-container input {
                    flex: 1;
                    padding: 10px 12px;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 8px;
                    color: #ffffff;
                    font-size: 14px;
                    outline: none;
                    transition: all 0.3s ease;
                }
                
                .danmaku-input-container input::placeholder {
                    color: rgba(255, 255, 255, 0.5);
                }
                
                .danmaku-input-container input:focus {
                    border-color: #4ECDC4;
                    background: rgba(255, 255, 255, 0.15);
                    box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.2);
                }
                
                .send-button {
                    width: 40px;
                    height: 40px;
                    border-radius: 8px;
                    background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                    border: none;
                    color: #ffffff;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .send-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(78, 205, 196, 0.4);
                }
                
                .send-button:active {
                    transform: translateY(0);
                }
                
                /* 成员列表 */
                .members-container {
                    height: 200px;
                    background: rgba(255, 255, 255, 0.05);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    display: flex;
                    flex-direction: column;
                }
                
                .members-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }
                
                .members-header h3 {
                    margin: 0;
                    font-size: 16px;
                    color: #ffffff;
                }
                
                .members-count {
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 14px;
                }
                
                .members-list {
                    flex: 1;
                    overflow-y: auto;
                    padding: 8px;
                }
                
                /* 聊天区域 */
                .chat-container {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                }
                
                .chat-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    background: rgba(255, 255, 255, 0.05);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }
                
                .chat-header h3 {
                    margin: 0;
                    font-size: 16px;
                    color: #ffffff;
                }
                
                .chat-controls {
                    display: flex;
                    gap: 8px;
                }
                
                .message-container {
                    flex: 1;
                    overflow-y: auto;
                    padding: 12px 16px;
                    background: rgba(0, 0, 0, 0.2);
                }
                
                .message-input-container {
                    display: flex;
                    padding: 12px 16px;
                    background: rgba(255, 255, 255, 0.05);
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    gap: 12px;
                }
                
                .message-input-container input {
                    flex: 1;
                    padding: 10px 12px;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 8px;
                    color: #ffffff;
                    font-size: 14px;
                    outline: none;
                    transition: all 0.3s ease;
                }
                
                .message-input-container input::placeholder {
                    color: rgba(255, 255, 255, 0.5);
                }
                
                .message-input-container input:focus {
                    border-color: #4ECDC4;
                    background: rgba(255, 255, 255, 0.15);
                    box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.2);
                }
                
                /* 成员项 */
                .member-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 8px;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    margin-bottom: 4px;
                }
                
                .member-item:hover {
                    background: rgba(255, 255, 255, 0.1);
                }
                
                .member-avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    font-weight: 600;
                    color: #ffffff;
                }
                
                .member-info {
                    flex: 1;
                    min-width: 0;
                }
                
                .member-name {
                    font-size: 14px;
                    color: #ffffff;
                    margin: 0 0 2px 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                
                .member-status {
                    font-size: 11px;
                    color: rgba(255, 255, 255, 0.6);
                }
                
                .member-status.online {
                    color: #28a745;
                }
                
                .member-status.offline {
                    color: #6c757d;
                }
                
                /* 聊天消息 */
                .chat-message {
                    margin-bottom: 12px;
                    padding: 8px 0;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                }
                
                .chat-message:last-child {
                    border-bottom: none;
                }
                
                .message-header {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 4px;
                }
                
                .message-sender {
                    font-size: 12px;
                    font-weight: 600;
                    color: #4ECDC4;
                }
                
                .message-time {
                    font-size: 11px;
                    color: rgba(255, 255, 255, 0.5);
                }
                
                .message-content {
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.9);
                    line-height: 1.4;
                    margin: 0;
                }
                
                /* 弹幕样式 */
                .danmaku-item {
                    position: absolute;
                    white-space: nowrap;
                    font-size: 18px;
                    font-weight: 500;
                    color: #ffffff;
                    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
                    z-index: 10;
                    pointer-events: none;
                    animation: danmaku-move 8s linear;
                }
                
                @keyframes danmaku-move {
                    from {
                        transform: translateX(100vw);
                    }
                    to {
                        transform: translateX(-100%);
                    }
                }
                
                .danmaku-item.system {
                    color: #4ECDC4;
                    font-weight: 600;
                }
                
                /* 加载状态 */
                .loading-indicator {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.8);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    z-index: 100;
                    color: rgba(255, 255, 255, 0.7);
                }
                
                .loading-spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid rgba(255, 255, 255, 0.1);
                    border-top-color: #4ECDC4;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin-bottom: 16px;
                }
                
                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }
                
                /* 错误提示 */
                .error-message {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: rgba(220, 53, 69, 0.1);
                    border: 1px solid rgba(220, 53, 69, 0.2);
                    border-radius: 12px;
                    padding: 20px;
                    color: #ff6b6b;
                    text-align: center;
                    z-index: 100;
                    max-width: 400px;
                }
                
                .error-message i {
                    font-size: 32px;
                    margin-bottom: 12px;
                }
                
                .error-message p {
                    margin: 0;
                    font-size: 14px;
                }
                
                /* 响应式设计 */
                @media (max-width: 1024px) {
                    .room-main-content {
                        flex-direction: column;
                    }
                    
                    .room-right-panel {
                        width: 100%;
                        height: 300px;
                        flex-direction: row;
                    }
                    
                    .members-container {
                        width: 40%;
                        height: 100%;
                    }
                    
                    .chat-container {
                        width: 60%;
                        height: 100%;
                    }
                }
                
                @media (max-width: 768px) {
                    .room-header {
                        padding: 12px 16px;
                    }
                    
                    .room-title {
                        font-size: 18px;
                    }
                    
                    .room-meta {
                        flex-wrap: wrap;
                        gap: 8px;
                    }
                    
                    .room-main-content {
                        flex-direction: column;
                    }
                    
                    .room-right-panel {
                        width: 100%;
                        height: 250px;
                        flex-direction: row;
                    }
                    
                    .player-container {
                        height: 200px;
                    }
                    
                    .members-container {
                        width: 50%;
                        height: 100%;
                    }
                    
                    .chat-container {
                        width: 50%;
                        height: 100%;
                    }
                }
                
                @media (max-width: 480px) {
                    .room-header {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 12px;
                    }
                    
                    .room-header-right {
                        align-self: flex-end;
                    }
                    
                    .room-right-panel {
                        height: 200px;
                        flex-direction: column;
                    }
                    
                    .members-container,
                    .chat-container {
                        width: 100%;
                        height: 50%;
                    }
                    
                    .player-container {
                        height: 150px;
                    }
                    
                    .danmaku-input-container,
                    .message-input-container {
                        padding: 8px 12px;
                    }
                    
                    .danmaku-input-container input,
                    .message-input-container input {
                        padding: 8px 10px;
                    }
                }
            `;
            
            document.head.appendChild(style);
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 返回按钮
        const backButton = document.getElementById('back-button');
        if (backButton) {
            backButton.addEventListener('click', () => {
                this.handleBack();
            });
        }
        
        // 离开房间按钮
        this.leaveButton.addEventListener('click', () => {
            this.handleLeaveRoom();
        });
        
        // 房间设置按钮
        this.roomSettingsButton.addEventListener('click', () => {
            this.handleRoomSettings();
        });
        
        // 分享按钮
        this.shareButton.addEventListener('click', () => {
            this.handleShareRoom();
        });
        
        // 发送消息
        this.sendButton.addEventListener('click', () => {
            this.handleSendMessage();
        });
        
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSendMessage();
            }
        });
        
        // 弹幕控制
        const toggleDanmaku = document.getElementById('toggle-danmaku');
        const clearDanmaku = document.getElementById('clear-danmaku');
        const danmakuSettings = document.getElementById('danmaku-settings');
        
        if (toggleDanmaku) {
            toggleDanmaku.addEventListener('click', () => {
                this.handleToggleDanmaku();
            });
        }
        
        if (clearDanmaku) {
            clearDanmaku.addEventListener('click', () => {
                this.handleClearDanmaku();
            });
        }
        
        if (danmakuSettings) {
            danmakuSettings.addEventListener('click', () => {
                this.handleDanmakuSettings();
            });
        }
        
        // 清空聊天
        const clearChat = document.getElementById('clear-chat');
        if (clearChat) {
            clearChat.addEventListener('click', () => {
                this.handleClearChat();
            });
        }
    }

    /**
     * 初始化弹幕组件
     */
    async initDanmakuComponent() {
        try {
            // 动态导入DanmakuComponent
            const { default: DanmakuComponent } = await import('../components/DanmakuComponent.js');
            
            // 创建弹幕组件实例
            this.danmakuComponent = new DanmakuComponent('danmaku-display');
            
            // 初始化弹幕组件
            await this.danmakuComponent.init();
            
            console.log('弹幕组件初始化成功');
        } catch (error) {
            console.error('初始化弹幕组件失败:', error);
            throw new Error('弹幕组件初始化失败');
        }
    }

    /**
     * 初始化音乐播放器
     */
    async initMusicPlayer() {
        try {
            // 创建简单的音乐播放器
            const playerHTML = `
                <div class="music-player">
                    <div class="player-cover">
                        <div class="cover-placeholder">
                            <i class="fas fa-music"></i>
                        </div>
                    </div>
                    <div class="player-info">
                        <div class="song-title">暂无播放</div>
                        <div class="song-artist">请等待管理员播放音乐</div>
                    </div>
                    <div class="player-controls">
                        <button class="control-btn" id="prev-btn">
                            <i class="fas fa-step-backward"></i>
                        </button>
                        <button class="control-btn play-btn" id="play-btn">
                            <i class="fas fa-play"></i>
                        </button>
                        <button class="control-btn" id="next-btn">
                            <i class="fas fa-step-forward"></i>
                        </button>
                    </div>
                    <div class="player-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" id="progress-fill"></div>
                        </div>
                        <div class="time-display">
                            <span id="current-time">0:00</span>
                            <span id="total-time">0:00</span>
                        </div>
                    </div>
                    <div class="player-volume">
                        <button class="volume-btn" id="volume-btn">
                            <i class="fas fa-volume-up"></i>
                        </button>
                        <div class="volume-bar">
                            <div class="volume-fill" id="volume-fill"></div>
                        </div>
                    </div>
                </div>
            `;
            
            this.playerContainer.innerHTML = playerHTML;
            
            // 添加播放器样式
            const playerStyle = document.createElement('style');
            playerStyle.textContent = `
                .music-player {
                    width: 100%;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    color: #ffffff;
                }
                
                .player-cover {
                    width: 120px;
                    height: 120px;
                    border-radius: 12px;
                    background: rgba(255, 255, 255, 0.1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 16px;
                    position: relative;
                    overflow: hidden;
                }
                
                .cover-placeholder {
                    font-size: 48px;
                    color: rgba(255, 255, 255, 0.3);
                }
                
                .player-info {
                    text-align: center;
                    margin-bottom: 20px;
                }
                
                .song-title {
                    font-size: 16px;
                    font-weight: 600;
                    margin-bottom: 4px;
                    color: #ffffff;
                }
                
                .song-artist {
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.7);
                }
                
                .player-controls {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    margin-bottom: 16px;
                }
                
                .control-btn {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    color: #ffffff;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .control-btn:hover {
                    background: rgba(255, 255, 255, 0.15);
                    border-color: #4ECDC4;
                }
                
                .play-btn {
                    width: 50px;
                    height: 50px;
                    background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                    border: none;
                }
                
                .play-btn:hover {
                    transform: scale(1.05);
                    box-shadow: 0 8px 25px rgba(78, 205, 196, 0.4);
                }
                
                .player-progress {
                    width: 100%;
                    margin-bottom: 12px;
                }
                
                .progress-bar {
                    width: 100%;
                    height: 4px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 2px;
                    margin-bottom: 8px;
                    cursor: pointer;
                    position: relative;
                }
                
                .progress-fill {
                    height: 100%;
                    background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                    border-radius: 2px;
                    width: 0%;
                    transition: width 0.3s ease;
                }
                
                .time-display {
                    display: flex;
                    justify-content: space-between;
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.7);
                }
                
                .player-volume {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    width: 100%;
                }
                
                .volume-btn {
                    width: 32px;
                    height: 32px;
                    border-radius: 6px;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    color: #ffffff;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .volume-btn:hover {
                    background: rgba(255, 255, 255, 0.15);
                    border-color: #4ECDC4;
                }
                
                .volume-bar {
                    flex: 1;
                    height: 4px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 2px;
                    cursor: pointer;
                    position: relative;
                }
                
                .volume-fill {
                    height: 100%;
                    background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                    border-radius: 2px;
                    width: 70%;
                }
            `;
            
            document.head.appendChild(playerStyle);
            
            // 初始化播放器事件
            this.initPlayerEvents();
            
            console.log('音乐播放器初始化成功');
        } catch (error) {
            console.error('初始化音乐播放器失败:', error);
            // 使用占位符
            this.playerContainer.innerHTML = `
                <div class="player-placeholder">
                    <i class="fas fa-music"></i>
                    <h3>音乐播放器</h3>
                    <p>播放器加载失败</p>
                </div>
            `;
        }
    }

    /**
     * 初始化播放器事件
     */
    initPlayerEvents() {
        // 播放/暂停按钮
        const playBtn = document.getElementById('play-btn');
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                this.handlePlayPause();
            });
        }
        
        // 上一首/下一首按钮
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.handlePrevSong();
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.handleNextSong();
            });
        }
    }

    /**
     * 加入房间
     */
    async joinRoom() {
        try {
            if (!this.isJoined) {
                const success = await RoomManager.joinRoom(this.roomId);
                if (success) {
                    this.isJoined = true;
                    this.showNotification('成功加入房间！', 'success');
                } else {
                    throw new Error('加入房间失败');
                }
            }
            
            // 更新成员列表
            this.updateMembersList();
            
            // 连接弹幕服务
            if (this.danmakuComponent) {
                this.danmakuComponent.connect(this.roomId);
            }
            
            console.log('加入房间成功');
        } catch (error) {
            console.error('加入房间失败:', error);
            throw error;
        }
    }

    /**
     * 更新成员列表
     */
    updateMembersList() {
        const membersList = document.getElementById('members-list');
        if (!membersList || !this.roomData.members) return;
        
        // 清空现有列表
        membersList.innerHTML = '';
        
        // 添加成员项
        this.roomData.members.forEach(member => {
            const memberItem = this.createMemberItem(member);
            membersList.appendChild(memberItem);
        });
        
        // 更新成员数量
        const membersCount = document.getElementById('members-count');
        if (membersCount) {
            membersCount.textContent = this.roomData.members.length;
        }
    }

    /**
     * 创建成员项
     * @param {Object} member 成员数据
     * @returns {HTMLElement} 成员项元素
     */
    createMemberItem(member) {
        const memberItem = document.createElement('div');
        memberItem.className = 'member-item';
        
        // 获取显示名称
        const displayName = member.displayName || member.userId.substring(0, 8);
        const avatarText = displayName.substring(0, 2).toUpperCase();
        
        // 检查是否是在线状态
        const isOnline = true; // 简化处理，实际应该根据用户活动状态判断
        
        memberItem.innerHTML = `
            <div class="member-avatar">${avatarText}</div>
            <div class="member-info">
                <div class="member-name">${this.escapeHtml(displayName)}</div>
                <div class="member-status ${isOnline ? 'online' : 'offline'}">
                    ${isOnline ? '在线' : '离线'}
                </div>
            </div>
        `;
        
        return memberItem;
    }

    /**
     * 开始房间更新监听器
     */
    startRoomUpdateListener() {
        // 定期更新房间数据
        this.updateInterval = setInterval(() => {
            this.updateRoomData();
        }, 5000); // 每5秒更新一次
        
        // 监听房间更新事件
        if (globalThis.App) {
            // 这里可以添加全局事件监听
        }
    }

    /**
     * 更新房间数据
     */
    async updateRoomData() {
        try {
            const updatedRoom = RoomManager.getRoom(this.roomId);
            if (updatedRoom) {
                this.roomData = updatedRoom;
                this.updateMembersList();
            }
        } catch (error) {
            console.error('更新房间数据失败:', error);
        }
    }

    /**
     * 事件处理方法
     */
    handleBack() {
        if (globalThis.App) {
            globalThis.App.navigateTo('/');
        }
    }

    handleLeaveRoom() {
        if (confirm('确定要离开房间吗？')) {
            RoomManager.leaveRoom(this.roomId);
            if (globalThis.App) {
                globalThis.App.navigateTo('/');
            }
        }
    }

    handleRoomSettings() {
        this.showNotification('房间设置功能开发中...', 'info');
    }

    handleShareRoom() {
        // 复制房间链接到剪贴板
        const roomUrl = `${window.location.origin}/room/${this.roomId}`;
        navigator.clipboard.writeText(roomUrl).then(() => {
            this.showNotification('房间链接已复制到剪贴板！', 'success');
        }).catch(() => {
            this.showNotification('复制失败，请手动复制房间链接', 'error');
        });
    }

    handleSendMessage() {
        const message = this.messageInput.value.trim();
        if (message) {
            this.sendChatMessage(message);
            this.messageInput.value = '';
        }
    }

    handleToggleDanmaku() {
        if (this.danmakuComponent) {
            this.danmakuComponent.toggleVisibility();
        }
    }

    handleClearDanmaku() {
        if (this.danmakuComponent) {
            this.danmakuComponent.clear();
        }
    }

    handleDanmakuSettings() {
        this.showNotification('弹幕设置功能开发中...', 'info');
    }

    handleClearChat() {
        this.messageContainer.innerHTML = '';
        this.showNotification('聊天记录已清空', 'info');
    }

    handlePlayPause() {
        this.showNotification('播放控制功能开发中...', 'info');
    }

    handlePrevSong() {
        this.showNotification('上一首功能开发中...', 'info');
    }

    handleNextSong() {
        this.showNotification('下一首功能开发中...', 'info');
    }

    /**
     * 发送聊天消息
     * @param {string} message 消息内容
     */
    sendChatMessage(message) {
        try {
            const messageData = {
                messageId: Date.now().toString(),
                roomId: this.roomId,
                senderId: this.currentUser.userId,
                senderName: this.currentUser.displayName,
                content: message,
                timestamp: Date.now(),
                type: 'text'
            };
            
            // 显示消息
            this.displayChatMessage(messageData);
            
            // 这里可以添加发送到服务器的逻辑
            console.log('发送聊天消息:', messageData);
            
        } catch (error) {
            console.error('发送聊天消息失败:', error);
            this.showError('发送消息失败');
        }
    }

    /**
     * 显示聊天消息
     * @param {Object} messageData 消息数据
     */
    displayChatMessage(messageData) {
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message';
        
        const time = new Date(messageData.timestamp).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        messageElement.innerHTML = `
            <div class="message-header">
                <span class="message-sender">${this.escapeHtml(messageData.senderName)}</span>
                <span class="message-time">${time}</span>
            </div>
            <p class="message-content">${this.escapeHtml(messageData.content)}</p>
        `;
        
        this.messageContainer.appendChild(messageElement);
        
        // 滚动到底部
        this.messageContainer.scrollTop = this.messageContainer.scrollHeight;
    }

    /**
     * 辅助方法：设置加载状态
     * @param {boolean} isLoading 是否加载中
     */
    setLoading(isLoading) {
        this.isLoading = isLoading;
        
        const loadingIndicator = document.getElementById('loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.style.display = isLoading ? 'flex' : 'none';
        }
    }

    /**
     * 辅助方法：显示错误消息
     * @param {string} message 错误消息
     */
    showError(message) {
        const errorElement = document.getElementById('error-message');
        if (errorElement) {
            errorElement.querySelector('p').textContent = message;
            errorElement.style.display = 'block';
        }
        
        this.showNotification(message, 'error');
    }

    /**
     * 显示通知消息
     * @param {string} message 消息内容
     * @param {string} type 消息类型
     */
    showNotification(message, type = 'info') {
        // 创建通知容器
        if (!this.notificationContainer) {
            this.notificationContainer = document.createElement('div');
            this.notificationContainer.className = 'notifications-container';
            this.notificationContainer.style.position = 'fixed';
            this.notificationContainer.style.top = '20px';
            this.notificationContainer.style.right = '20px';
            this.notificationContainer.style.zIndex = '1000';
            this.notificationContainer.style.display = 'flex';
            this.notificationContainer.style.flexDirection = 'column';
            this.notificationContainer.style.gap = '12px';
            document.body.appendChild(this.notificationContainer);
        }
        
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        // 设置通知内容
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle'
        };
        
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">
                    <i class="${icons[type] || icons.info}"></i>
                </div>
                <div class="notification-text">
                    <h4 class="notification-title">${type === 'success' ? '成功' : type === 'error' ? '错误' : '提示'}</h4>
                    <p class="notification-message">${message}</p>
                </div>
            </div>
        `;
        
        // 添加到容器
        this.notificationContainer.appendChild(notification);
        
        // 显示动画
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // 自动关闭
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (this.notificationContainer && this.notificationContainer.contains(notification)) {
                    this.notificationContainer.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    /**
     * 辅助方法：转义HTML
     * @param {string} text 原始文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 销毁页面组件
     */
    destroy() {
        // 清理定时器
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        // 离开房间
        if (this.isJoined) {
            RoomManager.leaveRoom(this.roomId);
        }
        
        // 清理事件监听器
        if (this.leaveButton) {
            this.leaveButton.removeEventListener('click', this.handleLeaveRoom);
        }
        
        if (this.sendButton) {
            this.sendButton.removeEventListener('click', this.handleSendMessage);
        }
        
        // 销毁弹幕组件
        if (this.danmakuComponent) {
            this.danmakuComponent.destroy();
        }
        
        // 清理通知容器
        if (this.notificationContainer && document.body.contains(this.notificationContainer)) {
            document.body.removeChild(this.notificationContainer);
        }
        
        // 清空页面
        if (this.pageContainer) {
            this.pageContainer.innerHTML = '';
        }
        
        console.log('房间详情页面已销毁');
    }
}

// 导出类
export { RoomDetailPage };
export default RoomDetailPage;