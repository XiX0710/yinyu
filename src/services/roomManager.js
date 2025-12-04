// 房间管理服务
class RoomManager {
    constructor() {
        this.rooms = new Map(); // 内存存储房间信息
        this.ROOM_STORAGE_KEY = 'melody_meet_rooms';
        this.MAX_MEMBERS_PER_ROOM = 10; // 每个房间最大成员数
        this.ROOM_INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30分钟无活动自动清理
        this.roomActivityTimers = new Map(); // 房间活动计时器
    }

    /**
     * 初始化房间管理器
     */
    async init() {
        try {
            console.log('房间管理器初始化中...');
            
            // 从localStorage恢复房间数据
            this.restoreRoomsFromStorage();
            
            // 添加一些模拟房间数据（如果没有房间）
            if (this.rooms.size === 0) {
                this.addMockRooms();
            }
            
            // 启动房间清理定时器
            this.startRoomCleanupTimer();
            
            console.log(`房间管理器初始化完成，当前有 ${this.rooms.size} 个房间`);
        } catch (error) {
            console.error('房间管理器初始化失败:', error);
            // 重置并添加模拟房间
            this.rooms.clear();
            this.addMockRooms();
            console.log('使用默认房间数据继续');
        }
    }

    /**
     * 添加模拟房间数据
     */
    addMockRooms() {
        console.log('添加模拟房间数据...');
        
        const mockRooms = [
            {
                roomName: '周杰伦夜曲共听',
                songTitle: '夜曲 - 周杰伦'
            },
            {
                roomName: '流行音乐分享会',
                songTitle: '起风了 - 买辣椒也用券'
            },
            {
                roomName: '古典音乐欣赏',
                songTitle: '月光奏鸣曲 - 贝多芬'
            },
            {
                roomName: '电音派对',
                songTitle: 'Faded - Alan Walker'
            },
            {
                roomName: '民谣小聚',
                songTitle: '成都 - 赵雷'
            }
        ];

        mockRooms.forEach(roomInfo => {
            const room = this.createRoom(roomInfo.roomName, roomInfo.songTitle);
            // 为每个房间添加1-3个模拟成员
            const memberCount = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < memberCount; i++) {
                const mockUserId = `mock_user_${Date.now()}_${i}`;
                room.members.push(mockUserId);
            }
            // 添加一些模拟弹幕
            this.addMockDanmakus(room.roomId);
        });

