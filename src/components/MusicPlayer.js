/**
 * 音乐播放器组件
 * 提供完整的音乐播放功能
 */
export class MusicPlayer {
    constructor(options = {}) {
        this.props = options.props || {};
        this.onPlay = options.onPlay;
        this.onPause = options.onPause;
        this.onNext = options.onNext;
        this.onPrevious = options.onPrevious;
        this.onVolumeChange = options.onVolumeChange;
        this.onProgressChange = options.onProgressChange;
        
        // 播放器状态
        this.state = {
            isPlaying: false,
            isLoading: false,
            currentTime: 0,
            duration: 0,
            volume: 0.7,
            isMuted: false,
            isRepeat: false,
            isShuffle: false,
            currentTrack: null,
            playlist: [],
            currentIndex: 0
        };
        
        // 音频元素
        this.audio = null;
        
        // 定时器
        this.progressTimer = null;
        
        // 绑定方法
        this.handlePlay = this.handlePlay.bind(this);
        this.handlePause = this.handlePause.bind(this);
        this.handleNext = this.handleNext.bind(this);
        this.handlePrevious = this.handlePrevious.bind(this);
        this.handleVolumeChange = this.handleVolumeChange.bind(this);
        this.handleProgressChange = this.handleProgressChange.bind(this);
        this.handleRepeatToggle = this.handleRepeatToggle.bind(this);
        this.handleShuffleToggle = this.handleShuffleToggle.bind(this);
        this.handleMuteToggle = this.handleMuteToggle.bind(this);
        this.handleTrackSelect = this.handleTrackSelect.bind(this);
        this.handlePlaylistToggle = this.handlePlaylistToggle.bind(this);
        this.handleTimeUpdate = this.handleTimeUpdate.bind(this);
        this.handleLoadedMetadata = this.handleLoadedMetadata.bind(this);
        this.handleEnded = this.handleEnded.bind(this);
        this.handleError = this.handleError.bind(this);
    }

    /**
     * 渲染组件
     */
    async render() {
        console.log('ℹ️ 渲染音乐播放器组件');
        
        return `
            <div class="music-player" id="music-player">
                <!-- 播放器主体 -->
                <div class="player-main">
                    <!-- 当前播放信息 -->
                    <div class="player-info">
                        <div class="track-artwork">
                            <img src="${this.state.currentTrack?.artwork || '/assets/images/default-artwork.jpg'}" 
                                 alt="专辑封面" 
                                 class="artwork-image">
                            <div class="artwork-overlay">
                                <button class="artwork-play-btn" id="artwork-play-btn">
                                    <i class="fas fa-play"></i>
                                </button>
                            </div>
                        </div>
                        
                        <div class="track-details">
                            <div class="track-title">${this.state.currentTrack?.title || '未选择歌曲'}</div>
                            <div class="track-artist">${this.state.currentTrack?.artist || '未知艺术家'}</div>
                            <div class="track-album">${this.state.currentTrack?.album || ''}</div>
                        </div>
                    </div>
                    
                    <!-- 播放控制 -->
                    <div class="player-controls">
                        <!-- 进度条 -->
                        <div class="progress-container">
                            <div class="time-display current-time">${this.formatTime(this.state.currentTime)}</div>
                            <div class="progress-bar-container">
                                <div class="progress-bar" id="progress-bar">
                                    <div class="progress-fill" id="progress-fill" style="width: ${this.getProgressPercentage()}%"></div>
                                    <div class="progress-handle" id="progress-handle" style="left: ${this.getProgressPercentage()}%"></div>
                                </div>
                            </div>
                            <div class="time-display duration">${this.formatTime(this.state.duration)}</div>
                        </div>
                        
                        <!-- 控制按钮 -->
                        <div class="control-buttons">
                            <button class="control-btn" id="shuffle-btn" title="随机播放">
                                <i class="fas fa-random"></i>
                            </button>
                            <button class="control-btn" id="previous-btn" title="上一首">
                                <i class="fas fa-step-backward"></i>
                            </button>
                            <button class="control-btn play-pause-btn" id="play-pause-btn" title="播放/暂停">
                                <i class="fas ${this.state.isPlaying ? 'fa-pause' : 'fa-play'}"></i>
                            </button>
                            <button class="control-btn" id="next-btn" title="下一首">
                                <i class="fas fa-step-forward"></i>
                            </button>
                            <button class="control-btn" id="repeat-btn" title="循环播放">
                                <i class="fas fa-redo"></i>
                            </button>
                        </div>
                    </div>
                    
                    <!-- 音量和其他控制 -->
                    <div class="player-extras">
                        <div class="volume-control">
                            <button class="control-btn" id="mute-btn" title="静音">
                                <i class="fas ${this.state.isMuted || this.state.volume === 0 ? 'fa-volume-mute' : this.state.volume < 0.5 ? 'fa-volume-down' : 'fa-volume-up'}"></i>
                            </button>
                            <div class="volume-slider-container">
                                <div class="volume-slider" id="volume-slider">
                                    <div class="volume-fill" id="volume-fill" style="width: ${this.state.volume * 100}%"></div>
                                    <div class="volume-handle" id="volume-handle" style="left: ${this.state.volume * 100}%"></div>
                                </div>
                            </div>
                        </div>
                        
                        <button class="control-btn" id="playlist-btn" title="播放列表">
                            <i class="fas fa-list"></i>
                        </button>
                        
                        <button class="control-btn" id="fullscreen-btn" title="全屏">
                            <i class="fas fa-expand"></i>
                        </button>
                    </div>
                </div>
                
                <!-- 播放列表面板 -->
                <div class="playlist-panel" id="playlist-panel">
                    <div class="playlist-header">
                        <h3 class="playlist-title">播放列表</h3>
                        <button class="playlist-close" id="playlist-close">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="playlist-content">
                        <div class="playlist-stats">
                            <span class="playlist-count">${this.state.playlist.length} 首歌曲</span>
                            <span class="playlist-duration">总时长: ${this.calculateTotalDuration()}</span>
                        </div>
                        
                        <div class="playlist-tracks" id="playlist-tracks">
                            ${this.renderPlaylistTracks()}
                        </div>
                    </div>
                </div>
                
                <!-- 音频元素 -->
                <audio id="audio-element" preload="metadata"></audio>
            </div>
        `;
    }

