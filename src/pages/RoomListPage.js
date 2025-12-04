// 房间列表页面组件
class RoomListPage {
    constructor(pageId) {
        this.pageId = pageId;
        this.pageContainer = null;
        this.roomListContainer = null;
        this.createRoomButton = null;
        this.refreshButton = null;
        this.searchInput = null;
        this.filterSelect = null;
        this.paginationContainer = null;
        this.currentPage = 1;
        this.roomsPerPage = 8;
        this.totalPages = 1;
        this.filteredRooms = [];
        this.isLoading = false;
        this.errorMessage = null;
        this.notificationContainer = null;
    }

    /**
     * 初始化房间列表页面
     * @returns {Promise<boolean>} 初始化是否成功
     */
    async init() {
        try {
            // 验证页面容器是否存在
            this.pageContainer = document.getElementById(this.pageId);
            if (!this.pageContainer) {
                throw new Error(`页面容器不存在: ${this.pageId}`);
            }
            
            // 验证RoomManager是否已初始化
            if (!globalThis.RoomManager) {
                throw new Error('房间管理器未初始化');
            }
            
            // 验证AuthService是否已初始化
            if (!globalThis.AuthService) {
                throw new Error('认证服务未初始化');
            }
            

            
            // 创建页面元素
            this.createPageElements();
            
            // 绑定事件监听器
            this.bindEventListeners();
            
            // 加载房间列表
            await this.loadRooms();
            
            // 显示欢迎消息
            this.showWelcomeMessage();
            
            console.log('房间列表页面初始化成功');
            return true;
        } catch (error) {
            console.error('房间列表页面初始化失败:', error);
            this.showError(`初始化失败: ${error.message}`);
            return false;
        }
    }

    /**
     * 创建页面元素
     */
    createPageElements() {
        // 清空页面容器
        this.pageContainer.innerHTML = '';
        
        // 设置页面样式
        this.pageContainer.className = 'room-list-page';
        
        // 页面结构
        const pageStructure = `
            <div class="room-list-container">
                <!-- 页面标题 -->
                <div class="page-header">
                    <h1 class="page-title">发现音遇房间</h1>
                    <p class="page-subtitle">加入志同道合的音乐爱好者，共享美妙旋律</p>
                </div>
                
                <!-- 工具栏 -->
                <div class="room-toolbar">
                    <div class="search-filter-container">
                        <div class="search-box">
                            <input 
                                type="text" 
                                id="room-search" 
                                placeholder="搜索房间名称或标签..."
                                class="search-input"
                            >
                            <button id="refresh-rooms" class="refresh-btn">
                                <i class="fas fa-sync-alt"></i>
                            </button>
                        </div>
                        <div class="filter-box">
                            <select id="room-filter" class="filter-select">
                                <option value="all">全部房间</option>
                                <option value="active">活跃房间</option>
                                <option value="newest">最新创建</option>
                                <option value="popular">人气最高</option>
                            </select>
                        </div>
                    </div>
                    <button id="create-room-btn" class="create-room-btn">
                        <i class="fas fa-plus"></i>
                        <span>创建房间</span>
                    </button>
                </div>
                
                <!-- 加载状态 -->
                <div id="loading-indicator" class="loading-indicator">
                    <div class="loading-spinner"></div>
                    <p>正在加载房间列表...</p>
                </div>
                
                <!-- 错误提示 -->
                <div id="error-message" class="error-message" style="display: none;">
                    <i class="fas fa-exclamation-circle"></i>
                    <p></p>
                </div>
                
                <!-- 空状态 -->
                <div id="empty-state" class="empty-state" style="display: none;">
                    <i class="fas fa-music"></i>
                    <h3>暂无房间</h3>
                    <p>还没有找到符合条件的房间，创建一个新房间开始您的音乐之旅吧！</p>
                    <button id="create-first-room" class="create-first-room-btn">
                        创建第一个房间
                    </button>
                </div>
                
                <!-- 房间列表 -->
                <div id="room-list-container" class="room-grid-container">
                    <!-- 房间卡片将在这里动态生成 -->
                </div>
                
                <!-- 分页 -->
                <div id="pagination-container" class="pagination-container">
                    <!-- 分页控件将在这里动态生成 -->
                </div>
            </div>
        `;
        
        // 设置页面内容
        this.pageContainer.innerHTML = pageStructure;
        
        // 获取DOM引用
        this.roomListContainer = document.getElementById('room-list-container');
        this.createRoomButton = document.getElementById('create-room-btn');
        this.refreshButton = document.getElementById('refresh-rooms');
        this.searchInput = document.getElementById('room-search');
        this.filterSelect = document.getElementById('room-filter');
        this.paginationContainer = document.getElementById('pagination-container');
        
        // 应用样式
        this.applyStyles();
    }

