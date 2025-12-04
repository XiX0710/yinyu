/**
 * 房间页面组件
 * 展示房间详情和音乐播放界面
 */
export class RoomPage {
    constructor(options = {}) {
        this.props = options.props || {};
        this.router = options.router;
        this.title = '房间详情';
        
        // 组件状态
        this.state = {
            room: null,
            isLoading: true,
            error: null,
            isPlaying: false,
            currentSong: null,
            playlist: [],
            members: [],
            danmaku: [],
            danmakuInput: '',
            volume: 50,
            progress: 0
        };
        
        // 定时器
        this.timers = {
            progress: null,
            danmaku: null
        };
        
        // 绑定方法
        this.handlePlayPause = this.handlePlayPause.bind(this);
        this.handleNextSong = this.handleNextSong.bind(this);
        this.handlePrevSong = this.handlePrevSong.bind(this);
        this.handleVolumeChange = this.handleVolumeChange.bind(this);
        this.handleSendDanmaku = this.handleSendDanmaku.bind(this);
        this.handleDanmakuInput = this.handleDanmakuInput.bind(this);
        this.handleLeaveRoom = this.handleLeaveRoom.bind(this);
        this.handleInviteFriend = this.handleInviteFriend.bind(this);
    }

    /**
     * 渲染组件
     */
    async render() {
        console.log('🎵 渲染房间页面组件');
        
        return `
            <div class="room-page min-h-screen">
                <!-- 房间头部 -->
                <div class="room-header">
                    <div class="container mx-auto px-4 py-4">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center space-x-4">
                                <button id="back-btn" class="btn btn-ghost btn-sm">
                                    <i class="fas fa-arrow-left"></i>
                                </button>
                                <div>
                                    <h1 class="text-2xl font-bold" id="room-name">加载中...</h1>
                                    <p class="text-text-secondary" id="room-info">房间信息加载中...</p>
                                </div>
                            </div>
                            <div class="flex items-center space-x-2">
                                <button id="invite-btn" class="btn btn-secondary btn-sm">
                                    <i class="fas fa-user-plus mr-1"></i>
                                    邀请
                                </button>
                                <button id="leave-room-btn" class="btn btn-outline btn-sm">
                                    <i class="fas fa-sign-out-alt mr-1"></i>
                                    离开
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="room-content">
                    <div class="container mx-auto px-4 py-6">
                        <div class="grid lg:grid-cols-3 gap-6">
                            <!-- 左侧：播放器区域 -->
                            <div class="lg:col-span-2">
                                <!-- 音乐播放器 -->
                                <div class="music-player">
                                    <div class="player-cover">
                                        <img id="song-cover" src="https://picsum.photos/400/400?random=1" 
                                             alt="专辑封面" class="w-full h-64 object-cover rounded-lg">
                                        <div class="player-overlay">
                                            <div class="song-info">
                                                <h3 id="song-title" class="text-xl font-semibold">暂无播放</h3>
                                                <p id="song-artist" class="text-text-secondary">选择一首歌曲开始播放</p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- 播放控制 -->
                                    <div class="player-controls">
                                        <div class="progress-container">
                                            <span id="current-time" class="time-label">0:00</span>
                                            <div class="progress-bar">
                                                <div id="progress-fill" class="progress-fill"></div>
                                                <input type="range" id="progress-slider" 
                                                       class="progress-slider" min="0" max="100" value="0">
                                            </div>
                                            <span id="total-time" class="time-label">0:00</span>
                                        </div>
                                        
                                        <div class="control-buttons">
                                            <button id="prev-btn" class="control-btn">
                                                <i class="fas fa-step-backward"></i>
                                            </button>
                                            <button id="play-pause-btn" class="control-btn play-btn">
                                                <i class="fas fa-play"></i>
                                            </button>
                                            <button id="next-btn" class="control-btn">
                                                <i class="fas fa-step-forward"></i>
                                            </button>
                                        </div>
                                        
                                        <div class="volume-control">
                                            <i class="fas fa-volume-up"></i>
                                            <input type="range" id="volume-slider" 
                                                   class="volume-slider" min="0" max="100" value="50">
                                        </div>
                                    </div>
                                </div>

                                <!-- 播放列表 -->
                                <div class="playlist-section">
                                    <div class="flex items-center justify-between mb-4">
                                        <h3 class="text-lg font-semibold">播放列表</h3>
                                        <button id="add-song-btn" class="btn btn-outline btn-sm">
                                            <i class="fas fa-plus mr-1"></i>
                                            添加歌曲
                                        </button>
                                    </div>
                                    <div id="playlist-container" class="playlist-container">
                                        <!-- 播放列表将通过 JavaScript 动态加载 -->
                                    </div>
                                </div>
                            </div>

                            <!-- 右侧：聊天和成员区域 -->
                            <div class="room-sidebar">
                                <!-- 房间成员 -->
                                <div class="members-section">
                                    <h3 class="text-lg font-semibold mb-4">房间成员</h3>
                                    <div id="members-list" class="members-list">
                                        <!-- 成员列表将通过 JavaScript 动态加载 -->
                                    </div>
                                </div>

                                <!-- 弹幕区域 -->
                                <div class="danmaku-section">
                                    <h3 class="text-lg font-semibold mb-4">弹幕</h3>
                                    <div id="danmaku-container" class="danmaku-container">
                                        <!-- 弹幕将通过 JavaScript 动态加载 -->
                                    </div>
                                    <div class="danmaku-input">
                                        <input type="text" id="danmaku-input" 
                                               placeholder="发送弹幕..." maxlength="100"
                                               class="danmaku-input-field">
                                        <button id="send-danmaku-btn" class="btn btn-primary btn-sm">
                                            <i class="fas fa-paper-plane"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 加载状态 -->
                <div id="room-loading" class="loading-overlay">
                    <div class="loading-content">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                        <p>加载房间中...</p>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 组件挂载
     */
    async mount() {
        console.log('🎵 房间页面组件挂载');
        
        // 获取房间ID
        const roomId = this.props.roomId || this.getRoomIdFromPath();
        
        if (!roomId) {
            this.state.error = '未找到房间ID';
            this.showError();
            return;
        }
        
        console.log(`🎵 房间ID: ${roomId}`);
        
        // 绑定事件监听器
        this.bindEventListeners();
        
        // 加载房间数据
        await this.loadRoomData(roomId);
        
        // 添加样式
        this.addStyles();
        
        // 初始化播放器
        this.initPlayer();
        
        // 开始定时器
        this.startTimers();
    }

    /**
     * 从路径获取房间ID
     */
    getRoomIdFromPath() {
        const path = window.location.hash || window.location.pathname;
        const match = path.match(/\/room\/([^\/]+)/);
        return match ? match[1] : null;
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 返回按钮
        const backBtn = document.getElementById('back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (this.router) {
                    this.router.navigate('/');
                }
            });
        }
        
        // 播放控制
        const playPauseBtn = document.getElementById('play-pause-btn');
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', this.handlePlayPause);
        }
        
        const prevBtn = document.getElementById('prev-btn');
        if (prevBtn) {
            prevBtn.addEventListener('click', this.handlePrevSong);
        }
        
        const nextBtn = document.getElementById('next-btn');
        if (nextBtn) {
            nextBtn.addEventListener('click', this.handleNextSong);
        }
        
        // 音量控制
        const volumeSlider = document.getElementById('volume-slider');
        if (volumeSlider) {
            volumeSlider.addEventListener('input', this.handleVolumeChange);
        }
        
        // 进度条
        const progressSlider = document.getElementById('progress-slider');
        if (progressSlider) {
            progressSlider.addEventListener('input', (e) => {
                this.state.progress = parseInt(e.target.value);
                this.updateProgress();
            });
        }
        
        // 弹幕输入
        const danmakuInput = document.getElementById('danmaku-input');
        if (danmakuInput) {
            danmakuInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSendDanmaku();
                }
            });
            danmakuInput.addEventListener('input', this.handleDanmakuInput);
        }
        
        // 发送弹幕按钮
        const sendDanmakuBtn = document.getElementById('send-danmaku-btn');
        if (sendDanmakuBtn) {
            sendDanmakuBtn.addEventListener('click', this.handleSendDanmaku);
        }
        
        // 离开房间按钮
        const leaveRoomBtn = document.getElementById('leave-room-btn');
        if (leaveRoomBtn) {
            leaveRoomBtn.addEventListener('click', this.handleLeaveRoom);
        }
        
        // 邀请按钮
        const inviteBtn = document.getElementById('invite-btn');
        if (inviteBtn) {
            inviteBtn.addEventListener('click', this.handleInviteFriend);
        }
        
        // 添加歌曲按钮
        const addSongBtn = document.getElementById('add-song-btn');
        if (addSongBtn) {
            addSongBtn.addEventListener('click', () => {
                if (window.App && window.App.showNotification) {
                    window.App.showNotification('添加歌曲功能开发中...', 'info');
                }
            });
        }
    }

    /**
     * 加载房间数据
     */
    async loadRoomData(roomId) {
        try {
            console.log(`🎵 加载房间数据: ${roomId}`);
            
            this.showLoading(true);
            
            // 模拟 API 调用
            const roomData = await this.fetchRoomData(roomId);
            
            this.state.room = roomData;
            this.state.isLoading = false;
            
            // 更新 UI
            this.updateRoomHeader();
            this.renderMembers();
            this.renderPlaylist();
            
            this.showLoading(false);
            
        } catch (error) {
            console.error('❌ 加载房间数据失败:', error);
            this.state.error = error.message;
            this.state.isLoading = false;
            this.showError();
        }
    }

    /**
     * 获取房间数据（模拟数据）
     */
    async fetchRoomData(roomId) {
        // 模拟 API 延迟
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        return {
            id: roomId,
            name: '流行音乐分享',
            description: '分享最新流行音乐，一起享受音乐时光',
            creator: {
                id: 'user-1',
                name: '音乐达人',
                avatar: 'https://picsum.photos/100/100?random=1'
            },
            memberCount: 25,
            maxMembers: 50,
            isPlaying: true,
            currentSong: {
                id: 'song-1',
                title: 'Blinding Lights',
                artist: 'The Weeknd',
                album: 'After Hours',
                duration: 200,
                cover: 'https://picsum.photos/400/400?random=1'
            },
            playlist: [
                {
                    id: 'song-1',
                    title: 'Blinding Lights',
                    artist: 'The Weeknd',
                    duration: 200,
                    cover: 'https://picsum.photos/100/100?random=1'
                },
                {
                    id: 'song-2',
                    title: 'Watermelon Sugar',
                    artist: 'Harry Styles',
                    duration: 174,
                    cover: 'https://picsum.photos/100/100?random=2'
                },
                {
                    id: 'song-3',
                    title: 'Levitating',
                    artist: 'Dua Lipa',
                    duration: 203,
                    cover: 'https://picsum.photos/100/100?random=3'
                }
            ],
            members: [
                {
                    id: 'user-1',
                    name: '音乐达人',
                    avatar: 'https://picsum.photos/50/50?random=1',
                    isCreator: true,
                    isOnline: true
                },
                {
                    id: 'user-2',
                    name: '音乐爱好者',
                    avatar: 'https://picsum.photos/50/50?random=2',
                    isCreator: false,
                    isOnline: true
                },
                {
                    id: 'user-3',
                    name: '流行音乐迷',
                    avatar: 'https://picsum.photos/50/50?random=3',
                    isCreator: false,
                    isOnline: false
                }
            ],
            danmaku: [
                {
                    id: 'danmaku-1',
                    user: '音乐达人',
                    content: '这首歌太棒了！',
                    timestamp: Date.now() - 30000,
                    color: '#ff6b6b'
                },
                {
                    id: 'danmaku-2',
                    user: '音乐爱好者',
                    content: 'The Weeknd 的新歌真的不错',
                    timestamp: Date.now() - 60000,
                    color: '#4ecdc4'
                }
            ]
        };
    }

    /**
     * 更新房间头部信息
     */
    updateRoomHeader() {
        if (!this.state.room) return;
        
        const roomNameEl = document.getElementById('room-name');
        const roomInfoEl = document.getElementById('room-info');
        
        if (roomNameEl) {
            roomNameEl.textContent = this.state.room.name;
        }
        
        if (roomInfoEl) {
            roomInfoEl.textContent = `${this.state.room.memberCount}/${this.state.room.maxMembers} 成员 · 创建者: ${this.state.room.creator.name}`;
        }
    }

    /**
     * 渲染成员列表
     */
    renderMembers() {
        if (!this.state.room || !this.state.room.members) return;
        
        const membersList = document.getElementById('members-list');
        if (!membersList) return;
        
        membersList.innerHTML = this.state.room.members.map(member => `
            <div class="member-item ${member.isOnline ? 'online' : 'offline'}">
                <img src="${member.avatar}" alt="${member.name}" class="member-avatar">
                <div class="member-info">
                    <div class="member-name">
                        ${member.name}
                        ${member.isCreator ? '<i class="fas fa-crown text-yellow-500 ml-1"></i>' : ''}
                    </div>
                    <div class="member-status">
                        ${member.isOnline ? '在线' : '离线'}
                    </div>
                </div>
                <div class="status-indicator ${member.isOnline ? 'bg-green-500' : 'bg-gray-400'}"></div>
            </div>
        `).join('');
    }

    /**
     * 渲染播放列表
     */
    renderPlaylist() {
        if (!this.state.room || !this.state.room.playlist) return;
        
        const playlistContainer = document.getElementById('playlist-container');
        if (!playlistContainer) return;
        
        playlistContainer.innerHTML = this.state.room.playlist.map((song, index) => `
            <div class="playlist-item ${index === 0 ? 'active' : ''}" data-song-id="${song.id}">
                <img src="${song.cover}" alt="${song.title}" class="playlist-cover">
                <div class="playlist-info">
                    <div class="playlist-title">${song.title}</div>
                    <div class="playlist-artist">${song.artist}</div>
                </div>
                <div class="playlist-duration">${this.formatDuration(song.duration)}</div>
                <button class="playlist-action" data-song-id="${song.id}">
                    <i class="fas fa-play"></i>
                </button>
            </div>
        `).join('');
        
        // 绑定播放列表事件
        document.querySelectorAll('.playlist-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.playlist-action')) {
                    const songId = item.getAttribute('data-song-id');
                    this.playSong(songId);
                }
            });
        });
        
        document.querySelectorAll('.playlist-action').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const songId = btn.getAttribute('data-song-id');
                this.playSong(songId);
            });
        });
    }

    /**
     * 初始化播放器
     */
    initPlayer() {
        if (this.state.room && this.state.room.currentSong) {
            this.state.currentSong = this.state.room.currentSong;
            this.state.isPlaying = this.state.room.isPlaying;
            this.updatePlayerUI();
        }
    }

    /**
     * 更新播放器UI
     */
    updatePlayerUI() {
        if (!this.state.currentSong) return;
        
        const songCover = document.getElementById('song-cover');
        const songTitle = document.getElementById('song-title');
        const songArtist = document.getElementById('song-artist');
        const playPauseBtn = document.getElementById('play-pause-btn');
        const totalTime = document.getElementById('total-time');
        
        if (songCover) songCover.src = this.state.currentSong.cover;
        if (songTitle) songTitle.textContent = this.state.currentSong.title;
        if (songArtist) songArtist.textContent = this.state.currentSong.artist;
        if (totalTime) totalTime.textContent = this.formatDuration(this.state.currentSong.duration);
        
        if (playPauseBtn) {
            const icon = playPauseBtn.querySelector('i');
            if (icon) {
                icon.className = this.state.isPlaying ? 'fas fa-pause' : 'fas fa-play';
            }
        }
    }

    /**
     * 处理播放/暂停
     */
    handlePlayPause() {
        this.state.isPlaying = !this.state.isPlaying;
        this.updatePlayerUI();
        
        if (window.App && window.App.showNotification) {
            window.App.showNotification(
                this.state.isPlaying ? '开始播放' : '暂停播放',
                'info'
            );
        }
    }

    /**
     * 处理上一首
     */
    handlePrevSong() {
        if (window.App && window.App.showNotification) {
            window.App.showNotification('上一首功能开发中...', 'info');
        }
    }

    /**
     * 处理下一首
     */
    handleNextSong() {
        if (window.App && window.App.showNotification) {
            window.App.showNotification('下一首功能开发中...', 'info');
        }
    }

    /**
     * 播放指定歌曲
     */
    playSong(songId) {
        const song = this.state.room.playlist.find(s => s.id === songId);
        if (song) {
            this.state.currentSong = song;
            this.state.isPlaying = true;
            this.updatePlayerUI();
            this.updatePlaylistActive(songId);
            
            if (window.App && window.App.showNotification) {
                window.App.showNotification(`正在播放: ${song.title}`, 'info');
            }
        }
    }

    /**
     * 更新播放列表活动状态
     */
    updatePlaylistActive(songId) {
        document.querySelectorAll('.playlist-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-song-id') === songId) {
                item.classList.add('active');
            }
        });
    }

    /**
     * 处理音量变化
     */
    handleVolumeChange(e) {
        this.state.volume = parseInt(e.target.value);
        console.log(`🔊 音量: ${this.state.volume}%`);
    }

    /**
     * 处理弹幕输入
     */
    handleDanmakuInput(e) {
        this.state.danmakuInput = e.target.value;
    }

    /**
     * 处理发送弹幕
     */
    handleSendDanmaku() {
        if (!this.state.danmakuInput.trim()) return;
        
        const danmaku = {
            id: `danmaku-${Date.now()}`,
            user: '我',
            content: this.state.danmakuInput.trim(),
            timestamp: Date.now(),
            color: this.getRandomColor()
        };
        
        this.state.danmaku.push(danmaku);
        this.renderDanmaku();
        
        // 清空输入框
        const danmakuInput = document.getElementById('danmaku-input');
        if (danmakuInput) {
            danmakuInput.value = '';
            this.state.danmakuInput = '';
        }
        
        if (window.App && window.App.showNotification) {
            window.App.showNotification('弹幕发送成功！', 'success');
        }
    }

    /**
     * 渲染弹幕
     */
    renderDanmaku() {
        const danmakuContainer = document.getElementById('danmaku-container');
        if (!danmakuContainer) return;
        
        danmakuContainer.innerHTML = this.state.danmaku.map(danmaku => `
            <div class="danmaku-item" style="color: ${danmaku.color}">
                <div class="danmaku-user">${danmaku.user}:</div>
                <div class="danmaku-content">${danmaku.content}</div>
                <div class="danmaku-time">${this.formatTimeAgo(danmaku.timestamp)}</div>
            </div>
        `).join('');
        
        // 滚动到底部
        danmakuContainer.scrollTop = danmakuContainer.scrollHeight;
    }

    /**
     * 处理离开房间
     */
    handleLeaveRoom() {
        if (confirm('确定要离开房间吗？')) {
            if (this.router) {
                this.router.navigate('/');
            }
        }
    }

    /**
     * 处理邀请朋友
     */
    handleInviteFriend() {
        if (window.App && window.App.showNotification) {
            window.App.showNotification('邀请链接已复制到剪贴板！', 'success');
        }
    }

    /**
     * 开始定时器
     */
    startTimers() {
        // 播放进度定时器
        this.timers.progress = setInterval(() => {
            if (this.state.isPlaying && this.state.currentSong) {
                this.state.progress += 1;
                if (this.state.progress >= this.state.currentSong.duration) {
                    this.state.progress = 0;
                }
                this.updateProgress();
            }
        }, 1000);
        
        // 弹幕定时器（模拟新弹幕）
        this.timers.danmaku = setInterval(() => {
            if (Math.random() < 0.3) { // 30% 概率生成新弹幕
                this.generateRandomDanmaku();
            }
        }, 5000);
    }

    /**
     * 更新进度
     */
    updateProgress() {
        const progressFill = document.getElementById('progress-fill');
        const progressSlider = document.getElementById('progress-slider');
        const currentTime = document.getElementById('current-time');
        
        if (progressFill) {
            const percentage = (this.state.progress / this.state.currentSong.duration) * 100;
            progressFill.style.width = `${percentage}%`;
        }
        
        if (progressSlider) {
            progressSlider.value = this.state.progress;
        }
        
        if (currentTime) {
            currentTime.textContent = this.formatDuration(this.state.progress);
        }
    }

    /**
     * 生成随机弹幕
     */
    generateRandomDanmaku() {
        const messages = [
            '这首歌真好听！',
            '节奏很棒！',
            '喜欢这个旋律',
            '经典老歌了',
            '百听不厌',
            '配合弹幕听歌更有趣',
            '大家一起嗨起来！',
            '音乐无国界'
        ];
        
        const users = ['音乐爱好者', '流行音乐迷', '摇滚青年', '古典乐迷', '电音达人'];
        
        const danmaku = {
            id: `danmaku-${Date.now()}-${Math.random()}`,
            user: users[Math.floor(Math.random() * users.length)],
            content: messages[Math.floor(Math.random() * messages.length)],
            timestamp: Date.now(),
            color: this.getRandomColor()
        };
        
        this.state.danmaku.push(danmaku);
        this.renderDanmaku();
    }

    /**
     * 显示加载状态
     */
    showLoading(show) {
        const loadingEl = document.getElementById('room-loading');
        if (loadingEl) {
            if (show) {
                loadingEl.classList.remove('hidden');
            } else {
                loadingEl.classList.add('hidden');
            }
        }
    }

    /**
     * 显示错误
     */
    showError() {
        const roomContent = document.querySelector('.room-content');
        if (roomContent) {
            roomContent.innerHTML = `
                <div class="text-center py-16">
                    <div class="text-red-500 text-4xl mb-4">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <h3 class="text-xl font-semibold mb-2">加载失败</h3>
                    <p class="text-text-secondary mb-6">${this.state.error}</p>
                    <button id="retry-room-btn" class="btn btn-primary">
                        <i class="fas fa-redo mr-2"></i>
                        重试
                    </button>
                </div>
            `;
            
            const retryBtn = document.getElementById('retry-room-btn');
            if (retryBtn) {
                retryBtn.addEventListener('click', () => {
                    const roomId = this.getRoomIdFromPath();
                    if (roomId) {
                        this.loadRoomData(roomId);
                    }
                });
            }
        }
    }

    /**
     * 格式化时长
     */
    formatDuration(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    /**
     * 格式化时间差
     */
    formatTimeAgo(timestamp) {
        const diff = Date.now() - timestamp;
        const seconds = Math.floor(diff / 1000);
        
        if (seconds < 60) return '刚刚';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟前`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}小时前`;
        return `${Math.floor(seconds / 86400)}天前`;
    }

    /**
     * 获取随机颜色
     */
    getRandomColor() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    /**
     * 添加样式
     */
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .room-page {
                background: var(--bg-secondary);
                min-height: 100vh;
            }
            
            .room-header {
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border-bottom: 1px solid var(--glass-border);
                position: sticky;
                top: 0;
                z-index: 50;
            }
            
            .room-content {
                padding-top: 2rem;
            }
            
            .music-player {
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 16px;
                padding: 2rem;
                margin-bottom: 2rem;
            }
            
            .player-cover {
                position: relative;
                margin-bottom: 2rem;
                border-radius: 12px;
                overflow: hidden;
            }
            
            .player-overlay {
                position: absolute;
                bottom: 0;
                left: 0;
                right: 0;
                background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
                padding: 2rem 1.5rem 1.5rem;
                color: white;
            }
            
            .song-info h3 {
                font-size: 1.5rem;
                font-weight: 600;
                margin-bottom: 0.5rem;
            }
            
            .player-controls {
                display: flex;
                flex-direction: column;
                gap: 1.5rem;
            }
            
            .progress-container {
                display: flex;
                align-items: center;
                gap: 1rem;
            }
            
            .progress-bar {
                flex: 1;
                height: 6px;
                background: var(--glass-border);
                border-radius: 3px;
                position: relative;
                cursor: pointer;
            }
            
            .progress-fill {
                height: 100%;
                background: var(--primary);
                border-radius: 3px;
                transition: width 0.1s ease;
            }
            
            .progress-slider {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                opacity: 0;
                cursor: pointer;
            }
            
            .time-label {
                font-size: 0.875rem;
                color: var(--text-secondary);
                min-width: 45px;
            }
            
            .control-buttons {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 2rem;
            }
            
            .control-btn {
                background: none;
                border: none;
                color: var(--text-primary);
                font-size: 1.5rem;
                cursor: pointer;
                transition: all 0.2s ease;
                padding: 0.5rem;
                border-radius: 50%;
            }
            
            .control-btn:hover {
                background: var(--glass-bg);
                transform: scale(1.1);
            }
            
            .play-btn {
                font-size: 2rem;
                background: var(--primary);
                color: white;
                width: 60px;
                height: 60px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .play-btn:hover {
                background: var(--primary-dark);
            }
            
            .volume-control {
                display: flex;
                align-items: center;
                gap: 1rem;
                justify-content: center;
            }
            
            .volume-slider {
                width: 100px;
                height: 4px;
                background: var(--glass-border);
                border-radius: 2px;
                outline: none;
                cursor: pointer;
            }
            
            .playlist-section {
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 16px;
                padding: 1.5rem;
            }
            
            .playlist-container {
                max-height: 300px;
                overflow-y: auto;
            }
            
            .playlist-item {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 1rem;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .playlist-item:hover {
                background: var(--glass-bg);
            }
            
            .playlist-item.active {
                background: var(--primary-light);
                border-left: 4px solid var(--primary);
            }
            
            .playlist-cover {
                width: 50px;
                height: 50px;
                border-radius: 8px;
                object-fit: cover;
            }
            
            .playlist-info {
                flex: 1;
            }
            
            .playlist-title {
                font-weight: 500;
                margin-bottom: 0.25rem;
            }
            
            .playlist-artist {
                font-size: 0.875rem;
                color: var(--text-secondary);
            }
            
            .playlist-duration {
                font-size: 0.875rem;
                color: var(--text-secondary);
            }
            
            .playlist-action {
                background: none;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 50%;
                transition: all 0.2s ease;
            }
            
            .playlist-action:hover {
                background: var(--glass-bg);
                color: var(--primary);
            }
            
            .room-sidebar {
                display: flex;
                flex-direction: column;
                gap: 1.5rem;
            }
            
            .members-section, .danmaku-section {
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 16px;
                padding: 1.5rem;
            }
            
            .members-list {
                max-height: 200px;
                overflow-y: auto;
            }
            
            .member-item {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 0.75rem;
                border-radius: 8px;
                transition: all 0.2s ease;
                position: relative;
            }
            
            .member-item:hover {
                background: var(--glass-bg);
            }
            
            .member-avatar {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                object-fit: cover;
            }
            
            .member-info {
                flex: 1;
            }
            
            .member-name {
                font-weight: 500;
                display: flex;
                align-items: center;
            }
            
            .member-status {
                font-size: 0.75rem;
                color: var(--text-secondary);
            }
            
            .status-indicator {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                position: absolute;
                top: 8px;
                right: 8px;
            }
            
            .member-item.offline {
                opacity: 0.6;
            }
            
            .danmaku-container {
                max-height: 300px;
                overflow-y: auto;
                padding: 1rem;
                background: var(--bg-primary);
                border-radius: 8px;
            }
            
            .danmaku-item {
                margin-bottom: 1rem;
                padding: 0.75rem;
                border-radius: 8px;
                background: var(--glass-bg);
                animation: slideIn 0.3s ease;
            }
            
            .danmaku-user {
                font-size: 0.875rem;
                font-weight: 500;
                margin-bottom: 0.25rem;
            }
            
            .danmaku-content {
                margin-bottom: 0.25rem;
            }
            
            .danmaku-time {
                font-size: 0.75rem;
                color: var(--text-secondary);
            }
            
            .danmaku-input {
                display: flex;
                gap: 0.5rem;
                margin-top: 1rem;
            }
            
            .danmaku-input-field {
                flex: 1;
                background: var(--bg-primary);
                border: 1px solid var(--glass-border);
                border-radius: 8px;
                padding: 0.75rem;
                color: var(--text-primary);
                outline: none;
                transition: all 0.2s ease;
            }
            
            .danmaku-input-field:focus {
                border-color: var(--primary);
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
            }
            
            .loading-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
            }
            
            .loading-content {
                text-align: center;
                color: white;
            }
            
            @keyframes slideIn {
                from {
                    opacity: 0;
                    transform: translateY(10px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @media (max-width: 1024px) {
                .room-sidebar {
                    order: -1;
                }
                
                .members-section {
                    order: 2;
                }
                
                .danmaku-section {
                    order: 1;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 销毁组件
     */
    destroy() {
        console.log('🎵 销毁房间页面组件');
        
        // 清除定时器
        if (this.timers.progress) {
            clearInterval(this.timers.progress);
        }
        
        if (this.timers.danmaku) {
            clearInterval(this.timers.danmaku);
        }
        
        // 移除事件监听器
        const elements = [
            'back-btn', 'play-pause-btn', 'prev-btn', 'next-btn',
            'volume-slider', 'progress-slider', 'danmaku-input',
            'send-danmaku-btn', 'leave-room-btn', 'invite-btn'
        ];
        
        elements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.removeEventListener('click', this[id.replace(/-/g, '')]);
            }
        });
        
        // 移除样式
        const style = document.querySelector('style[data-room-styles]');
        if (style) {
            style.remove();
        }
    }
}

export default RoomPage;