    /**
     * 渲染播放列表轨道
     */
    renderPlaylistTracks() {
        return this.state.playlist.map((track, index) => `
            <div class="playlist-track ${index === this.state.currentIndex ? 'active' : ''}" 
                 data-index="${index}">
                <div class="track-number">${index + 1}</div>
                <div class="track-info">
                    <div class="track-title">${track.title}</div>
                    <div class="track-artist">${track.artist}</div>
                </div>
                <div class="track-duration">${this.formatTime(track.duration || 0)}</div>
                <div class="track-actions">
                    <button class="track-action-btn" data-action="remove" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    /**
     * 组件挂载
     */
    async mount() {
        console.log('ℹ️ 音乐播放器组件挂载');
        
        // 获取音频元素
        this.audio = document.getElementById('audio-element');
        if (!this.audio) {
            console.error('❌ 音频元素未找到');
            return;
        }
        
        // 绑定音频事件
        this.bindAudioEvents();
        
        // 绑定UI事件
        this.bindUIEvents();
        
        // 添加样式
        this.addStyles();
        
        // 初始化播放器状态
        this.initializePlayer();
    }

    /**
     * 绑定音频事件
     */
    bindAudioEvents() {
        if (!this.audio) return;
        
        this.audio.addEventListener('timeupdate', this.handleTimeUpdate);
        this.audio.addEventListener('loadedmetadata', this.handleLoadedMetadata);
        this.audio.addEventListener('ended', this.handleEnded);
        this.audio.addEventListener('error', this.handleError);
        this.audio.addEventListener('loadstart', () => {
            this.state.isLoading = true;
            this.updateLoadingState();
        });
        this.audio.addEventListener('canplay', () => {
            this.state.isLoading = false;
            this.updateLoadingState();
        });
    }

    /**
     * 绑定UI事件
     */
    bindUIEvents() {
        // 播放/暂停按钮
        const playPauseBtn = document.getElementById('play-pause-btn');
        const artworkPlayBtn = document.getElementById('artwork-play-btn');
        
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => {
                this.state.isPlaying ? this.handlePause() : this.handlePlay();
            });
        }
        
        if (artworkPlayBtn) {
            artworkPlayBtn.addEventListener('click', () => {
                this.state.isPlaying ? this.handlePause() : this.handlePlay();
            });
        }
        
        // 上一首/下一首按钮
        const previousBtn = document.getElementById('previous-btn');
        const nextBtn = document.getElementById('next-btn');
        
        if (previousBtn) {
            previousBtn.addEventListener('click', this.handlePrevious);
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', this.handleNext);
        }
        
        // 循环/随机播放按钮
        const repeatBtn = document.getElementById('repeat-btn');
        const shuffleBtn = document.getElementById('shuffle-btn');
        
        if (repeatBtn) {
            repeatBtn.addEventListener('click', this.handleRepeatToggle);
        }
        if (shuffleBtn) {
            shuffleBtn.addEventListener('click', this.handleShuffleToggle);
        }
        
        // 静音按钮
        const muteBtn = document.getElementById('mute-btn');
        if (muteBtn) {
            muteBtn.addEventListener('click', this.handleMuteToggle);
        }
        
        // 播放列表按钮
        const playlistBtn = document.getElementById('playlist-btn');
        const playlistClose = document.getElementById('playlist-close');
        
        if (playlistBtn) {
            playlistBtn.addEventListener('click', this.handlePlaylistToggle);
        }
        if (playlistClose) {
            playlistClose.addEventListener('click', this.handlePlaylistToggle);
        }
        
        // 进度条拖拽
        this.bindProgressDrag();
        
        // 音量条拖拽
        this.bindVolumeDrag();
        
        // 播放列表轨道点击
        this.bindPlaylistEvents();
    }

    /**
     * 绑定进度条拖拽
     */
    bindProgressDrag() {
        const progressBar = document.getElementById('progress-bar');
        const progressHandle = document.getElementById('progress-handle');
        
        if (!progressBar || !progressHandle) return;
        
        let isDragging = false;
        
        const handleMouseDown = (e) => {
            isDragging = true;
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            e.preventDefault();
        };
        
        const handleMouseMove = (e) => {
            if (!isDragging) return;
            
            const rect = progressBar.getBoundingClientRect();
            const percentage = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const time = percentage * this.state.duration;
            
            this.updateProgress(time);
        };
        
        const handleMouseUp = () => {
            if (!isDragging) return;
            isDragging = false;
            
            const rect = progressBar.getBoundingClientRect();
            const percentage = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            const time = percentage * this.state.duration;
            
            this.seekTo(time);
            
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
        
        progressHandle.addEventListener('mousedown', handleMouseDown);
        progressBar.addEventListener('click', (e) => {
            const rect = progressBar.getBoundingClientRect();
            const percentage = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const time = percentage * this.state.duration;
            this.seekTo(time);
        });
    }

    /**
     * 绑定音量拖拽
     */
    bindVolumeDrag() {
        const volumeSlider = document.getElementById('volume-slider');
        const volumeHandle = document.getElementById('volume-handle');
        
        if (!volumeSlider || !volumeHandle) return;
        
        let isDragging = false;
        
        const handleMouseDown = (e) => {
            isDragging = true;
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            e.preventDefault();
        };
        
        const handleMouseMove = (e) => {
            if (!isDragging) return;
            
            const rect = volumeSlider.getBoundingClientRect();
            const volume = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            this.setVolume(volume);
        };
        
        const handleMouseUp = () => {
            isDragging = false;
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
        
        volumeHandle.addEventListener('mousedown', handleMouseDown);
        volumeSlider.addEventListener('click', (e) => {
            const rect = volumeSlider.getBoundingClientRect();
            const volume = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            this.setVolume(volume);
        });
    }

    /**
     * 绑定播放列表事件
     */
    bindPlaylistEvents() {
        const playlistTracks = document.getElementById('playlist-tracks');
        if (!playlistTracks) return;
        
        playlistTracks.addEventListener('click', (e) => {
            const trackElement = e.target.closest('.playlist-track');
            if (!trackElement) return;
            
            const index = parseInt(trackElement.dataset.index);
            
            // 检查是否是删除按钮
            const actionBtn = e.target.closest('.track-action-btn');
            if (actionBtn && actionBtn.dataset.action === 'remove') {
                this.removeTrack(index);
                return;
            }
            
            // 播放选中的轨道
            this.playTrack(index);
        });
    }

    /**
     * 处理播放
     */
    handlePlay() {
        if (!this.audio || !this.state.currentTrack) return;
        
        this.audio.play().then(() => {
            this.state.isPlaying = true;
            this.updatePlayPauseButton();
            this.startProgressTimer();
            
            if (this.onPlay) {
                this.onPlay(this.state.currentTrack);
            }
            
            console.log('ℹ️ 开始播放:', this.state.currentTrack.title);
        }).catch(error => {
            console.error('❌ 播放失败:', error);
            this.handleError(error);
        });
    }

    /**
     * 处理暂停
     */
    handlePause() {
        if (!this.audio) return;
        
        this.audio.pause();
        this.state.isPlaying = false;
        this.updatePlayPauseButton();
        this.stopProgressTimer();
        
        if (this.onPause) {
            this.onPause();
        }
        
        console.log('ℹ️ 暂停播放');
    }

    /**
     * 处理下一首
     */
    handleNext() {
        if (this.state.playlist.length === 0) return;
        
        let nextIndex;
        
        if (this.state.isShuffle) {
            // 随机播放
            do {
                nextIndex = Math.floor(Math.random() * this.state.playlist.length);
            } while (nextIndex === this.state.currentIndex && this.state.playlist.length > 1);
        } else {
            // 顺序播放
            nextIndex = (this.state.currentIndex + 1) % this.state.playlist.length;
        }
        
        this.playTrack(nextIndex);
        
        if (this.onNext) {
            this.onNext(this.state.playlist[nextIndex]);
        }
    }

    /**
     * 处理上一首
     */
    handlePrevious() {
        if (this.state.playlist.length === 0) return;
        
        let prevIndex;
        
        if (this.state.isShuffle) {
            // 随机播放
            do {
                prevIndex = Math.floor(Math.random() * this.state.playlist.length);
            } while (prevIndex === this.state.currentIndex && this.state.playlist.length > 1);
        } else {
            // 顺序播放
            prevIndex = this.state.currentIndex === 0 ? this.state.playlist.length - 1 : this.state.currentIndex - 1;
        }
        
        this.playTrack(prevIndex);
        
        if (this.onPrevious) {
            this.onPrevious(this.state.playlist[prevIndex]);
        }
    }

    /**
     * 处理循环切换
     */
    handleRepeatToggle() {
        this.state.isRepeat = !this.state.isRepeat;
        this.updateRepeatButton();
        
        if (this.audio) {
            this.audio.loop = this.state.isRepeat;
        }
        
        console.log('ℹ️ 循环播放:', this.state.isRepeat ? '开启' : '关闭');
    }

    /**
     * 处理随机播放切换
     */
    handleShuffleToggle() {
        this.state.isShuffle = !this.state.isShuffle;
        this.updateShuffleButton();
        
        console.log('ℹ️ 随机播放:', this.state.isShuffle ? '开启' : '关闭');
    }

    /**
     * 处理静音切换
     */
    handleMuteToggle() {
        this.state.isMuted = !this.state.isMuted;
        
        if (this.audio) {
            this.audio.muted = this.state.isMuted;
        }
        
        this.updateMuteButton();
        console.log('ℹ️ 静音:', this.state.isMuted ? '开启' : '关闭');
    }

    /**
     * 处理播放列表切换
     */
    handlePlaylistToggle() {
        const playlistPanel = document.getElementById('playlist-panel');
        if (!playlistPanel) return;
        
        playlistPanel.classList.toggle('show');
        
        // 更新播放列表显示
        this.updatePlaylistDisplay();
    }

    /**
     * 处理时间更新
     */
    handleTimeUpdate() {
        if (!this.audio) return;
        
        this.state.currentTime = this.audio.currentTime;
        this.updateProgressDisplay();
    }

    /**
     * 处理元数据加载
     */
    handleLoadedMetadata() {
        if (!this.audio) return;
        
        this.state.duration = this.audio.duration;
        this.updateDurationDisplay();
        
        console.log('ℹ️ 音频元数据加载完成，时长:', this.formatTime(this.state.duration));
    }

    /**
     * 处理播放结束
     */
    handleEnded() {
        console.log('ℹ️ 播放结束');
        
        if (this.state.isRepeat) {
            // 如果开启了循环，重新播放当前歌曲
            this.audio.currentTime = 0;
            this.handlePlay();
        } else {
            // 播放下一首
            this.handleNext();
        }
    }

    /**
     * 处理错误
     */
    handleError(error) {
        console.error('❌ 播放器错误:', error);
        
        this.state.isLoading = false;
        this.state.isPlaying = false;
        this.updateLoadingState();
        this.updatePlayPauseButton();
        
        // 显示错误通知
        if (window.App && window.App.showNotification) {
            window.App.showNotification('播放失败，请检查音频文件', 'error');
        }
    }

    /**
     * 播放指定轨道
     */
    playTrack(index) {
        if (index < 0 || index >= this.state.playlist.length) return;
        
        const track = this.state.playlist[index];
        if (!track) return;
        
        // 停止当前播放
        if (this.state.isPlaying) {
            this.handlePause();
        }
        
        // 更新状态
        this.state.currentIndex = index;
        this.state.currentTrack = track;
        this.state.currentTime = 0;
        
        // 加载新音频
        if (this.audio && track.url) {
            this.audio.src = track.url;
            this.audio.load();
            
            // 自动播放
            this.audio.addEventListener('canplay', () => {
                this.handlePlay();
            }, { once: true });
        }
        
        // 更新UI
        this.updateTrackDisplay();
        this.updatePlaylistDisplay();
        
        console.log('ℹ️ 播放轨道:', track.title);
    }

    /**
     * 添加轨道到播放列表
     */
    addTrack(track) {
        this.state.playlist.push(track);
        this.updatePlaylistDisplay();
        
        console.log('ℹ️ 添加轨道到播放列表:', track.title);
    }

    /**
     * 从播放列表移除轨道
     */
    removeTrack(index) {
        if (index < 0 || index >= this.state.playlist.length) return;
        
        const removedTrack = this.state.playlist.splice(index, 1)[0];
        
        // 调整当前索引
        if (index < this.state.currentIndex) {
            this.state.currentIndex--;
        } else if (index === this.state.currentIndex) {
            // 如果删除的是当前播放的歌曲
            if (this.state.playlist.length === 0) {
                // 播放列表为空
                this.state.currentTrack = null;
                this.state.currentIndex = 0;
                if (this.state.isPlaying) {
                    this.handlePause();
                }
            } else {
                // 播放下一首或上一首
                const newIndex = Math.min(index, this.state.playlist.length - 1);
                this.playTrack(newIndex);
            }
        }
        
        this.updatePlaylistDisplay();
        
        console.log('ℹ️ 从播放列表移除轨道:', removedTrack.title);
    }

    /**
     * 设置音量
     */
    setVolume(volume) {
        this.state.volume = Math.max(0, Math.min(1, volume));
        
        if (this.audio) {
            this.audio.volume = this.state.volume;
        }
        
        this.updateVolumeDisplay();
        
        if (this.onVolumeChange) {
            this.onVolumeChange(this.state.volume);
        }
    }

    /**
     * 跳转到指定时间
     */
    seekTo(time) {
        if (!this.audio) return;
        
        const newTime = Math.max(0, Math.min(this.state.duration, time));
        this.audio.currentTime = newTime;
        this.state.currentTime = newTime;
        this.updateProgressDisplay();
        
        if (this.onProgressChange) {
            this.onProgressChange(newTime);
        }
    }

    /**
     * 初始化播放器
     */
    initializePlayer() {
        // 从本地存储加载状态
        const savedVolume = localStorage.getItem('player_volume');
        const savedRepeat = localStorage.getItem('player_repeat');
        const savedShuffle = localStorage.getItem('player_shuffle');
        
        if (savedVolume !== null) {
            this.setVolume(parseFloat(savedVolume));
        }
        
        if (savedRepeat !== null) {
            this.state.isRepeat = savedRepeat === 'true';
            this.updateRepeatButton();
        }
        
        if (savedShuffle !== null) {
            this.state.isShuffle = savedShuffle === 'true';
            this.updateShuffleButton();
        }
        
        // 设置音频初始属性
        if (this.audio) {
            this.audio.volume = this.state.volume;
            this.audio.loop = this.state.isRepeat;
        }
        
        console.log('ℹ️ 播放器初始化完成');
    }

    /**
     * 更新播放/暂停按钮
     */
    updatePlayPauseButton() {
        const playPauseBtn = document.getElementById('play-pause-btn');
        const artworkPlayBtn = document.getElementById('artwork-play-btn');
        
        if (playPauseBtn) {
            const icon = playPauseBtn.querySelector('i');
            if (icon) {
                icon.className = `fas ${this.state.isPlaying ? 'fa-pause' : 'fa-play'}`;
            }
        }
        
        if (artworkPlayBtn) {
            const icon = artworkPlayBtn.querySelector('i');
            if (icon) {
                icon.className = `fas ${this.state.isPlaying ? 'fa-pause' : 'fa-play'}`;
            }
        }
    }

    /**
     * 更新循环按钮
     */
    updateRepeatButton() {
        const repeatBtn = document.getElementById('repeat-btn');
        if (repeatBtn) {
            repeatBtn.classList.toggle('active', this.state.isRepeat);
        }
        
        // 保存状态
        localStorage.setItem('player_repeat', this.state.isRepeat);
    }

    /**
     * 更新随机播放按钮
     */
    updateShuffleButton() {
        const shuffleBtn = document.getElementById('shuffle-btn');
        if (shuffleBtn) {
            shuffleBtn.classList.toggle('active', this.state.isShuffle);
        }
        
        // 保存状态
        localStorage.setItem('player_shuffle', this.state.isShuffle);
    }

    /**
     * 更新静音按钮
     */
    updateMuteButton() {
        const muteBtn = document.getElementById('mute-btn');
        if (muteBtn) {
            const icon = muteBtn.querySelector('i');
            if (icon) {
                icon.className = `fas ${this.state.isMuted || this.state.volume === 0 ? 'fa-volume-mute' : this.state.volume < 0.5 ? 'fa-volume-down' : 'fa-volume-up'}`;
            }
        }
    }

    /**
     * 更新加载状态
     */
    updateLoadingState() {
        const player = document.getElementById('music-player');
        if (player) {
            player.classList.toggle('loading', this.state.isLoading);
        }
    }

    /**
     * 更新轨道显示
     */
    updateTrackDisplay() {
        const title = document.querySelector('.track-title');
        const artist = document.querySelector('.track-artist');
        const album = document.querySelector('.track-album');
        const artwork = document.querySelector('.artwork-image');
        
        if (title) {
            title.textContent = this.state.currentTrack?.title || '未选择歌曲';
        }
        if (artist) {
            artist.textContent = this.state.currentTrack?.artist || '未知艺术家';
        }
        if (album) {
            album.textContent = this.state.currentTrack?.album || '';
        }
        if (artwork) {
            artwork.src = this.state.currentTrack?.artwork || '/assets/images/default-artwork.jpg';
        }
    }

    /**
     * 更新进度显示
     */
    updateProgressDisplay() {
        const progressFill = document.getElementById('progress-fill');
        const progressHandle = document.getElementById('progress-handle');
        const currentTime = document.querySelector('.current-time');
        
        const percentage = this.getProgressPercentage();
        
        if (progressFill) {
            progressFill.style.width = `${percentage}%`;
        }
        if (progressHandle) {
            progressHandle.style.left = `${percentage}%`;
        }
        if (currentTime) {
            currentTime.textContent = this.formatTime(this.state.currentTime);
        }
    }

    /**
     * 更新时长显示
     */
    updateDurationDisplay() {
        const duration = document.querySelector('.duration');
        if (duration) {
            duration.textContent = this.formatTime(this.state.duration);
        }
    }

    /**
     * 更新音量显示
     */
    updateVolumeDisplay() {
        const volumeFill = document.getElementById('volume-fill');
        const volumeHandle = document.getElementById('volume-handle');
        
        if (volumeFill) {
            volumeFill.style.width = `${this.state.volume * 100}%`;
        }
        if (volumeHandle) {
            volumeHandle.style.left = `${this.state.volume * 100}%`;
        }
        
        this.updateMuteButton();
    }

    /**
     * 更新播放列表显示
     */
    updatePlaylistDisplay() {
        const playlistTracks = document.getElementById('playlist-tracks');
        const playlistCount = document.querySelector('.playlist-count');
        const playlistDuration = document.querySelector('.playlist-duration');
        
        if (playlistTracks) {
            playlistTracks.innerHTML = this.renderPlaylistTracks();
        }
        if (playlistCount) {
            playlistCount.textContent = `${this.state.playlist.length} 首歌曲`;
        }
        if (playlistDuration) {
            playlistDuration.textContent = `总时长: ${this.calculateTotalDuration()}`;
        }
    }

    /**
     * 开始进度定时器
     */
    startProgressTimer() {
        this.stopProgressTimer();
        
        this.progressTimer = setInterval(() => {
            if (this.audio && this.state.isPlaying) {
                this.state.currentTime = this.audio.currentTime;
                this.updateProgressDisplay();
            }
        }, 100);
    }

    /**
     * 停止进度定时器
     */
    stopProgressTimer() {
        if (this.progressTimer) {
            clearInterval(this.progressTimer);
            this.progressTimer = null;
        }
    }

    /**
     * 获取进度百分比
     */
    getProgressPercentage() {
        if (this.state.duration === 0) return 0;
        return (this.state.currentTime / this.state.duration) * 100;
    }

    /**
     * 格式化时间
     */
    formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return '0:00';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    /**
     * 计算总时长
     */
    calculateTotalDuration() {
        const totalSeconds = this.state.playlist.reduce((total, track) => {
            return total + (track.duration || 0);
        }, 0);
        
        return this.formatTime(totalSeconds);
    }

    /**
     * 添加样式
     */
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .music-player {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border-top: 1px solid var(--glass-border);
                z-index: 1000;
                transition: all 0.3s ease;
            }
            
            .music-player.loading {
                pointer-events: none;
            }
            
            .player-main {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 1rem;
                max-width: 1200px;
                margin: 0 auto;
                gap: 2rem;
            }
            
            .player-info {
                display: flex;
                align-items: center;
                gap: 1rem;
                flex: 0 0 300px;
            }
            
            .track-artwork {
                position: relative;
                width: 60px;
                height: 60px;
                border-radius: 8px;
                overflow: hidden;
                flex-shrink: 0;
            }
            
            .artwork-image {
                width: 100%;
                height: 100%;
                object-fit: cover;
                transition: transform 0.3s ease;
            }
            
            .artwork-overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 0.3s ease;
            }
            
            .track-artwork:hover .artwork-overlay {
                opacity: 1;
            }
            
            .track-artwork:hover .artwork-image {
                transform: scale(1.1);
            }
            
            .artwork-play-btn {
                background: rgba(255, 255, 255, 0.9);
                border: none;
                border-radius: 50%;
                width: 32px;
                height: 32px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: all 0.3s ease;
                color: var(--text-primary);
            }
            
            .artwork-play-btn:hover {
                background: white;
                transform: scale(1.1);
            }
            
            .track-details {
                flex: 1;
                min-width: 0;
            }
            
            .track-title {
                font-weight: 600;
                color: var(--text-primary);
                margin-bottom: 0.25rem;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .track-artist {
                color: var(--text-secondary);
                font-size: 0.875rem;
                margin-bottom: 0.25rem;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .track-album {
                color: var(--text-muted);
                font-size: 0.75rem;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .player-controls {
                flex: 1;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1rem;
                min-width: 0;
            }
            
            .progress-container {
                display: flex;
                align-items: center;
                gap: 1rem;
                width: 100%;
                max-width: 500px;
            }
            
            .time-display {
                font-size: 0.75rem;
                color: var(--text-secondary);
                min-width: 40px;
                text-align: center;
            }
            
            .progress-bar-container {
                flex: 1;
                position: relative;
            }
            
            .progress-bar {
                position: relative;
                height: 4px;
                background: var(--glass-border);
                border-radius: 2px;
                cursor: pointer;
                overflow: hidden;
            }
            
            .progress-fill {
                position: absolute;
                top: 0;
                left: 0;
                height: 100%;
                background: linear-gradient(90deg, var(--primary), var(--secondary));
                border-radius: 2px;
                transition: width 0.1s ease;
            }
            
            .progress-handle {
                position: absolute;
                top: 50%;
                width: 12px;
                height: 12px;
                background: white;
                border: 2px solid var(--primary);
                border-radius: 50%;
                transform: translate(-50%, -50%);
                cursor: grab;
                opacity: 0;
                transition: opacity 0.3s ease;
            }
            
            .progress-bar:hover .progress-handle {
                opacity: 1;
            }
            
            .control-buttons {
                display: flex;
                align-items: center;
                gap: 1rem;
            }
            
            .control-btn {
                background: transparent;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 6px;
                transition: all 0.3s ease;
                font-size: 1rem;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .control-btn:hover {
                background: var(--glass-bg-hover);
                color: var(--primary);
            }
            
            .control-btn.active {
                color: var(--primary);
                background: var(--glass-bg-active);
            }
            
            .play-pause-btn {
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                color: white;
                width: 48px;
                height: 48px;
                border-radius: 50%;
                font-size: 1.25rem;
            }
            
            .play-pause-btn:hover {
                background: linear-gradient(135deg, var(--primary-dark), var(--secondary-dark));
                transform: scale(1.05);
            }
            
            .player-extras {
                display: flex;
                align-items: center;
                gap: 1rem;
                flex: 0 0 200px;
                justify-content: flex-end;
            }
            
            .volume-control {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .volume-slider-container {
                width: 80px;
                position: relative;
            }
            
            .volume-slider {
                position: relative;
                height: 4px;
                background: var(--glass-border);
                border-radius: 2px;
                cursor: pointer;
            }
            
            .volume-fill {
                position: absolute;
                top: 0;
                left: 0;
                height: 100%;
                background: var(--primary);
                border-radius: 2px;
                transition: width 0.1s ease;
            }
            
            .volume-handle {
                position: absolute;
                top: 50%;
                width: 10px;
                height: 10px;
                background: white;
                border: 2px solid var(--primary);
                border-radius: 50%;
                transform: translate(-50%, -50%);
                cursor: grab;
            }
            
            .playlist-panel {
                position: absolute;
                bottom: 100%;
                right: 1rem;
                width: 400px;
                max-height: 500px;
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
            }
            
            .playlist-panel.show {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }
            
            .playlist-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 1rem;
                border-bottom: 1px solid var(--glass-border);
            }
            
            .playlist-title {
                margin: 0;
                font-size: 1.125rem;
                font-weight: 600;
                color: var(--text-primary);
            }
            
            .playlist-close {
                background: transparent;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 6px;
                transition: all 0.3s ease;
            }
            
            .playlist-close:hover {
                background: var(--glass-bg-hover);
                color: var(--primary);
            }
            
            .playlist-content {
                flex: 1;
                overflow-y: auto;
                padding: 1rem;
            }
            
            .playlist-stats {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid var(--glass-border);
                font-size: 0.875rem;
                color: var(--text-secondary);
            }
            
            .playlist-tracks {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .playlist-track {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 0.75rem;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                border: 1px solid transparent;
            }
            
            .playlist-track:hover {
                background: var(--glass-bg-hover);
            }
            
            .playlist-track.active {
                background: var(--glass-bg-active);
                border-color: var(--primary);
            }
            
            .track-number {
                width: 30px;
                text-align: center;
                font-size: 0.875rem;
                color: var(--text-secondary);
            }
            
            .playlist-track.active .track-number {
                color: var(--primary);
                font-weight: 600;
            }
            
            .track-info {
                flex: 1;
                min-width: 0;
            }
            
            .track-title {
                font-weight: 500;
                color: var(--text-primary);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .track-artist {
                font-size: 0.875rem;
                color: var(--text-secondary);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .track-duration {
                font-size: 0.875rem;
                color: var(--text-secondary);
                margin-left: 1rem;
            }
            
            .track-actions {
                margin-left: 1rem;
            }
            
            .track-action-btn {
                background: transparent;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0.25rem;
                border-radius: 4px;
                transition: all 0.3s ease;
                opacity: 0;
            }
            
            .playlist-track:hover .track-action-btn {
                opacity: 1;
            }
            
            .track-action-btn:hover {
                background: var(--glass-bg-hover);
                color: var(--danger);
            }
            
            @media (max-width: 768px) {
                .player-main {
                    flex-direction: column;
                    gap: 1rem;
                    padding: 0.75rem;
                }
                
                .player-info {
                    flex: none;
                    width: 100%;
                    justify-content: center;
                }
                
                .player-controls {
                    flex: none;
                    width: 100%;
                }
                
                .player-extras {
                    flex: none;
                    width: 100%;
                    justify-content: center;
                }
                
                .progress-container {
                    max-width: none;
                }
                
                .playlist-panel {
                    right: 0.5rem;
                    left: 0.5rem;
                    width: auto;
                    max-width: none;
                }
            }
            
            @media (max-width: 480px) {
                .track-artwork {
                    width: 48px;
                    height: 48px;
                }
                
                .track-album {
                    display: none;
                }
                
                .volume-slider-container {
                    width: 60px;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 销毁组件
     */
    destroy() {
        console.log('ℹ️ 音乐播放器组件销毁');
        
        // 停止播放
        if (this.state.isPlaying) {
            this.handlePause();
        }
        
        // 清除定时器
        this.stopProgressTimer();
        
        // 移除音频事件
        if (this.audio) {
            this.audio.removeEventListener('timeupdate', this.handleTimeUpdate);
            this.audio.removeEventListener('loadedmetadata', this.handleLoadedMetadata);
            this.audio.removeEventListener('ended', this.handleEnded);
            this.audio.removeEventListener('error', this.handleError);
        }
        
        // 保存状态
        localStorage.setItem('player_volume', this.state.volume);
        localStorage.setItem('player_repeat', this.state.isRepeat);
        localStorage.setItem('player_shuffle', this.state.isShuffle);
        
        // 移除样式
        const style = document.querySelector('style[data-player-styles]');
        if (style) {
            style.remove();
        }
    }
}

export default MusicPlayer;