    /**
     * 应用页面样式
     */
    applyStyles() {
        // 检查是否已存在样式
        if (!document.getElementById('room-list-styles')) {
            const style = document.createElement('style');
            style.id = 'room-list-styles';
            style.textContent = `
                /* 房间列表页面样式 */
                .room-list-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    color: #ffffff;
                    padding: 20px;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                }
                
                .room-list-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 16px;
                    padding: 24px;
                    backdrop-filter: blur(10px);
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                }
                
                /* 页面标题样式 */
                .page-header {
                    text-align: center;
                    margin-bottom: 32px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    padding-bottom: 24px;
                }
                
                .page-title {
                    font-size: 2.5rem;
                    font-weight: 700;
                    margin: 0 0 8px 0;
                    background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                
                .page-subtitle {
                    font-size: 1.1rem;
                    color: rgba(255, 255, 255, 0.7);
                    margin: 0;
                    font-weight: 300;
                }
                
                /* 工具栏样式 */
                .room-toolbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                    flex-wrap: wrap;
                    gap: 16px;
                }
                
                .search-filter-container {
                    display: flex;
                    gap: 16px;
                    align-items: center;
                    flex: 1;
                    min-width: 300px;
                }
                
                .search-box {
                    flex: 1;
                    display: flex;
                    position: relative;
                }
                
                .search-input {
                    flex: 1;
                    padding: 12px 40px 12px 16px;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 25px;
                    background: rgba(255, 255, 255, 0.1);
                    color: #ffffff;
                    font-size: 14px;
                    outline: none;
                    transition: all 0.3s ease;
                }
                
                .search-input::placeholder {
                    color: rgba(255, 255, 255, 0.5);
                }
                
                .search-input:focus {
                    border-color: #4ECDC4;
                    background: rgba(255, 255, 255, 0.15);
                    box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.2);
                }
                
                .refresh-btn {
                    position: absolute;
                    right: 8px;
                    top: 50%;
                    transform: translateY(-50%);
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 50%;
                    width: 32px;
                    height: 32px;
                    color: #ffffff;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s ease;
                }
                
                .refresh-btn:hover {
                    background: rgba(255, 255, 255, 0.2);
                    border-color: #4ECDC4;
                    transform: translateY(-50%) rotate(180deg);
                }
                
                .filter-box {
                    position: relative;
                }
                
                .filter-select {
                    padding: 12px 32px 12px 16px;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 25px;
                    background: rgba(255, 255, 255, 0.1);
                    color: #ffffff;
                    font-size: 14px;
                    outline: none;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    appearance: none;
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23ffffff'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 12px center;
                    background-size: 18px;
                }
                
                .filter-select:hover {
                    background: rgba(255, 255, 255, 0.15);
                    border-color: #4ECDC4;
                }
                
                .filter-select:focus {
                    border-color: #4ECDC4;
                    box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.2);
                }
                
                .filter-select option {
                    background: #1a1a2e;
                    color: #ffffff;
                    padding: 12px;
                }
                
                /* 创建房间按钮 */
                .create-room-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 12px 24px;
                    background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                    color: #ffffff;
                    border: none;
                    border-radius: 25px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    white-space: nowrap;
                }
                
                .create-room-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(78, 205, 196, 0.4);
                    background: linear-gradient(45deg, #45B7D1, #3D9EC8);
                }
                
                .create-room-btn:active {
                    transform: translateY(0);
                }
                
                /* 房间网格 */
                .room-grid-container {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 24px;
                    margin-bottom: 24px;
                }
                
                /* 房间卡片样式 */
                .room-card {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 16px;
                    padding: 20px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                }
                
                .room-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
                    border-color: #4ECDC4;
                    background: rgba(255, 255, 255, 0.08);
                }
                
                .room-card:active {
                    transform: translateY(-2px);
                }
                
                .room-card-header {
                    margin-bottom: 16px;
                }
                
                .room-title {
                    font-size: 18px;
                    font-weight: 600;
                    color: #ffffff;
                    margin: 0 0 8px 0;
                    display: -webkit-box;
                    -webkit-line-clamp: 1;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
                
                .room-description {
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.7);
                    margin: 0 0 12px 0;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                    line-height: 1.4;
                }
                
                .room-tags {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                    margin-bottom: 16px;
                }
                
                .room-tag {
                    background: rgba(78, 205, 196, 0.2);
                    color: #4ECDC4;
                    padding: 4px 10px;
                    border-radius: 12px;
                    font-size: 12px;
                    font-weight: 500;
                }
                
                .room-card-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    position: relative;
                }
                
                .room-info {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }
                
                .room-info-item {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 13px;
                    color: rgba(255, 255, 255, 0.6);
                }
                
                .room-info-item i {
                    font-size: 14px;
                }
                
                .room-status {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 12px;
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
                
                /* 加载状态 */
                .loading-indicator {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 60px 20px;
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
                
                /* 错误消息 */
                .error-message {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 20px;
                    background: rgba(220, 53, 69, 0.1);
                    border: 1px solid rgba(220, 53, 69, 0.2);
                    border-radius: 12px;
                    color: #ff6b6b;
                    margin-bottom: 24px;
                }
                
                .error-message i {
                    font-size: 24px;
                }
                
                .error-message p {
                    margin: 0;
                    font-size: 14px;
                }
                
                /* 空状态 */
                .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 60px 20px;
                    text-align: center;
                    color: rgba(255, 255, 255, 0.7);
                }
                
                .empty-state i {
                    font-size: 64px;
                    color: rgba(255, 255, 255, 0.1);
                    margin-bottom: 16px;
                }
                
                .empty-state h3 {
                    margin: 0 0 8px 0;
                    font-size: 20px;
                    color: rgba(255, 255, 255, 0.8);
                }
                
                .empty-state p {
                    margin: 0 0 24px 0;
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.6);
                    max-width: 400px;
                }
                
                .create-first-room-btn {
                    padding: 12px 24px;
                    background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                    color: #ffffff;
                    border: none;
                    border-radius: 25px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                
                .create-first-room-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(78, 205, 196, 0.4);
                }
                
                /* 分页 */
                .pagination-container {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 8px;
                    margin-top: 24px;
                }
                
                .pagination-btn {
                    padding: 8px 12px;
                    background: rgba(255, 255, 255, 0.05);
                    color: rgba(255, 255, 255, 0.7);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 6px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    font-size: 14px;
                }
                
                .pagination-btn:hover:not(:disabled) {
                    background: rgba(255, 255, 255, 0.1);
                    color: #ffffff;
                    border-color: #4ECDC4;
                }
                
                .pagination-btn.active {
                    background: #4ECDC4;
                    color: #ffffff;
                    border-color: #4ECDC4;
                }
                
                .pagination-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                
                .pagination-info {
                    color: rgba(255, 255, 255, 0.7);
                    font-size: 14px;
                    margin: 0 8px;
                }
                
                /* 通知样式 */
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: rgba(0, 0, 0, 0.9);
                    color: #ffffff;
                    padding: 16px 20px;
                    border-radius: 12px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
                    transform: translateX(100%);
                    opacity: 0;
                    transition: all 0.4s ease;
                    z-index: 1000;
                    max-width: 350px;
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }
                
                .notification.show {
                    transform: translateX(0);
                    opacity: 1;
                }
                
                .notification.success {
                    background: rgba(40, 167, 69, 0.2);
                    border-color: rgba(40, 167, 69, 0.3);
                }
                
                .notification.error {
                    background: rgba(220, 53, 69, 0.2);
                    border-color: rgba(220, 53, 69, 0.3);
                }
                
                .notification.info {
                    background: rgba(23, 162, 184, 0.2);
                    border-color: rgba(23, 162, 184, 0.3);
                }
                
                .notification-content {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                }
                
                .notification-icon {
                    font-size: 20px;
                    margin-top: 2px;
                }
                
                .notification-text {
                    flex: 1;
                }
                
                .notification-title {
                    font-weight: 600;
                    margin: 0 0 4px 0;
                    font-size: 14px;
                }
                
                .notification-message {
                    margin: 0;
                    font-size: 13px;
                    color: rgba(255, 255, 255, 0.8);
                    line-height: 1.4;
                }
                
                /* 响应式设计 */
                @media (max-width: 768px) {
                    .room-toolbar {
                        flex-direction: column;
                        align-items: stretch;
                    }
                    
                    .search-filter-container {
                        flex-direction: column;
                        width: 100%;
                    }
                    
                    .search-box {
                        width: 100%;
                    }
                    
                    .filter-box {
                        width: 100%;
                    }
                    
                    .filter-select {
                        width: 100%;
                    }
                    
                    .create-room-btn {
                        justify-content: center;
                    }
                    
                    .room-grid-container {
                        grid-template-columns: 1fr;
                    }
                    
                    .pagination-container {
                        flex-wrap: wrap;
                    }
                    
                    .page-title {
                        font-size: 2rem;
                    }
                    
                    .page-subtitle {
                        font-size: 1rem;
                    }
                }
                
                @media (max-width: 480px) {
                    .room-list-container {
                        padding: 16px;
                    }
                    
                    .room-card {
                        padding: 16px;
                    }
                    
                    .room-info {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 8px;
                    }
                    
                    .create-room-btn {
                        padding: 10px 20px;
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
        // 创建房间按钮点击事件
        this.createRoomButton.addEventListener('click', () => {
            this.handleCreateRoom();
        });
        
        // 刷新按钮点击事件
        this.refreshButton.addEventListener('click', () => {
            this.loadRooms();
        });
        
        // 搜索输入事件
        this.searchInput.addEventListener('input', () => {
            this.handleSearch();
        });
        
        // 筛选器变化事件
        this.filterSelect.addEventListener('change', () => {
            this.handleFilterChange();
        });
        
        // 创建第一个房间按钮
        const createFirstRoomBtn = document.getElementById('create-first-room');
        if (createFirstRoomBtn) {
            createFirstRoomBtn.addEventListener('click', () => {
                this.handleCreateRoom();
            });
        }
        
        // 监听房间创建事件
        if (globalThis.App) {
            // 这里可以添加全局事件监听
        }
    }

    /**
     * 加载房间列表
     */
    async loadRooms() {
        try {
            this.setLoading(true);
            this.errorMessage = null;
            
            // 模拟网络延迟
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // 从RoomManager获取房间列表
            const allRooms = RoomManager.getPublicRooms();
            
            // 处理房间数据
            this.filteredRooms = this.processRoomsData(allRooms);
            
            // 应用筛选和分页
            this.applyFilterAndPagination();
            
            // 显示结果
            this.renderRoomList();
            
            console.log('房间列表加载成功，共', allRooms.length, '个房间');
        } catch (error) {
            console.error('加载房间列表失败:', error);
            this.errorMessage = error.message || '加载失败，请稍后重试';
            this.showError(this.errorMessage);
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * 处理房间数据
     * @param {Array} rooms 原始房间数据
     * @returns {Array} 处理后的房间数据
     */
    processRoomsData(rooms) {
        return rooms.map(room => {
            // 计算房间状态
            const isActive = room.lastActiveTime && 
                (Date.now() - room.lastActiveTime) < 5 * 60 * 1000; // 5分钟内有活动
            
            // 提取标签
            const tags = room.tags || [];
            if (!tags.length && room.musicType) {
                tags.push(room.musicType);
            }
            
            return {
                ...room,
                isActive,
                tags,
                memberCount: room.members ? room.members.length : 0,
                danmakuCount: room.danmakus ? room.danmakus.length : 0,
                formattedCreateTime: this.formatDateTime(room.createTime),
                displayName: this.getDisplayName(room)
            };
        });
    }

    /**
     * 应用筛选和分页
     */
    applyFilterAndPagination() {
        // 获取搜索词
        const searchTerm = this.searchInput.value.toLowerCase().trim();
        
        // 获取筛选器值
        const filterValue = this.filterSelect.value;
        
        // 应用搜索
        let filtered = [...this.filteredRooms];
        
        if (searchTerm) {
            filtered = filtered.filter(room => 
                room.roomName.toLowerCase().includes(searchTerm) ||
                room.description?.toLowerCase().includes(searchTerm) ||
                room.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }
        
        // 应用筛选器
        switch (filterValue) {
            case 'active':
                filtered = filtered.filter(room => room.isActive);
                break;
            case 'newest':
                filtered.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
                break;
            case 'popular':
                filtered.sort((a, b) => b.memberCount - a.memberCount);
                break;
        }
        
        // 计算分页
        this.totalPages = Math.max(1, Math.ceil(filtered.length / this.roomsPerPage));
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        
        // 更新筛选结果
        this.filteredRooms = filtered;
    }

    /**
     * 渲染房间列表
     */
    renderRoomList() {
        // 隐藏加载和错误状态
        document.getElementById('loading-indicator').style.display = 'none';
        document.getElementById('error-message').style.display = 'none';
        
        // 检查是否有房间
        if (this.filteredRooms.length === 0) {
            document.getElementById('empty-state').style.display = 'flex';
            this.roomListContainer.innerHTML = '';
            this.paginationContainer.innerHTML = '';
            return;
        }
        
        // 隐藏空状态
        document.getElementById('empty-state').style.display = 'none';
        
        // 获取当前页的房间
        const startIndex = (this.currentPage - 1) * this.roomsPerPage;
        const endIndex = startIndex + this.roomsPerPage;
        const currentRooms = this.filteredRooms.slice(startIndex, endIndex);
        
        // 清空房间列表
        this.roomListContainer.innerHTML = '';
        
        // 创建房间卡片
        currentRooms.forEach(room => {
            const roomCard = this.createRoomCard(room);
            this.roomListContainer.appendChild(roomCard);
        });
        
        // 渲染分页
        this.renderPagination();
    }

    /**
     * 创建房间卡片
     * @param {Object} room 房间数据
     * @returns {HTMLElement} 房间卡片元素
     */
    createRoomCard(room) {
        const roomCard = document.createElement('div');
        roomCard.className = 'room-card';
        roomCard.dataset.roomId = room.roomId;
        
        // 卡片内容
        roomCard.innerHTML = `
            <div class="room-card-header">
                <h3 class="room-title">${this.escapeHtml(room.roomName)}</h3>
                <p class="room-description">${room.description ? this.escapeHtml(room.description) : '暂无描述'}</p>
                <div class="room-tags">
                    ${room.tags.map(tag => 
                        `<span class="room-tag">${this.escapeHtml(tag)}</span>`
                    ).join('')}
                </div>
            </div>
            <div class="room-card-footer">
                <div class="room-info">
                    <div class="room-info-item">
                        <i class="fas fa-user-friends"></i>
                        <span>${room.memberCount}人</span>
                    </div>
                    <div class="room-info-item">
                        <i class="fas fa-comment-dots"></i>
                        <span>${room.danmakuCount}弹幕</span>
                    </div>
                </div>
                <div class="room-status ${room.isActive ? 'active' : 'inactive'}">
                    <i class="fas fa-circle" style="font-size: 8px;"></i>
                    <span>${room.isActive ? '活跃' : '空闲'}</span>
                </div>
            </div>
        `;
        
        // 添加点击事件
        roomCard.addEventListener('click', () => {
            this.handleJoinRoom(room.roomId);
        });
        
        return roomCard;
    }

    /**
     * 渲染分页控件
     */
    renderPagination() {
        // 清空分页容器
        this.paginationContainer.innerHTML = '';
        
        // 检查是否需要分页
        if (this.totalPages <= 1) {
            return;
        }
        
        // 上一页按钮
        const prevBtn = document.createElement('button');
        prevBtn.className = 'pagination-btn';
        prevBtn.textContent = '上一页';
        prevBtn.disabled = this.currentPage === 1;
        prevBtn.addEventListener('click', () => {
            this.goToPage(this.currentPage - 1);
        });
        this.paginationContainer.appendChild(prevBtn);
        
        // 页码按钮
        const pageButtons = this.generatePageButtons();
        pageButtons.forEach(btn => {
            this.paginationContainer.appendChild(btn);
        });
        
        // 下一页按钮
        const nextBtn = document.createElement('button');
        nextBtn.className = 'pagination-btn';
        nextBtn.textContent = '下一页';
        nextBtn.disabled = this.currentPage === this.totalPages;
        nextBtn.addEventListener('click', () => {
            this.goToPage(this.currentPage + 1);
        });
        this.paginationContainer.appendChild(nextBtn);
        
        // 分页信息
        const pageInfo = document.createElement('span');
        pageInfo.className = 'pagination-info';
        pageInfo.textContent = `第 ${this.currentPage} 页，共 ${this.totalPages} 页`;
        this.paginationContainer.appendChild(pageInfo);
    }

    /**
     * 生成页码按钮
     * @returns {Array} 页码按钮数组
     */
    generatePageButtons() {
        const buttons = [];
        
        // 简化的页码逻辑
        for (let i = 1; i <= this.totalPages; i++) {
            // 只显示当前页附近的页码
            if (i === 1 || i === this.totalPages || 
                (i >= this.currentPage - 2 && i <= this.currentPage + 2)) {
                
                const btn = document.createElement('button');
                btn.className = `pagination-btn ${i === this.currentPage ? 'active' : ''}`;
                btn.textContent = i;
                btn.addEventListener('click', () => {
                    this.goToPage(i);
                });
                buttons.push(btn);
            } else if (i === this.currentPage - 3 || i === this.currentPage + 3) {
                // 添加省略号
                const ellipsis = document.createElement('span');
                ellipsis.className = 'pagination-info';
                ellipsis.textContent = '...';
                buttons.push(ellipsis);
            }
        }
        
        return buttons;
    }

    /**
     * 跳转到指定页码
     * @param {number} page 页码
     */
    goToPage(page) {
        if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
            this.currentPage = page;
            this.renderRoomList();
        }
    }

    /**
     * 处理创建房间
     */
    handleCreateRoom() {
        try {
            // 显示创建房间对话框
            this.showCreateRoomDialog();
        } catch (error) {
            console.error('创建房间失败:', error);
            this.showError(`创建房间失败: ${error.message}`);
        }
    }

    /**
     * 处理加入房间
     * @param {string} roomId 房间ID
     */
    handleJoinRoom(roomId) {
        try {
            console.log('加入房间:', roomId);
            
            // 跳转到房间详情页面
            if (globalThis.App) {
                globalThis.App.navigateTo(`/room/${roomId}`);
            }
        } catch (error) {
            console.error('加入房间失败:', error);
            this.showError(`加入房间失败: ${error.message}`);
        }
    }

    /**
     * 处理搜索
     */
    handleSearch() {
        this.currentPage = 1;
        this.applyFilterAndPagination();
        this.renderRoomList();
    }

    /**
     * 处理筛选器变化
     */
    handleFilterChange() {
        this.currentPage = 1;
        this.applyFilterAndPagination();
        this.renderRoomList();
    }

    /**
     * 显示创建房间对话框
     */
    showCreateRoomDialog() {
        // 创建对话框容器
        const dialogContainer = document.createElement('div');
        dialogContainer.className = 'dialog-overlay';
        dialogContainer.innerHTML = `
            <div class="dialog-content">
                <div class="dialog-header">
                    <h2>创建新房间</h2>
                    <button class="dialog-close">&times;</button>
                </div>
                <div class="dialog-body">
                    <form id="create-room-form">
                        <div class="form-group">
                            <label for="room-name">房间名称 *</label>
                            <input 
                                type="text" 
                                id="room-name" 
                                placeholder="输入房间名称" 
                                required 
                                maxlength="50"
                            >
                        </div>
                        <div class="form-group">
                            <label for="room-description">房间描述</label>
                            <textarea 
                                id="room-description" 
                                placeholder="描述一下您的房间（可选）"
                                rows="3"
                                maxlength="200"
                            ></textarea>
                        </div>
                        <div class="form-group">
                            <label for="room-music-type">音乐类型 *</label>
                            <select id="room-music-type" required>
                                <option value="">请选择音乐类型</option>
                                <option value="流行">流行</option>
                                <option value="摇滚">摇滚</option>
                                <option value="古典">古典</option>
                                <option value="电子">电子</option>
                                <option value="嘻哈">嘻哈</option>
                                <option value="爵士">爵士</option>
                                <option value="民谣">民谣</option>
                                <option value="其他">其他</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="room-tags">标签（用逗号分隔）</label>
                            <input 
                                type="text" 
                                id="room-tags" 
                                placeholder="例如：华语,抒情,吉他"
                            >
                        </div>
                    </form>
                </div>
                <div class="dialog-footer">
                    <button class="cancel-btn">取消</button>
                    <button class="confirm-btn">创建房间</button>
                </div>
            </div>
        `;
        
        // 添加样式
        const dialogStyle = document.createElement('style');
        dialogStyle.textContent = `
            .dialog-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                backdrop-filter: blur(5px);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                padding: 20px;
            }
            
            .dialog-content {
                background: rgba(26, 26, 46, 0.95);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 16px;
                width: 100%;
                max-width: 500px;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
            }
            
            .dialog-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px 24px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            }
            
