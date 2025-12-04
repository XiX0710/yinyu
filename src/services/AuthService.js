/**
 * 用户认证服务
 * 提供用户登录、注册、状态管理等功能
 */
export class AuthService {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.token = null;
        this.refreshToken = null;
        this.tokenExpiry = null;
        this.listeners = new Set();
        this.init();
    }

    /**
     * 初始化认证服务
     */
    async init() {
        console.log('ℹ️ 初始化用户认证服务');
        
        // 从本地存储加载用户信息
        this.loadUserFromStorage();
        
        // 检查令牌有效性
        if (this.token && this.tokenExpiry) {
            if (this.isTokenExpired()) {
                console.log('ℹ️ 令牌已过期，尝试刷新');
                await this.refreshAccessToken();
            } else {
                console.log('ℹ️ 用户已登录');
                this.startTokenRefreshTimer();
            }
        }
        
        // 设置全局访问
        window.AuthService = this;
    }

    /**
     * 用户登录
     */
    async login(credentials) {
        console.log('ℹ️ 用户登录:', credentials.email || credentials.username);
        
        try {
            // 模拟API调用
            const response = await this.simulateLogin(credentials);
            
            if (response.success) {
                // 保存用户信息
                this.currentUser = response.user;
                this.isAuthenticated = true;
                this.token = response.token;
                this.refreshToken = response.refreshToken;
                this.tokenExpiry = new Date(response.tokenExpiry);
                
                // 保存到本地存储
                this.saveUserToStorage();
                
                // 启动令牌刷新定时器
                this.startTokenRefreshTimer();
                
                // 触发登录事件
                this.emit('login', {
                    user: this.currentUser,
                    token: this.token
                });
                
                console.log('✅ 登录成功:', this.currentUser.name);
                
                // 显示通知
                if (window.App && window.App.showNotification) {
                    window.App.showNotification(`欢迎回来，${this.currentUser.name}！`, 'success');
                }
                
                return {
                    success: true,
                    user: this.currentUser,
                    token: this.token
                };
            } else {
                throw new Error(response.message || '登录失败');
            }
        } catch (error) {
            console.error('❌ 登录失败:', error.message);
            
            // 显示错误通知
            if (window.App && window.App.showNotification) {
                window.App.showNotification(error.message, 'error');
            }
            
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * 用户注册
     */
    async register(userData) {
        console.log('ℹ️ 用户注册:', userData.email || userData.username);
        
        try {
            // 验证输入数据
            const validation = this.validateRegistrationData(userData);
            if (!validation.valid) {
                throw new Error(validation.message);
            }
            
            // 模拟API调用
            const response = await this.simulateRegistration(userData);
            
            if (response.success) {
                // 自动登录
                const loginResponse = await this.login({
                    email: userData.email,
                    password: userData.password
                });
                
                if (loginResponse.success) {
                    console.log('✅ 注册并登录成功');
                    
                    // 显示通知
                    if (window.App && window.App.showNotification) {
                        window.App.showNotification('注册成功！欢迎加入 MelodyMeet！', 'success');
                    }
                    
                    return {
                        success: true,
                        user: loginResponse.user,
                        token: loginResponse.token
                    };
                } else {
                    throw new Error(loginResponse.message);
                }
            } else {
                throw new Error(response.message || '注册失败');
            }
        } catch (error) {
            console.error('❌ 注册失败:', error.message);
            
            // 显示错误通知
            if (window.App && window.App.showNotification) {
                window.App.showNotification(error.message, 'error');
            }
            
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * 用户登出
     */
    async logout() {
        console.log('ℹ️ 用户登出');
        
        try {
            // 模拟API调用
            await this.simulateLogout();
            
            // 清除用户信息
            const previousUser = this.currentUser;
            this.currentUser = null;
            this.isAuthenticated = false;
            this.token = null;
            this.refreshToken = null;
            this.tokenExpiry = null;
            
            // 清除本地存储
            this.clearUserFromStorage();
            
            // 停止定时器
            this.stopTokenRefreshTimer();
            
            // 触发登出事件
            this.emit('logout', { user: previousUser });
            
            console.log('✅ 登出成功');
            
            // 显示通知
            if (window.App && window.App.showNotification) {
                window.App.showNotification('已成功登出', 'info');
            }
            
            // 重定向到登录页面
            if (window.App && window.App.router) {
                window.App.router.navigate('/login');
            }
            
            return {
                success: true
            };
        } catch (error) {
            console.error('❌ 登出失败:', error.message);
            
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * 刷新访问令牌
     */
    async refreshAccessToken() {
        if (!this.refreshToken) {
            console.log('ℹ️ 没有刷新令牌，需要重新登录');
            return false;
        }
        
        console.log('ℹ️ 刷新访问令牌');
        
        try {
            const response = await this.simulateTokenRefresh(this.refreshToken);
            
            if (response.success) {
                this.token = response.token;
                this.tokenExpiry = new Date(response.tokenExpiry);
                this.saveUserToStorage();
                
                console.log('✅ 令牌刷新成功');
                this.startTokenRefreshTimer();
                
                return true;
            } else {
                throw new Error(response.message || '令牌刷新失败');
            }
        } catch (error) {
            console.error('❌ 令牌刷新失败:', error.message);
            
            // 刷新失败，清除用户状态
            await this.logout();
            
            return false;
        }
    }

    /**
     * 检查令牌是否过期
     */
    isTokenExpired() {
        if (!this.tokenExpiry) return true;
        return new Date() >= this.tokenExpiry;
    }

    /**
     * 获取用户信息
     */
    getUser() {
        return this.currentUser;
    }

    /**
     * 检查是否已认证
     */
    isLoggedIn() {
        return this.isAuthenticated && !this.isTokenExpired();
    }

    /**
     * 获取认证令牌
     */
    getToken() {
        return this.token;
    }

    /**
     * 更新用户信息
     */
    async updateUser(userData) {
        if (!this.isLoggedIn()) {
            throw new Error('用户未登录');
        }
        
        console.log('ℹ️ 更新用户信息');
        
        try {
            const response = await this.simulateUpdateUser(userData);
            
            if (response.success) {
                this.currentUser = { ...this.currentUser, ...response.user };
                this.saveUserToStorage();
                
                // 触发用户信息更新事件
                this.emit('userUpdated', { user: this.currentUser });
                
                console.log('✅ 用户信息更新成功');
                
                // 显示通知
                if (window.App && window.App.showNotification) {
                    window.App.showNotification('个人信息已更新', 'success');
                }
                
                return {
                    success: true,
                    user: this.currentUser
                };
            } else {
                throw new Error(response.message || '更新失败');
            }
        } catch (error) {
            console.error('❌ 更新用户信息失败:', error.message);
            
            // 显示错误通知
            if (window.App && window.App.showNotification) {
                window.App.showNotification(error.message, 'error');
            }
            
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * 修改密码
     */
    async changePassword(currentPassword, newPassword) {
        if (!this.isLoggedIn()) {
            throw new Error('用户未登录');
        }
        
        console.log('ℹ️ 修改用户密码');
        
        try {
            // 验证新密码
            const validation = this.validatePassword(newPassword);
            if (!validation.valid) {
                throw new Error(validation.message);
            }
            
            const response = await this.simulateChangePassword(currentPassword, newPassword);
            
            if (response.success) {
                console.log('✅ 密码修改成功');
                
                // 显示通知
                if (window.App && window.App.showNotification) {
                    window.App.showNotification('密码修改成功', 'success');
                }
                
                return {
                    success: true
                };
            } else {
                throw new Error(response.message || '密码修改失败');
            }
        } catch (error) {
            console.error('❌ 密码修改失败:', error.message);
            
            // 显示错误通知
            if (window.App && window.App.showNotification) {
                window.App.showNotification(error.message, 'error');
            }
            
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * 重置密码
     */
    async resetPassword(email) {
        console.log('ℹ️ 重置用户密码:', email);
        
        try {
            const response = await this.simulatePasswordReset(email);
            
            if (response.success) {
                console.log('✅ 密码重置邮件已发送');
                
                // 显示通知
                if (window.App && window.App.showNotification) {
                    window.App.showNotification('密码重置邮件已发送到您的邮箱', 'success');
                }
                
                return {
                    success: true
                };
            } else {
                throw new Error(response.message || '密码重置失败');
            }
        } catch (error) {
            console.error('❌ 密码重置失败:', error.message);
            
            // 显示错误通知
            if (window.App && window.App.showNotification) {
                window.App.showNotification(error.message, 'error');
            }
            
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * 添加事件监听器
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);
    }

    /**
     * 移除事件监听器
     */
    off(event, callback) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).delete(callback);
        }
    }

    /**
     * 触发事件
     */
    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`❌ 事件监听器错误 (${event}):`, error);
                }
            });
        }
    }

    /**
     * 保存用户到本地存储
     */
    saveUserToStorage() {
        try {
            const userData = {
                user: this.currentUser,
                token: this.token,
                refreshToken: this.refreshToken,
                tokenExpiry: this.tokenExpiry
            };
            localStorage.setItem('user', JSON.stringify(userData));
        } catch (error) {
            console.error('❌ 保存用户数据失败:', error);
        }
    }

    /**
     * 从本地存储加载用户
     */
    loadUserFromStorage() {
        try {
            const userData = localStorage.getItem('user');
            if (userData) {
                const data = JSON.parse(userData);
                this.currentUser = data.user;
                this.token = data.token;
                this.refreshToken = data.refreshToken;
                this.tokenExpiry = data.tokenExpiry ? new Date(data.tokenExpiry) : null;
                this.isAuthenticated = !!this.currentUser;
            }
        } catch (error) {
            console.error('❌ 加载用户数据失败:', error);
            this.clearUserFromStorage();
        }
    }

    /**
     * 清除本地存储的用户数据
     */
    clearUserFromStorage() {
        try {
            localStorage.removeItem('user');
        } catch (error) {
            console.error('❌ 清除用户数据失败:', error);
        }
    }

    /**
     * 启动令牌刷新定时器
     */
    startTokenRefreshTimer() {
        this.stopTokenRefreshTimer();
        
        if (!this.tokenExpiry) return;
        
        // 在令牌过期前5分钟刷新
        const refreshTime = new Date(this.tokenExpiry.getTime() - 5 * 60 * 1000);
        const now = new Date();
        
        if (refreshTime > now) {
            const delay = refreshTime.getTime() - now.getTime();
            this.tokenRefreshTimer = setTimeout(() => {
                this.refreshAccessToken();
            }, delay);
            
            console.log(`ℹ️ 令牌将在 ${Math.round(delay / 1000)} 秒后刷新`);
        } else {
            // 如果已经需要刷新，立即刷新
            this.refreshAccessToken();
        }
    }

    /**
     * 停止令牌刷新定时器
     */
    stopTokenRefreshTimer() {
        if (this.tokenRefreshTimer) {
            clearTimeout(this.tokenRefreshTimer);
            this.tokenRefreshTimer = null;
        }
    }

    /**
     * 验证注册数据
     */
    validateRegistrationData(userData) {
        if (!userData.email || !userData.username || !userData.password) {
            return { valid: false, message: '请填写所有必填字段' };
        }
        
        // 验证邮箱格式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userData.email)) {
            return { valid: false, message: '请输入有效的邮箱地址' };
        }
        
        // 验证用户名
        if (userData.username.length < 3) {
            return { valid: false, message: '用户名至少需要3个字符' };
        }
        
        if (userData.username.length > 20) {
            return { valid: false, message: '用户名不能超过20个字符' };
        }
        
        // 验证密码
        const passwordValidation = this.validatePassword(userData.password);
        if (!passwordValidation.valid) {
            return passwordValidation;
        }
        
        // 验证确认密码
        if (userData.password !== userData.confirmPassword) {
            return { valid: false, message: '两次输入的密码不一致' };
        }
        
        return { valid: true };
    }

    /**
     * 验证密码
     */
    validatePassword(password) {
        if (!password || password.length < 6) {
            return { valid: false, message: '密码至少需要6个字符' };
        }
        
        if (password.length > 50) {
            return { valid: false, message: '密码不能超过50个字符' };
        }
        
        // 检查密码复杂度
        const hasNumber = /\d/.test(password);
        const hasLetter = /[a-zA-Z]/.test(password);
        
        if (!hasNumber || !hasLetter) {
            return { valid: false, message: '密码必须包含字母和数字' };
        }
        
        return { valid: true };
    }

    /**
     * 模拟登录API
     */
    async simulateLogin(credentials) {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
        
        // 模拟用户数据
        const users = [
            {
                id: '1',
                email: 'demo@melodymeet.com',
                username: 'demo',
                password: 'demo123',
                name: 'Demo User',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo',
                role: 'user'
            },
            {
                id: '2',
                email: 'admin@melodymeet.com',
                username: 'admin',
                password: 'admin123',
                name: 'Admin User',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
                role: 'admin'
            }
        ];
        
        // 查找用户
        const user = users.find(u => 
            (u.email === credentials.email || u.username === credentials.username) &&
            u.password === credentials.password
        );
        
        if (user) {
            return {
                success: true,
                user: {
                    id: user.id,
                    email: user.email,
                    username: user.username,
                    name: user.name,
                    avatar: user.avatar,
                    role: user.role,
                    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
                    lastLogin: new Date()
                },
                token: this.generateToken(),
                refreshToken: this.generateRefreshToken(),
                tokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24小时
            };
        } else {
            return {
                success: false,
                message: '邮箱或密码错误'
            };
        }
    }

    /**
     * 模拟注册API
     */
    async simulateRegistration(userData) {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));
        
        // 检查用户名和邮箱是否已存在
        const existingUsers = [
            { email: 'demo@melodymeet.com', username: 'demo' },
            { email: 'admin@melodymeet.com', username: 'admin' }
        ];
        
        if (existingUsers.some(u => u.email === userData.email)) {
            return {
                success: false,
                message: '该邮箱已被注册'
            };
        }
        
        if (existingUsers.some(u => u.username === userData.username)) {
            return {
                success: false,
                message: '该用户名已被使用'
            };
        }
        
        // 模拟注册成功
        return {
            success: true,
            message: '注册成功'
        };
    }

    /**
     * 模拟登出API
     */
    async simulateLogout() {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));
        
        return {
            success: true
        };
    }

    /**
     * 模拟令牌刷新API
     */
    async simulateTokenRefresh(refreshToken) {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500));
        
        // 检查刷新令牌是否有效
        if (refreshToken && refreshToken.startsWith('refresh_')) {
            return {
                success: true,
                token: this.generateToken(),
                tokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24小时
            };
        } else {
            return {
                success: false,
                message: '刷新令牌无效'
            };
        }
    }

    /**
     * 模拟更新用户API
     */
    async simulateUpdateUser(userData) {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 1000));
        
        // 模拟更新成功
        return {
            success: true,
            user: {
                ...this.currentUser,
                ...userData,
                updatedAt: new Date()
            }
        };
    }

    /**
     * 模拟修改密码API
     */
    async simulateChangePassword(currentPassword, newPassword) {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 800));
        
        // 检查当前密码是否正确
        if (currentPassword !== 'demo123' && currentPassword !== 'admin123') {
            return {
                success: false,
                message: '当前密码错误'
            };
        }
        
        return {
            success: true
        };
    }

    /**
     * 模拟密码重置API
     */
    async simulatePasswordReset(email) {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1500));
        
        // 检查邮箱是否存在
        const existingUsers = ['demo@melodymeet.com', 'admin@melodymeet.com'];
        
        if (!existingUsers.includes(email)) {
            return {
                success: false,
                message: '该邮箱未注册'
            };
        }
        
        return {
            success: true
        };
    }

    /**
     * 生成访问令牌
     */
    generateToken() {
        return 'token_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    }

    /**
     * 生成刷新令牌
     */
    generateRefreshToken() {
        return 'refresh_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    }
}

// 创建全局实例
const authService = new AuthService();

export default authService;