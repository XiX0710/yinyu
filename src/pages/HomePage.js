/**
 * 首页组件
 * 展示应用的主要功能和特色
 */
export class HomePage {
    constructor(options = {}) {
        this.props = options.props || {};
        this.router = options.router;
        this.title = '首页';
        
        // 组件状态
        this.state = {
            featuredRooms: [],
            isLoading: true,
            error: null
        };
        
        // 绑定方法
        this.handleCreateRoom = this.handleCreateRoom.bind(this);
        this.handleJoinRoom = this.handleJoinRoom.bind(this);
        this.handleExploreRooms = this.handleExploreRooms.bind(this);
    }

    /**
     * 渲染组件
     */
    async render() {
        console.log('🏠 渲染首页组件');
        
        return `
            <div class="min-h-screen">
                <!-- 英雄区域 -->
                <section class="relative py-20 px-4 text-center bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden">
                    <div class="absolute inset-0 bg-gradient-radial from-primary/5 to-transparent"></div>
                    <div class="relative z-10 max-w-4xl mx-auto">
                        <h1 class="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                            MelodyMeet
                        </h1>
                        <p class="text-lg md:text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
                            与朋友一起听音乐，分享美好时光。创建房间，邀请朋友，同步播放音乐，享受弹幕互动。
                        </p>
                        <div class="flex flex-col sm:flex-row gap-4 justify-center">
                            <button id="create-room-btn" class="btn btn-primary btn-lg">
                                <i class="fas fa-plus mr-2"></i>
                                创建房间
                            </button>
                            <button id="explore-rooms-btn" class="btn btn-secondary btn-lg">
                                <i class="fas fa-compass mr-2"></i>
                                探索房间
                            </button>
                        </div>
                    </div>
                </section>

                <!-- 特色功能 -->
                <section class="py-16 px-4">
                    <div class="max-w-6xl mx-auto">
                        <h2 class="text-3xl font-bold text-center mb-12">特色功能</h2>
                        <div class="grid md:grid-cols-3 gap-8">
                            <div class="feature-card">
                                <div class="feature-icon">
                                    <i class="fas fa-music text-3xl text-primary"></i>
                                </div>
                                <h3 class="text-xl font-semibold mb-4">同步播放</h3>
                                <p class="text-text-secondary">与朋友同步播放音乐，享受一致的音乐体验</p>
                            </div>
                            <div class="feature-card">
                                <div class="feature-icon">
                                    <i class="fas fa-comments text-3xl text-secondary"></i>
                                </div>
                                <h3 class="text-xl font-semibold mb-4">弹幕互动</h3>
                                <p class="text-text-secondary">发送弹幕评论，分享你的音乐感受</p>
                            </div>
                            <div class="feature-card">
                                <div class="feature-icon">
                                    <i class="fas fa-users text-3xl text-accent"></i>
                                </div>
                                <h3 class="text-xl font-semibold mb-4">社交分享</h3>
                                <p class="text-text-secondary">创建房间，邀请朋友，分享音乐喜好</p>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- 热门房间 -->
                <section class="py-16 px-4 bg-surface/50">
                    <div class="max-w-6xl mx-auto">
                        <div class="flex justify-between items-center mb-8">
                            <h2 class="text-3xl font-bold">热门房间</h2>
                            <button id="view-all-rooms" class="btn btn-outline">
                                查看全部
                                <i class="fas fa-arrow-right ml-2"></i>
                            </button>
                        </div>
                        <div id="rooms-grid" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <!-- 房间卡片将通过 JavaScript 动态加载 -->
                        </div>
                    </div>
                </section>

                <!-- 使用指南 -->
                <section class="py-16 px-4">
                    <div class="max-w-4xl mx-auto text-center">
                        <h2 class="text-3xl font-bold mb-8">如何开始</h2>
                        <div class="grid md:grid-cols-3 gap-8 text-left">
                            <div class="guide-step">
                                <div class="step-number">1</div>
                                <h3 class="text-lg font-semibold mb-2">创建房间</h3>
                                <p class="text-text-secondary">点击创建房间按钮，设置房间信息</p>
                            </div>
                            <div class="guide-step">
                                <div class="step-number">2</div>
                                <h3 class="text-lg font-semibold mb-2">邀请朋友</h3>
                                <p class="text-text-secondary">分享房间链接，邀请朋友加入</p>
                            </div>
                            <div class="guide-step">
                                <div class="step-number">3</div>
                                <h3 class="text-lg font-semibold mb-2">开始播放</h3>
                                <p class="text-text-secondary">选择音乐，开始同步播放和互动</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        `;
    }

