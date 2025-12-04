// 用户认证服务
class GuestAuthService {
    constructor() {
        this.userMap = new Map(); // 内存存储用户信息
        this.currentUserId = null;
        this.USER_STORAGE_KEY = 'melody_meet_current_user';
    }

    /**
     * 获取单例实例
     * @returns {GuestAuthService} 单例实例
     */
    static getInstance() {
        if (!GuestAuthService.instance) {
            GuestAuthService.instance = new GuestAuthService();
        }
        return GuestAuthService.instance;
    }

    /**
     * 初始化认证服务
     */
    async init() {
        try {
            console.log('用户认证服务初始化中...');
            
            // 尝试从localStorage恢复用户
            this.restoreUserFromStorage();
            
            // 如果没有用户，创建新的游客账户
            if (!this.currentUserId) {
                const newUser = this.loginAsGuest();
                this.currentUserId = newUser.userId;
                this.saveUserToStorage();
                console.log('创建了新的游客账户:', newUser.displayName);
            } else {
                console.log('恢复了现有用户:', this.getCurrentUser()?.displayName);
            }
            
            console.log('用户认证服务初始化完成');
        } catch (error) {
            console.error('认证服务初始化失败:', error);
            // 即使失败，也创建一个默认用户以确保应用能运行
            const fallbackUser = this.loginAsGuest();
            this.currentUserId = fallbackUser.userId;
            console.log('使用备用用户继续:', fallbackUser.displayName);
        }
    }

    /**
     * 生成唯一的用户ID
     * @returns {string} 唯一用户ID
     */
    generateUserId() {
        // 使用时间戳和随机数生成唯一ID
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 9);
        return `user_${timestamp}_${random}`;
    }

    /**
     * 以游客身份登录
     * @returns {Object} 用户对象
     */
    loginAsGuest() {
        const userId = this.generateUserId();
        const randomNum = Math.floor(Math.random() * 9000) + 1000; // 1000-9999
        const displayName = `游客${randomNum}`;
        const joinedAt = new Date();

        // 创建用户对象
        const user = {
            userId,
            displayName,
            joinedAt
        };

        // 存储到内存
        this.userMap.set(userId, user);
        this.currentUserId = userId;
        this.saveUserToStorage();

        return user;
    }

    /**
     * 获取当前用户
     * @returns {Object|null} 当前用户对象
     */
    getCurrentUser() {
        if (!this.currentUserId) {
            return null;
        }
        return this.userMap.get(this.currentUserId);
    }

    /**
     * 根据用户ID获取用户
     * @param {string} userId 用户ID
     * @returns {Object|null} 用户对象
     */
    getUserById(userId) {
        return this.userMap.get(userId) || null;
    }

    /**
     * 重新生成用户信息（刷新身份）
     * @returns {Object} 新的用户对象
     */
    refreshUser() {
        // 清除旧用户
        if (this.currentUserId) {
            this.userMap.delete(this.currentUserId);
        }
        
        // 创建新用户
        return this.loginAsGuest();
    }

    /**
     * 将用户信息保存到localStorage
     */
    saveUserToStorage() {
        try {
            const userData = {
                currentUserId: this.currentUserId,
                users: Array.from(this.userMap.values())
            };
            localStorage.setItem(this.USER_STORAGE_KEY, JSON.stringify(userData));
        } catch (error) {
            console.warn('无法保存用户到localStorage:', error);
        }
    }

    /**
     * 从localStorage恢复用户信息
     */
    restoreUserFromStorage() {
        try {
            const storedData = localStorage.getItem(this.USER_STORAGE_KEY);
            if (storedData) {
                const userData = JSON.parse(storedData);
                this.currentUserId = userData.currentUserId;
                
                // 恢复用户到内存Map
                userData.users.forEach(user => {
                    this.userMap.set(user.userId, user);
                });
                
                console.log('成功从localStorage恢复用户数据');
            }
        } catch (error) {
            console.warn('无法从localStorage恢复用户数据:', error);
            // 清除损坏的数据
            localStorage.removeItem(this.USER_STORAGE_KEY);
        }
    }

    /**
     * 清除所有用户数据
     */
    clearAllUserData() {
        this.userMap.clear();
        this.currentUserId = null;
        localStorage.removeItem(this.USER_STORAGE_KEY);
        console.log('所有用户数据已清除');
    }

    /**
     * 验证用户ID的有效性
     * @param {string} userId 用户ID
     * @returns {boolean} 是否有效
     */
    isValidUserId(userId) {
        if (!userId || typeof userId !== 'string') {
            return false;
        }
        // 基本格式验证：以user_开头，包含时间戳和随机部分
        const regex = /^user_[a-z0-9]+_[a-z0-9]+$/;
        return regex.test(userId) && this.userMap.has(userId);
    }

    /**
     * 更新用户显示名称
     * @param {string} newDisplayName 新的显示名称
     * @returns {boolean} 是否更新成功
     */
    updateDisplayName(newDisplayName) {
        if (!this.currentUserId || !newDisplayName || typeof newDisplayName !== 'string') {
            return false;
        }

        // 验证名称长度和内容
        const sanitizedName = this.sanitizeDisplayName(newDisplayName);
        if (sanitizedName.length < 2 || sanitizedName.length > 20) {
            return false;
        }

        const currentUser = this.getCurrentUser();
        if (currentUser) {
            currentUser.displayName = sanitizedName;
            this.userMap.set(this.currentUserId, currentUser);
            this.saveUserToStorage();
            return true;
        }
        
        return false;
    }

    /**
     * 清理显示名称，防止XSS攻击
     * @param {string} displayName 原始显示名称
     * @returns {string} 清理后的显示名称
     */
    sanitizeDisplayName(displayName) {
        // 移除HTML标签
        let sanitized = displayName.replace(/<[^>]*>/g, '');
        // 去除多余的空格
        sanitized = sanitized.trim();
        // 限制长度
        sanitized = sanitized.substring(0, 20);
        return sanitized;
    }

    /**
     * 获取用户统计信息
     * @returns {Object} 统计信息
     */
    getStats() {
        return {
            totalUsers: this.userMap.size,
            currentUserExists: !!this.currentUserId,
            memoryUsage: new Date().toISOString() // 模拟时间戳作为内存使用指标
        };
    }
}

// 创建并导出单例实例
const AuthService = new GuestAuthService();

// 暴露到全局
globalThis.AuthService = AuthService;

// 导出类
export { GuestAuthService };
export default AuthService;