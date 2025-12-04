// 音遇应用主服务
class App {
    constructor() {
        this.isInitialized = false;
        this.currentUser = null;
        this.roomManager = null;
        this.danmakuService = null;
        this.router = null;
    }

    /**
     * 初始化应用
     */
    async init() {
        try {
            console.log('音遇应用正在初始化...');
            
            // 初始化认证服务
            await AuthService.init();
            this.currentUser = AuthService.getCurrentUser();
            console.log('用户认证初始化完成:', this.currentUser?.displayName);

            // 初始化房间管理器
            await RoomManager.init();
            this.roomManager = RoomManager;
            console.log('房间管理器初始化完成');

            // 初始化弹幕服务
            await DanmakuService.init();
            this.danmakuService = DanmakuService;
            console.log('弹幕服务初始化完成');

            // 初始化路由
            await Router.init();
            this.router = Router;
            console.log('路由初始化完成');

            // 初始化导航栏
            this.initNavbar();

            this.isInitialized = true;
            console.log('音遇应用初始化完成！');
        } catch (error) {
            console.error('应用初始化失败:', error);
            this.showError('应用初始化失败，请刷新页面重试');
        }
    }

    /**
     * 初始化导航栏
     */
    initNavbar() {
        // 监听滚动事件，改变导航栏样式
        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            if (window.scrollY > 10) {
                navbar.classList.add('bg-dark/95');
                navbar.classList.remove('bg-transparent');
            } else {
                navbar.classList.remove('bg-dark/95');
                navbar.classList.add('bg-transparent');
            }
        });

        // 导航栏按钮事件
        document.getElementById('nav-home').addEventListener('click', (e) => {
            e.preventDefault();
            globalThis.App.navigateTo('/');
        });

        document.getElementById('nav-rooms').addEventListener('click', (e) => {
            e.preventDefault();
            globalThis.App.navigateTo('/rooms');
        });

        document.getElementById('nav-about').addEventListener('click', (e) => {
            e.preventDefault();
            globalThis.App.navigateTo('/about');
        });
    }

    /**
     * 获取当前用户
     * @returns {Object|null} 用户对象
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * 获取房间管理器
     * @returns {Object} 房间管理器实例
     */
    getRoomManager() {
        return this.roomManager;
    }

    /**
     * 获取弹幕服务
     * @returns {Object} 弹幕服务实例
     */
    getDanmakuService() {
        return this.danmakuService;
    }

    /**
     * 显示错误消息
     * @param {string} message 错误消息
     */
    showError(message) {
        const errorContainer = document.createElement('div');
        errorContainer.className = 'fixed top-20 left-1/2 transform -translate-x-1/2 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50';
        errorContainer.textContent = message;
        document.body.appendChild(errorContainer);
        
        setTimeout(() => {
            errorContainer.classList.add('opacity-0', 'transition-opacity', 'duration-500');
            setTimeout(() => {
                document.body.removeChild(errorContainer);
            }, 500);
        }, 3000);
    }

    /**
     * 显示成功消息
     * @param {string} message 成功消息
     */
    showSuccess(message) {
        const successContainer = document.createElement('div');
        successContainer.className = 'fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white p-4 rounded-lg shadow-lg z-50';
        successContainer.textContent = message;
        document.body.appendChild(successContainer);
        
        setTimeout(() => {
            successContainer.classList.add('opacity-0', 'transition-opacity', 'duration-500');
            setTimeout(() => {
                document.body.removeChild(successContainer);
            }, 500);
        }, 3000);
    }

    /**
     * 显示加载状态
     * @param {boolean} show 是否显示
     * @param {string} message 加载消息
     */
    showLoading(show, message = '加载中...') {
        let loadingElement = document.getElementById('loading-overlay');
        
        if (show) {
            if (!loadingElement) {
                loadingElement = document.createElement('div');
                loadingElement.id = 'loading-overlay';
                loadingElement.className = 'fixed inset-0 flex items-center justify-center bg-dark/50 backdrop-blur-sm z-50';
                loadingElement.innerHTML = `
                    <div class="bg-white rounded-xl p-6 flex flex-col items-center">
                        <div class="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p class="text-gray-700 font-medium">${message}</p>
                    </div>
                `;
                document.body.appendChild(loadingElement);
            } else {
                loadingElement.style.display = 'flex';
            }
        } else {
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
        }
    }
}

// 创建全局应用实例
const AppInstance = new App();

// 当DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    AppInstance.init();
});

// 暴露应用实例到全局
globalThis.App = AppInstance;

// 导出应用类
export default App;