    /**
     * 组件挂载
     */
    async mount() {
        console.log('🏠 首页组件挂载');
        
        // 绑定事件监听器
        this.bindEventListeners();
        
        // 加载热门房间
        await this.loadFeaturedRooms();
        
        // 添加样式
        this.addStyles();
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 创建房间按钮
        const createRoomBtn = document.getElementById('create-room-btn');
        if (createRoomBtn) {
            createRoomBtn.addEventListener('click', this.handleCreateRoom);
        }
        
        // 探索房间按钮
        const exploreRoomsBtn = document.getElementById('explore-rooms-btn');
        if (exploreRoomsBtn) {
            exploreRoomsBtn.addEventListener('click', this.handleExploreRooms);
        }
        
        // 查看全部房间按钮
        const viewAllRoomsBtn = document.getElementById('view-all-rooms');
        if (viewAllRoomsBtn) {
            viewAllRoomsBtn.addEventListener('click', this.handleExploreRooms);
        }
    }

    /**
     * 处理创建房间
     */
    handleCreateRoom() {
        console.log('🏠 创建房间按钮点击');
        
        if (window.App && window.App.showNotification) {
            window.App.showNotification('创建房间功能开发中...', 'info');
        }
        
        // 导航到创建房间页面
        if (this.router) {
            this.router.navigate('/create-room');
        }
    }

    /**
     * 处理探索房间
     */
    handleExploreRooms() {
        console.log('🏠 探索房间按钮点击');
        
        // 导航到房间列表页面
        if (this.router) {
            this.router.navigate('/rooms');
        }
    }

    /**
     * 处理加入房间
     */
    handleJoinRoom(roomId) {
        console.log(`🏠 加入房间: ${roomId}`);
        
        // 导航到房间页面
        if (this.router) {
            this.router.navigate(`/room/${roomId}`);
        }
    }

    /**
     * 加载热门房间
     */
    async loadFeaturedRooms() {
        try {
            console.log('🏠 加载热门房间');
            
            // 模拟 API 调用
            const rooms = await this.fetchFeaturedRooms();
            this.state.featuredRooms = rooms;
            this.state.isLoading = false;
            
            // 渲染房间卡片
            this.renderRoomCards();
            
        } catch (error) {
            console.error('❌ 加载房间失败:', error);
            this.state.error = error.message;
            this.state.isLoading = false;
            
            this.renderError();
        }
    }

    /**
     * 获取热门房间（模拟数据）
     */
    async fetchFeaturedRooms() {
        // 模拟 API 延迟
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return [
            {
                id: 'room-1',
                name: '流行音乐分享',
                description: '分享最新流行音乐，一起享受音乐时光',
                creator: '音乐达人',
                memberCount: 25,
                maxMembers: 50,
                currentSong: 'Blinding Lights - The Weeknd',
                isPlaying: true,
                cover: 'https://picsum.photos/300/200?random=1'
            },
            {
                id: 'room-2',
                name: '古典音乐欣赏',
                description: '欣赏古典音乐，感受音乐的魅力',
                creator: '古典爱好者',
                memberCount: 12,
                maxMembers: 30,
                currentSong: '月光奏鸣曲 - 贝多芬',
                isPlaying: false,
                cover: 'https://picsum.photos/300/200?random=2'
            },
            {
                id: 'room-3',
                name: '摇滚音乐派对',
                description: '摇滚音乐派对，释放你的激情',
                creator: '摇滚青年',
                memberCount: 38,
                maxMembers: 60,
                currentSong: 'Bohemian Rhapsody - Queen',
                isPlaying: true,
                cover: 'https://picsum.photos/300/200?random=3'
            }
        ];
    }

    /**
     * 渲染房间卡片
     */
    renderRoomCards() {
        const roomsGrid = document.getElementById('rooms-grid');
        if (!roomsGrid) return;
        
        if (this.state.isLoading) {
            roomsGrid.innerHTML = this.renderLoadingCards();
            return;
        }
        
        if (this.state.error) {
            roomsGrid.innerHTML = this.renderErrorCard();
            return;
        }
        
        roomsGrid.innerHTML = this.state.featuredRooms.map(room => this.renderRoomCard(room)).join('');
        
        // 绑定房间卡片事件
        this.bindRoomCardEvents();
    }