            .dialog-header h2 {
                margin: 0;
                color: #ffffff;
                font-size: 20px;
                font-weight: 600;
            }
            
            .dialog-close {
                background: none;
                border: none;
                color: rgba(255, 255, 255, 0.7);
                font-size: 24px;
                cursor: pointer;
                transition: color 0.3s ease;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .dialog-close:hover {
                color: #ffffff;
            }
            
            .dialog-body {
                padding: 24px;
            }
            
            .form-group {
                margin-bottom: 20px;
            }
            
            .form-group label {
                display: block;
                margin-bottom: 8px;
                color: rgba(255, 255, 255, 0.9);
                font-weight: 500;
                font-size: 14px;
            }
            
            .form-group input,
            .form-group textarea,
            .form-group select {
                width: 100%;
                padding: 12px 16px;
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 8px;
                color: #ffffff;
                font-size: 14px;
                transition: all 0.3s ease;
                outline: none;
            }
            
            .form-group input::placeholder,
            .form-group textarea::placeholder {
                color: rgba(255, 255, 255, 0.5);
            }
            
            .form-group input:focus,
            .form-group textarea:focus,
            .form-group select:focus {
                border-color: #4ECDC4;
                background: rgba(255, 255, 255, 0.1);
                box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.2);
            }
            