        this.saveRoomsToStorage();
        console.log(`已添加 ${mockRooms.length} 个模拟房间`);
    }

    /**
     * 为房间添加模拟弹幕
     * @param {string} roomId 房间ID
     */
    addMockDanmakus(roomId) {
        const room = this.getRoom(roomId);
        if (!room) return;

        const mockDanmakus = [
            { content: '这首歌太好听了！', timestamp_sec: 30 },
            { content: '旋律很动人', timestamp_sec: 60 },
            { content: '回忆杀啊', timestamp_sec: 90 },
            { content: '音乐真的能治愈', timestamp_sec: 120 },
            { content: '这里的氛围真好', timestamp_sec: 150 }
        ];

        mockDanmakus.forEach(danmaku => {
            const mockDanmaku = {
                danmakuId: this.generateDanmakuId(),
                userId: `mock_user_${Math.floor(Math.random() * 1000)}`,
                content: danmaku.content,
                timestamp_sec: danmaku.timestamp_sec,
                sentAt: new Date(Date.now() - (150 - danmaku.timestamp_sec) * 1000)
            };
            room.danmakus.push(mockDanmaku);
        });
    }

    /**
     * 生成唯一的房间ID
     * @returns {string} 唯一房间ID
     */
    generateRoomId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 9);
        return `room_${timestamp}_${random}`;
    }

    /**
     * 生成唯一的弹幕ID
     * @returns {string} 唯一弹幕ID
     */
    generateDanmakuId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 9);
        return `danmaku_${timestamp}_${random}`;
    }

    /**
     * 创建新房间
     * @param {string} roomName 房间名称
     * @param {string} songTitle 歌曲名称
     * @returns {Object} 创建的房间对象
     */
    createRoom(roomName, songTitle) {
        // 验证参数
        if (!roomName || !songTitle || 
            typeof roomName !== 'string' || 
            typeof songTitle !== 'string') {
            throw new Error('房间名称和歌曲名称不能为空');
        }

        // 清理参数
        const sanitizedRoomName = this.sanitizeString(roomName, 50);
        const sanitizedSongTitle = this.sanitizeString(songTitle, 100);

        // 创建房间对象
        const room = {
            roomId: this.generateRoomId(),
            roomName: sanitizedRoomName,
            songTitle: sanitizedSongTitle,
            members: [],
            danmakus: [],
            createdAt: new Date(),
            lastActivityAt: new Date(),
            maxMembers: this.MAX_MEMBERS_PER_ROOM
        };

        // 存储房间
        this.rooms.set(room.roomId, room);
        
        // 保存到localStorage
        this.saveRoomsToStorage();
        
        // 更新房间活动时间
        this.updateRoomActivity(room.roomId);
        
        console.log(`创建了新房间: ${room.roomName} (${room.roomId})`);
        
        return room;
    }

    /**
     * 加入房间
     * @param {string} roomId 房间ID
     * @param {string} userId 用户ID
     * @returns {boolean} 是否加入成功
     */
    joinRoom(roomId, userId) {
        // 验证参数
        if (!roomId || !userId) {
            console.error('房间ID和用户ID不能为空');
            return false;
        }

        const room = this.getRoom(roomId);
        if (!room) {
            console.error('房间不存在:', roomId);
            return false;
        }

        // 检查房间是否已满
        if (room.members.length >= this.MAX_MEMBERS_PER_ROOM) {
            console.error('房间已满:', roomId);
            return false;
        }

        // 检查用户是否已在房间中
        if (room.members.includes(userId)) {
            console.log('用户已在房间中:', userId, roomId);
            return true; // 已在房间中视为成功
        }

        // 添加用户到房间
        room.members.push(userId);
        room.lastActivityAt = new Date();
        
        // 保存更新
        this.rooms.set(roomId, room);
        this.saveRoomsToStorage();
        
        // 更新房间活动时间
        this.updateRoomActivity(roomId);
        
        console.log(`用户 ${userId} 加入了房间 ${room.roomName}`);
        
        return true;
    }

    /**
     * 离开房间
     * @param {string} roomId 房间ID
     * @param {string} userId 用户ID
     * @returns {boolean} 是否离开成功
     */
    leaveRoom(roomId, userId) {
        const room = this.getRoom(roomId);
        if (!room) {
            return false;
        }

        const memberIndex = room.members.indexOf(userId);
        if (memberIndex > -1) {
            room.members.splice(memberIndex, 1);
            room.lastActivityAt = new Date();
            
            this.rooms.set(roomId, room);
            this.saveRoomsToStorage();
            
            this.updateRoomActivity(roomId);
            
            console.log(`用户 ${userId} 离开了房间 ${room.roomName}`);
            
            return true;
        }
        
        return false;
    }

    /**
     * 获取公开房间列表
     * @returns {Array} 房间列表
     */
    getPublicRooms() {
        const roomList = Array.from(this.rooms.values())
            .sort((a, b) => b.lastActivityAt - a.lastActivityAt); // 按最近活动时间排序
            
        return roomList;
    }

    /**
     * 根据房间ID获取房间
     * @param {string} roomId 房间ID
     * @returns {Object|null} 房间对象
     */
    getRoom(roomId) {
        return this.rooms.get(roomId) || null;
    }

    /**
     * 检查房间是否已满
     * @param {string} roomId 房间ID
     * @returns {boolean} 是否已满
     */
    isRoomFull(roomId) {
        const room = this.getRoom(roomId);
        if (!room) return false;
        return room.members.length >= this.MAX_MEMBERS_PER_ROOM;
    }

    /**
     * 添加弹幕到房间
     * @param {string} roomId 房间ID
     * @param {Object} danmaku 弹幕对象
     * @returns {boolean} 是否添加成功
     */
    addDanmaku(roomId, danmaku) {
        const room = this.getRoom(roomId);
        if (!room) {
            console.error('房间不存在，无法添加弹幕:', roomId);
            return false;
        }

        // 验证弹幕数据
        if (!danmaku.userId || !danmaku.content || typeof danmaku.timestamp_sec !== 'number') {
            console.error('无效的弹幕数据');
            return false;
        }

        // 创建完整的弹幕对象
        const fullDanmaku = {
            danmakuId: this.generateDanmakuId(),
            userId: danmaku.userId,
            content: this.sanitizeString(danmaku.content, 50),
            timestamp_sec: Math.max(0, Math.floor(danmaku.timestamp_sec)),
            sentAt: new Date()
        };

        // 添加到房间
        room.danmakus.push(fullDanmaku);
        room.lastActivityAt = new Date();
        
        // 保存更新
        this.rooms.set(roomId, room);
        this.saveRoomsToStorage();
        
        // 更新房间活动时间
        this.updateRoomActivity(roomId);
        
        return true;
    }

    /**
     * 获取房间的弹幕历史
     * @param {string} roomId 房间ID
     * @returns {Array} 弹幕列表
     */
    getRoomDanmakus(roomId) {
        const room = this.getRoom(roomId);
        if (!room) return [];
        
        // 按时间戳排序
        return room.danmakus.sort((a, b) => a.timestamp_sec - b.timestamp_sec);
    }

    /**
     * 更新房间活动时间
     * @param {string} roomId 房间ID
     */
    updateRoomActivity(roomId) {
        // 清除旧的定时器
        if (this.roomActivityTimers.has(roomId)) {
            clearTimeout(this.roomActivityTimers.get(roomId));
        }

        // 设置新的定时器
        const timer = setTimeout(() => {
            this.cleanupInactiveRoom(roomId);
        }, this.ROOM_INACTIVITY_TIMEOUT);

        this.roomActivityTimers.set(roomId, timer);
    }

    /**
     * 清理无活动的房间
     * @param {string} roomId 房间ID
     */
    cleanupInactiveRoom(roomId) {
        const room = this.getRoom(roomId);
        if (room) {
            const inactivityTime = Date.now() - room.lastActivityAt.getTime();
            if (inactivityTime >= this.ROOM_INACTIVITY_TIMEOUT) {
                this.rooms.delete(roomId);
                this.roomActivityTimers.delete(roomId);
                this.saveRoomsToStorage();
                console.log(`清理了无活动房间: ${room.roomName} (${roomId})`);
            }
        }
    }

    /**
     * 启动全局房间清理定时器
     */
    startRoomCleanupTimer() {
        // 每5分钟检查一次所有房间
        setInterval(() => {
            const now = Date.now();
            this.rooms.forEach((room, roomId) => {
                const inactivityTime = now - room.lastActivityAt.getTime();
                if (inactivityTime >= this.ROOM_INACTIVITY_TIMEOUT) {
                    this.cleanupInactiveRoom(roomId);
                }
            });
        }, 5 * 60 * 1000);
    }

    /**
     * 清理字符串，防止XSS攻击
     * @param {string} str 原始字符串
     * @param {number} maxLength 最大长度
     * @returns {string} 清理后的字符串
     */
    sanitizeString(str, maxLength = 100) {
        if (typeof str !== 'string') return '';
        // 移除HTML标签
        let sanitized = str.replace(/<[^>]*>/g, '');
        // 去除多余的空格
        sanitized = sanitized.trim();
        // 限制长度
        sanitized = sanitized.substring(0, maxLength);
        return sanitized;
    }

    /**
     * 将房间数据保存到localStorage
     */
    saveRoomsToStorage() {
        try {
            const roomsArray = Array.from(this.rooms.values());
            // 只保存必要的数据（不保存定时器相关信息）
            const roomsToSave = roomsArray.map(room => ({
                roomId: room.roomId,
                roomName: room.roomName,
                songTitle: room.songTitle,
                members: [...room.members],
                danmakus: [...room.danmakus],
                createdAt: room.createdAt,
                lastActivityAt: room.lastActivityAt,
                maxMembers: room.maxMembers
            }));
            localStorage.setItem(this.ROOM_STORAGE_KEY, JSON.stringify(roomsToSave));
        } catch (error) {
            console.warn('无法保存房间数据到localStorage:', error);
        }
    }

    /**
     * 从localStorage恢复房间数据
     */
    restoreRoomsFromStorage() {
        try {
            const storedData = localStorage.getItem(this.ROOM_STORAGE_KEY);
            if (storedData) {
                const roomsArray = JSON.parse(storedData);
                roomsArray.forEach(roomData => {
                    // 恢复日期对象
                    roomData.createdAt = new Date(roomData.createdAt);
                    roomData.lastActivityAt = new Date(roomData.lastActivityAt);
                    // 存储到Map
                    this.rooms.set(roomData.roomId, roomData);
                    // 更新活动时间
                    this.updateRoomActivity(roomData.roomId);
                });
                console.log(`从localStorage恢复了 ${roomsArray.length} 个房间`);
            }
        } catch (error) {
            console.warn('无法从localStorage恢复房间数据:', error);
            // 清除损坏的数据
            localStorage.removeItem(this.ROOM_STORAGE_KEY);
        }
    }

    /**
     * 获取房间统计信息
     * @returns {Object} 统计信息
     */
    getStats() {
        const rooms = this.getPublicRooms();
        let totalMembers = 0;
        let totalDanmakus = 0;
        
        rooms.forEach(room => {
            totalMembers += room.members.length;
            totalDanmakus += room.danmakus.length;
        });

        return {
            totalRooms: rooms.length,
            totalMembers,
            totalDanmakus,
            avgMembersPerRoom: rooms.length > 0 ? totalMembers / rooms.length : 0
        };
    }

    /**
     * 清空所有房间数据（用于测试）
     */
    clearAllRooms() {
        this.rooms.clear();
        this.roomActivityTimers.forEach(timer => clearTimeout(timer));
        this.roomActivityTimers.clear();
        localStorage.removeItem(this.ROOM_STORAGE_KEY);
        console.log('已清空所有房间数据');
    }
}

// 创建并导出单例实例
const RoomManagerInstance = new RoomManager();

// 暴露到全局
globalThis.RoomManager = RoomManagerInstance;

// 导出类
export { RoomManager };
export default RoomManagerInstance;