    /**
     * 渲染单个房间卡片
     */
    renderRoomCard(room) {
        const memberPercentage = (room.memberCount / room.maxMembers) * 100;
        const isNearFull = memberPercentage >= 80;
        
        return `
            <div class="room-card" data-room-id="${room.id}">
                <div class="room-card-image">
                    <img src="${room.cover}" alt="${room.name}" class="w-full h-48 object-cover rounded-t-lg">
                    <div class="room-card-overlay">
                        ${room.isPlaying ? '<div class="playing-indicator"><i class="fas fa-music"></i></div>' : ''}
                    </div>
                </div>
                <div class="room-card-content">
                    <h3 class="text-lg font-semibold mb-2">${room.name}</h3>
                    <p class="text-text-secondary text-sm mb-3">${room.description}</p>
                    <div class="room-info">
                        <div class="room-creator">
                            <i class="fas fa-user text-xs text-primary"></i>
                            <span class="text-sm">${room.creator}</span>
                        </div>
                        <div class="room-members">
                            <i class="fas fa-users text-xs text-secondary"></i>
                            <span class="text-sm">${room.memberCount}/${room.maxMembers}</span>
                        </div>
                    </div>
                    <div class="room-progress">
                        <div class="progress-bar ${isNearFull ? 'bg-red-500' : 'bg-primary'}" 
                             style="width: ${memberPercentage}%"></div>
                    </div>
                    <div class="room-current-song">
                        <i class="fas fa-play-circle text-xs text-accent"></i>
                        <span class="text-xs truncate">${room.currentSong}</span>
                    </div>
                    <button class="btn btn-primary btn-sm w-full mt-3 join-room-btn" data-room-id="${room.id}">
                        <i class="fas fa-door-open mr-1"></i>
                        加入房间
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * 绑定房间卡片事件
     */
    bindRoomCardEvents() {
        // 加入房间按钮
        document.querySelectorAll('.join-room-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const roomId = btn.getAttribute('data-room-id');
                this.handleJoinRoom(roomId);
            });
        });
        
        // 房间卡片点击
        document.querySelectorAll('.room-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.join-room-btn')) {
                    const roomId = card.getAttribute('data-room-id');
                    this.handleJoinRoom(roomId);
                }
            });
        });
    }

    /**
     * 渲染加载卡片
     */
    renderLoadingCards() {
        return `
            <div class="col-span-full text-center py-8">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p class="text-text-secondary">加载热门房间中...</p>
            </div>
        `;
    }

    /**
     * 渲染错误卡片
     */
    renderErrorCard() {
        return `
            <div class="col-span-full text-center py-8">
                <div class="text-red-500 text-4xl mb-4">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <h3 class="text-lg font-semibold mb-2">加载失败</h3>
                <p class="text-text-secondary mb-4">${this.state.error}</p>
                <button id="retry-load-rooms" class="btn btn-outline">
                    <i class="fas fa-redo mr-2"></i>
                    重试
                </button>
            </div>
        `;
    }

    /**
     * 渲染错误
     */
    renderError() {
        this.renderRoomCards();
        
        // 绑定重试按钮
        const retryBtn = document.getElementById('retry-load-rooms');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.state.error = null;
                this.state.isLoading = true;
                this.loadFeaturedRooms();
            });
        }
    }

    /**
     * 添加样式
     */
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .feature-card {
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 16px;
                padding: 2rem;
                text-align: center;
                transition: all 0.3s ease;
            }
            
            .feature-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            }
            
            .feature-icon {
                width: 80px;
                height: 80px;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 1rem;
                color: white;
            }
            
            .room-card {
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 16px;
                overflow: hidden;
                transition: all 0.3s ease;
                cursor: pointer;
            }
            
            .room-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            }
            
            .room-card-image {
                position: relative;
                overflow: hidden;
            }
            
            .room-card-overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(to bottom, transparent 50%, rgba(0, 0, 0, 0.3));
                display: flex;
                align-items: flex-end;
                padding: 1rem;
            }
            
            .playing-indicator {
                background: var(--primary);
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-size: 0.875rem;
                animation: pulse 2s infinite;
            }
            
            .room-card-content {
                padding: 1.5rem;
            }
            
            .room-info {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
            }
            
            .room-creator, .room-members {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .room-progress {
                height: 4px;
                background: var(--glass-border);
                border-radius: 2px;
                overflow: hidden;
                margin-bottom: 0.5rem;
            }
            
            .progress-bar {
                height: 100%;
                border-radius: 2px;
                transition: width 0.3s ease;
            }
            
            .room-current-song {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-size: 0.75rem;
                color: var(--text-secondary);
            }
            
            .guide-step {
                text-align: center;
                padding: 2rem;
            }
            
            .step-number {
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                color: white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                font-weight: bold;
                margin: 0 auto 1rem;
            }
            
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
            }
            
            @media (max-width: 768px) {
                .feature-card {
                    padding: 1.5rem;
                }
                
                .room-card-content {
                    padding: 1rem;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 销毁组件
     */
    destroy() {
        console.log('🏠 销毁首页组件');
        
        // 移除事件监听器
        const createRoomBtn = document.getElementById('create-room-btn');
        if (createRoomBtn) {
            createRoomBtn.removeEventListener('click', this.handleCreateRoom);
        }
        
        const exploreRoomsBtn = document.getElementById('explore-rooms-btn');
        if (exploreRoomsBtn) {
            exploreRoomsBtn.removeEventListener('click', this.handleExploreRooms);
        }
        
        const viewAllRoomsBtn = document.getElementById('view-all-rooms');
        if (viewAllRoomsBtn) {
            viewAllRoomsBtn.removeEventListener('click', this.handleExploreRooms);
        }
        
        // 移除样式
        const style = document.querySelector('style[data-home-styles]');
        if (style) {
            style.remove();
        }
    }
}

export default HomePage;