            .form-group textarea {
                resize: vertical;
                min-height: 80px;
            }
            
            .form-group select {
                appearance: none;
                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23ffffff'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
                background-repeat: no-repeat;
                background-position: right 16px center;
                background-size: 18px;
            }
            
            .dialog-footer {
                display: flex;
                justify-content: flex-end;
                gap: 12px;
                padding: 20px 24px;
                border-top: 1px solid rgba(255, 255, 255, 0.1);
            }
            
            .cancel-btn {
                padding: 10px 20px;
                background: rgba(255, 255, 255, 0.05);
                color: rgba(255, 255, 255, 0.7);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                font-size: 14px;
            }
            
            .cancel-btn:hover {
                background: rgba(255, 255, 255, 0.1);
                color: #ffffff;
            }
            
            .confirm-btn {
                padding: 10px 24px;
                background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                color: #ffffff;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                font-size: 14px;
                font-weight: 600;
            }
            
            .confirm-btn:hover {
                background: linear-gradient(45deg, #45B7D1, #3D9EC8);
            }
            
            @media (max-width: 480px) {
                .dialog-content {
                    margin: 10px;
                }
                
                .dialog-header,
                .dialog-body,
                .dialog-footer {
                    padding: 16px;
                }
            }
        `;
        
        // 添加到文档
        document.body.appendChild(dialogContainer);
        
        // 绑定事件
        const closeButton = dialogContainer.querySelector('.dialog-close');
        const cancelButton = dialogContainer.querySelector('.cancel-btn');
        const confirmButton = dialogContainer.querySelector('.confirm-btn');
        const form = dialogContainer.querySelector('#create-room-form');
        
        // 关闭对话框
        const closeDialog = () => {
            document.body.removeChild(dialogContainer);
        };
        
        closeButton.addEventListener('click', closeDialog);
        cancelButton.addEventListener('click', closeDialog);
        
        // 点击背景关闭
        dialogContainer.addEventListener('click', (e) => {
            if (e.target === dialogContainer) {
                closeDialog();
            }
        });
        
        // 表单提交
        confirmButton.addEventListener('click', () => {
            if (form.checkValidity()) {
                this.submitCreateRoomForm(form, dialogContainer);
            } else {
                form.reportValidity();
            }
        });
        
        // 回车键提交
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitCreateRoomForm(form, dialogContainer);
        });
    }

    /**
     * 提交创建房间表单
     * @param {HTMLFormElement} form 表单元素
     * @param {HTMLElement} dialogContainer 对话框容器
     */
    async submitCreateRoomForm(form, dialogContainer) {
        try {
            const roomName = form.querySelector('#room-name').value.trim();
            const description = form.querySelector('#room-description').value.trim();
            const musicType = form.querySelector('#room-music-type').value;
            const tagsInput = form.querySelector('#room-tags').value.trim();
            
            // 处理标签
            const tags = musicType ? [musicType] : [];
            if (tagsInput) {
                const additionalTags = tagsInput
                    .split(/[,，]/)
                    .map(tag => tag.trim())
                    .filter(tag => tag && !tags.includes(tag))
                    .slice(0, 5); // 最多5个标签
                
                tags.push(...additionalTags);
            }
            
            // 创建房间数据
            const roomData = {
                roomName,
                description,
                musicType,
                tags
            };
            
            // 调用RoomManager创建房间
            const newRoom = await RoomManager.createRoom(roomData);
            
            if (newRoom) {
                // 关闭对话框
                document.body.removeChild(dialogContainer);
                
                // 显示成功消息
                this.showNotification('房间创建成功！', 'success');
                
                // 重新加载房间列表
                this.loadRooms();
                
                // 跳转到新创建的房间
                setTimeout(() => {
                    if (globalThis.App) {
                        globalThis.App.navigateTo(`/room/${newRoom.roomId}`);
                    }
                }, 1000);
            } else {
                throw new Error('创建房间失败');
            }
        } catch (error) {
            console.error('创建房间错误:', error);
            this.showError(`创建房间失败: ${error.message}`);
        }
    }

    /**
     * 辅助方法：设置加载状态
     * @param {boolean} isLoading 是否加载中
     */
    setLoading(isLoading) {
        this.isLoading = isLoading;
        
        const loadingIndicator = document.getElementById('loading-indicator');
        const roomListContainer = this.roomListContainer;
        const paginationContainer = this.paginationContainer;
        
        if (loadingIndicator) {
            loadingIndicator.style.display = isLoading ? 'flex' : 'none';
        }
        
        if (roomListContainer) {
            roomListContainer.style.display = isLoading ? 'none' : 'grid';
        }
        
        if (paginationContainer) {
            paginationContainer.style.display = isLoading ? 'none' : 'flex';
        }
        
        // 禁用按钮
        const refreshButton = this.refreshButton;
        const createRoomButton = this.createRoomButton;
        
        if (refreshButton) {
            refreshButton.disabled = isLoading;
            if (isLoading) {
                refreshButton.classList.add('spinning');
            } else {
                refreshButton.classList.remove('spinning');
            }
        }
        
        if (createRoomButton) {
            createRoomButton.disabled = isLoading;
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
            errorElement.style.display = 'flex';
        }
        
        // 同时显示通知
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
     * 显示欢迎消息
     */
    showWelcomeMessage() {
        const currentUser = AuthService.getCurrentUser();
        if (currentUser) {
            this.showNotification(`欢迎回来，${currentUser.displayName}！`, 'info');
        }
    }

    /**
     * 辅助方法：格式化日期时间
     * @param {Date|string} dateTime 日期时间
     * @returns {string} 格式化后的字符串
     */
    formatDateTime(dateTime) {
        if (!dateTime) return '';
        
        const date = new Date(dateTime);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        
        if (diffMins < 1) return '刚刚';
        if (diffMins < 60) return `${diffMins}分钟前`;
        if (diffHours < 24) return `${diffHours}小时前`;
        if (diffDays < 7) return `${diffDays}天前`;
        
        return date.toLocaleDateString('zh-CN');
    }

    /**
     * 辅助方法：获取显示名称
     * @param {Object} room 房间对象
     * @returns {string} 显示名称
     */
    getDisplayName(room) {
        return room.creatorName || '匿名用户';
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
        // 清理事件监听器
        if (this.createRoomButton) {
            this.createRoomButton.removeEventListener('click', this.handleCreateRoom);
        }
        
        if (this.refreshButton) {
            this.refreshButton.removeEventListener('click', this.loadRooms);
        }
        
        if (this.searchInput) {
            this.searchInput.removeEventListener('input', this.handleSearch);
        }
        
        if (this.filterSelect) {
            this.filterSelect.removeEventListener('change', this.handleFilterChange);
        }
        
        // 清理通知容器
        if (this.notificationContainer && document.body.contains(this.notificationContainer)) {
            document.body.removeChild(this.notificationContainer);
        }
        
        // 清空页面
        if (this.pageContainer) {
            this.pageContainer.innerHTML = '';
        }
        
        console.log('房间列表页面已销毁');
    }
}

// 导出类
export { RoomListPage };
// export default RoomListPage; // 移除重复导出