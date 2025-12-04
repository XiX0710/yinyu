// 路由服务类
export class RouterService {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;
        this.currentParams = {};
        this.beforeEachHooks = [];
        this.afterEachHooks = [];
        this.isInitialized = false;
        this.basePath = '';
        this.hashMode = true; // 使用hash模式，避免服务器配置问题
        this.currentComponent = null;
        this.components = new Map();
        this.loadingComponent = null;
        this.errorComponent = null;
    }

    /**
     * 初始化路由服务
     * @returns {Promise<boolean>} 初始化是否成功
     */
    async init() {
        try {
            if (this.isInitialized) {
                console.log('路由服务已经初始化');
                return true;
            }

            console.log('正在初始化路由服务...');

            // 设置基础路径
            this.basePath = window.location.pathname.replace(/\/[^\/]*$/, '') || '';
            
            // 注册默认路由
            this.registerDefaultRoutes();
            
            // 绑定事件监听器
            this.bindEventListeners();
            
            // 执行初始路由
            await this.processInitialRoute();
            
            this.isInitialized = true;
            console.log('路由服务初始化成功');
            return true;
        } catch (error) {
            console.error('路由服务初始化失败:', error);
            this.showError('路由初始化失败');
            return false;
        }
    }

    /**
     * 注册默认路由
     */
    registerDefaultRoutes() {
        // 首页路由
        this.registerRoute('/', 'home', '房间列表', async () => {
            try {
                const { RoomListPage } = await import('../pages/RoomListPage.js');
                return new RoomListPage('main-content');
            } catch (error) {
                console.error('加载房间列表页面失败:', error);
                throw new Error('页面加载失败');
            }
        });

        // 房间详情路由
        this.registerRoute('/room/:roomId', 'room-detail', '房间详情', async (params) => {
            try {
                const { RoomDetailPage } = await import('../pages/RoomDetailPage.js');
                return new RoomDetailPage('main-content');
            } catch (error) {
                console.error('加载房间详情页面失败:', error);
                throw new Error('页面加载失败');
            }
        });

        // 创建房间路由
        this.registerRoute('/create-room', 'create-room', '创建房间', async () => {
            try {
                // 这里可以添加创建房间页面
                this.showNotification('创建房间功能开发中...', 'info');
                return null;
            } catch (error) {
                console.error('加载创建房间页面失败:', error);
                throw new Error('页面加载失败');
            }
        });

        // 房间列表路由
        this.registerRoute('/rooms', 'rooms', '房间列表', async () => {
            try {
                const { RoomListPage } = await import('../pages/RoomListPage.js');
                return new RoomListPage('main-content');
            } catch (error) {
                console.error('加载房间列表页面失败:', error);
                throw new Error('页面加载失败');
            }
        });

        // 关于页面路由
        this.registerRoute('/about', 'about', '关于我们', async () => {
            try {
                const { AboutPage } = await import('../pages/AboutPage.js');
                return new AboutPage('main-content');
            } catch (error) {
                console.error('加载关于页面失败:', error);
                throw new Error('页面加载失败');
            }
        });

        // 用户设置路由
        this.registerRoute('/settings', 'settings', '用户设置', async () => {
            try {
                // 这里可以添加设置页面
                this.showNotification('设置功能开发中...', 'info');
                return null;
            } catch (error) {
                console.error('加载设置页面失败:', error);
                throw new Error('页面加载失败');
            }
        });

        // 404页面
        this.registerRoute('*', 'not-found', '页面未找到', async () => {
            return this.createNotFoundComponent();
        });
    }

    /**
     * 注册路由
     * @param {string} path 路由路径
     * @param {string} name 路由名称
     * @param {string} title 页面标题
     * @param {Function} componentLoader 组件加载函数
     * @param {Object} options 路由选项
     */
    registerRoute(path, name, title, componentLoader, options = {}) {
        const route = {
            path,
            name,
            title,
            componentLoader,
            options: {
                requiresAuth: false,
                keepAlive: false,
                transition: 'fade',
                ...options
            }
        };

        this.routes.set(name, route);
        console.log(`注册路由: ${name} -> ${path}`);
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 监听hashchange事件（hash模式）
        if (this.hashMode) {
            window.addEventListener('hashchange', () => {
                this.handleRouteChange();
            });
        } else {
            // 监听popstate事件（history模式）
            window.addEventListener('popstate', () => {
                this.handleRouteChange();
            });
        }

        // 监听链接点击事件（用于拦截导航）
        document.addEventListener('click', (event) => {
            this.handleLinkClick(event);
        });

        // 监听页面加载事件
        window.addEventListener('load', () => {
            this.handleRouteChange();
        });
    }

    /**
     * 处理链接点击事件
     * @param {Event} event 点击事件
     */
    handleLinkClick(event) {
        // 查找最近的链接元素
        let target = event.target;
        while (target && target.tagName !== 'A') {
            target = target.parentElement;
        }

        if (!target || target.tagName !== 'A') return;

        const href = target.getAttribute('href');
        if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
            return; // 外部链接，不处理
        }

        // 检查是否是路由链接
        if (this.isRouteLink(href)) {
            event.preventDefault();
            this.navigateTo(href);
        }
    }

    /**
     * 检查是否是路由链接
     * @param {string} href 链接地址
     * @returns {boolean} 是否是路由链接
     */
    isRouteLink(href) {
        // 检查是否以/开头或者是相对路径
        return href.startsWith('/') || (!href.startsWith('http') && !href.startsWith('#'));
    }

    /**
     * 处理路由变化
     */
    async handleRouteChange() {
        try {
            const currentPath = this.getCurrentPath();
            console.log('路由变化:', currentPath);
            
            await this.navigateTo(currentPath, false);
        } catch (error) {
            console.error('处理路由变化失败:', error);
            this.showError('页面加载失败');
        }
    }

    /**
     * 处理初始路由
     */
    async processInitialRoute() {
        try {
            const currentPath = this.getCurrentPath();
            console.log('处理初始路由:', currentPath);
            
            if (currentPath !== '/') {
                await this.navigateTo(currentPath, false);
            } else {
                await this.navigateTo('/', false);
            }
        } catch (error) {
            console.error('处理初始路由失败:', error);
            await this.navigateTo('/', false);
        }
    }

    /**
     * 获取当前路径
     * @returns {string} 当前路径
     */
    getCurrentPath() {
        if (this.hashMode) {
            return window.location.hash.substring(1) || '/';
        } else {
            return window.location.pathname + window.location.search;
        }
    }

    /**
     * 导航到指定路径
     * @param {string} path 目标路径
     * @param {boolean} pushState 是否添加到历史记录
     * @param {Object} params 路由参数
     * @returns {Promise<boolean>} 导航是否成功
     */
    async navigateTo(path, pushState = true, params = {}) {
        try {
            console.log('导航到:', path, '参数:', params);

            // 执行前置钩子
            const beforeResult = await this.executeBeforeHooks(path, this.currentRoute);
            if (!beforeResult) {
                console.log('路由被前置钩子阻止');
                return false;
            }

            // 查找匹配的路由
            const route = this.findRoute(path);
            if (!route) {
                console.log('未找到匹配的路由');
                await this.navigateTo('/404', pushState, params);
                return false;
            }

            // 显示加载状态
            this.showLoading();

            try {
                // 解析路由参数
                const routeParams = this.parseRouteParams(route.path, path);
                const allParams = { ...routeParams, ...params };

                // 加载组件
                const component = await this.loadComponent(route, allParams);
                
                if (!component) {
                    console.log('组件加载失败');
                    return false;
                }

                // 销毁当前组件
                if (this.currentComponent) {
                    await this.destroyCurrentComponent();
                }

                // 渲染新组件
                await this.renderComponent(component, allParams);

                // 更新当前状态
                this.currentRoute = route;
                this.currentParams = allParams;
                this.currentComponent = component;

                // 更新浏览器历史记录
                if (pushState) {
                    this.updateHistory(path);
                }

                // 更新页面标题
                this.updatePageTitle(route.title);

                // 执行后置钩子
                await this.executeAfterHooks(route, allParams);

                console.log('导航成功:', route.name);
                return true;

            } finally {
                // 隐藏加载状态
                this.hideLoading();
            }

        } catch (error) {
            console.error('导航失败:', error);
            this.showError('页面加载失败');
            return false;
        }
    }

    /**
     * 查找匹配的路由
     * @param {string} path 路径
     * @returns {Object|null} 匹配的路由
     */
    findRoute(path) {
        // 精确匹配
        for (const [name, route] of this.routes) {
            if (route.path === path) {
                return route;
            }
        }

        // 动态路由匹配
        for (const [name, route] of this.routes) {
            if (this.matchDynamicRoute(route.path, path)) {
                return route;
            }
        }

        // 通配符匹配
        const wildcardRoute = this.routes.get('not-found');
        return wildcardRoute || null;
    }

    /**
     * 匹配动态路由
     * @param {string} routePath 路由路径模式
     * @param {string} actualPath 实际路径
     * @returns {boolean} 是否匹配
     */
    matchDynamicRoute(routePath, actualPath) {
        // 将路由路径转换为正则表达式
        const paramNames = [];
        const regexPattern = routePath.replace(/:([^/]+)/g, (match, paramName) => {
            paramNames.push(paramName);
            return '([^/]+)';
        });

        const regex = new RegExp(`^${regexPattern}$`);
        return regex.test(actualPath);
    }

    /**
     * 解析路由参数
     * @param {string} routePath 路由路径模式
     * @param {string} actualPath 实际路径
     * @returns {Object} 路由参数
     */
    parseRouteParams(routePath, actualPath) {
        const params = {};
        
        // 将路由路径转换为正则表达式
        const paramNames = [];
        const regexPattern = routePath.replace(/:([^/]+)/g, (match, paramName) => {
            paramNames.push(paramName);
            return '([^/]+)';
        });

        const regex = new RegExp(`^${regexPattern}$`);
        const matches = actualPath.match(regex);

        if (matches) {
            paramNames.forEach((paramName, index) => {
                params[paramName] = matches[index + 1];
            });
        }

        return params;
    }

    /**
     * 加载组件
     * @param {Object} route 路由配置
     * @param {Object} params 路由参数
     * @returns {Promise<Object|null>} 加载的组件
     */
    async loadComponent(route, params) {
        try {
            if (typeof route.componentLoader !== 'function') {
                throw new Error('组件加载器必须是函数');
            }

            const component = await route.componentLoader(params);
            return component;
        } catch (error) {
            console.error('加载组件失败:', error);
            return this.createErrorComponent('页面加载失败');
        }
    }

    /**
     * 渲染组件
     * @param {Object} component 组件实例
     * @param {Object} params 路由参数
     */
    async renderComponent(component, params) {
        try {
            if (typeof component.init === 'function') {
                // 初始化组件
                let initParams = params;
                
                // 特殊处理房间详情页面
                if (params.roomId && component.init.length > 0) {
                    initParams = params.roomId;
                }
                
                const success = await component.init(initParams);
                if (!success) {
                    throw new Error('组件初始化失败');
                }
            }

            // 应用页面过渡效果
            this.applyPageTransition();

        } catch (error) {
            console.error('渲染组件失败:', error);
            throw error;
        }
    }

    /**
     * 销毁当前组件
     */
    async destroyCurrentComponent() {
        try {
            if (this.currentComponent && typeof this.currentComponent.destroy === 'function') {
                await this.currentComponent.destroy();
            }
        } catch (error) {
            console.error('销毁组件失败:', error);
        }
    }

    /**
     * 应用页面过渡效果
     */
    applyPageTransition() {
        const mainContent = document.getElementById('main-content');
        if (!mainContent) return;

        // 添加过渡类
        mainContent.classList.add('page-transition');

        // 移除过渡类
        setTimeout(() => {
            mainContent.classList.remove('page-transition');
        }, 300);
    }

    /**
     * 更新浏览器历史记录
     * @param {string} path 路径
     */
    updateHistory(path) {
        try {
            if (this.hashMode) {
                window.location.hash = path;
            } else {
                const fullPath = this.basePath + path;
                window.history.pushState({}, '', fullPath);
            }
        } catch (error) {
            console.error('更新历史记录失败:', error);
        }
    }

    /**
     * 更新页面标题
     * @param {string} title 页面标题
     */
    updatePageTitle(title) {
        try {
            const appTitle = 'MelodyMeet - 音乐弹幕互动平台';
            document.title = title ? `${title} - ${appTitle}` : appTitle;
        } catch (error) {
            console.error('更新页面标题失败:', error);
        }
    }

    /**
     * 执行前置钩子
     * @param {string} to 目标路由
     * @param {string} from 来源路由
     * @returns {Promise<boolean>} 是否继续导航
     */
    async executeBeforeHooks(to, from) {
        try {
            for (const hook of this.beforeEachHooks) {
                const result = await hook(to, from);
                if (result === false) {
                    return false;
                }
            }
            return true;
        } catch (error) {
            console.error('执行前置钩子失败:', error);
            return false;
        }
    }

    /**
     * 执行后置钩子
     * @param {Object} route 当前路由
     * @param {Object} params 路由参数
     */
    async executeAfterHooks(route, params) {
        try {
            for (const hook of this.afterEachHooks) {
                await hook(route, params);
            }
        } catch (error) {
            console.error('执行后置钩子失败:', error);
        }
    }

    /**
     * 添加前置钩子
     * @param {Function} hook 钩子函数
     */
    beforeEach(hook) {
        if (typeof hook === 'function') {
            this.beforeEachHooks.push(hook);
        }
    }

    /**
     * 添加后置钩子
     * @param {Function} hook 钩子函数
     */
    afterEach(hook) {
        if (typeof hook === 'function') {
            this.afterEachHooks.push(hook);
        }
    }

    /**
     * 显示加载状态
     */
    showLoading() {
        const mainContent = document.getElementById('main-content');
        if (!mainContent) return;

        // 创建加载指示器
        const loadingElement = document.createElement('div');
        loadingElement.className = 'page-loading';
        loadingElement.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>页面加载中...</p>
            </div>
        `;

        // 添加加载样式
        const loadingStyle = document.createElement('style');
        loadingStyle.textContent = `
            .page-loading {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                backdrop-filter: blur(5px);
            }

            .loading-spinner {
                text-align: center;
                color: #ffffff;
            }

            .spinner {
                width: 50px;
                height: 50px;
                border: 3px solid rgba(255, 255, 255, 0.1);
                border-top-color: #4ECDC4;
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin: 0 auto 16px;
            }

            @keyframes spin {
                to {
                    transform: rotate(360deg);
                }
            }

            .page-transition {
                opacity: 0.8;
                transform: translateY(10px);
                transition: all 0.3s ease;
            }
        `;

        if (!document.getElementById('router-loading-styles')) {
            loadingStyle.id = 'router-loading-styles';
            document.head.appendChild(loadingStyle);
        }

        document.body.appendChild(loadingElement);
    }

    /**
     * 隐藏加载状态
     */
    hideLoading() {
        const loadingElement = document.querySelector('.page-loading');
        if (loadingElement) {
            loadingElement.remove();
        }
    }

    /**
     * 显示错误消息
     * @param {string} message 错误消息
     */
    showError(message) {
        const errorElement = document.createElement('div');
        errorElement.className = 'router-error';
        errorElement.innerHTML = `
            <div class="error-content">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>页面加载失败</h3>
                <p>${message}</p>
                <button class="retry-button" onclick="location.reload()">
                    <i class="fas fa-redo"></i> 重新加载
                </button>
            </div>
        `;

        // 添加错误样式
        const errorStyle = document.createElement('style');
        errorStyle.textContent = `
            .router-error {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.9);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                backdrop-filter: blur(10px);
            }

            .error-content {
                text-align: center;
                color: #ffffff;
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 12px;
                padding: 40px;
                max-width: 400px;
            }

            .error-content i {
                font-size: 48px;
                color: #ff6b6b;
                margin-bottom: 16px;
            }

            .error-content h3 {
                margin: 0 0 12px 0;
                font-size: 20px;
                color: #ffffff;
            }

            .error-content p {
                margin: 0 0 24px 0;
                color: rgba(255, 255, 255, 0.7);
            }

            .retry-button {
                background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                border: none;
                color: #ffffff;
                padding: 12px 24px;
                border-radius: 8px;
                cursor: pointer;
                font-size: 14px;
                font-weight: 500;
                transition: all 0.3s ease;
                display: inline-flex;
                align-items: center;
                gap: 8px;
            }

            .retry-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(78, 205, 196, 0.4);
            }
        `;

        if (!document.getElementById('router-error-styles')) {
            errorStyle.id = 'router-error-styles';
            document.head.appendChild(errorStyle);
        }

        document.body.appendChild(errorElement);
    }

    /**
     * 显示通知消息
     * @param {string} message 消息内容
     * @param {string} type 消息类型
     */
    showNotification(message, type = 'info') {
        // 创建通知容器
        let notificationContainer = document.querySelector('.router-notifications');
        if (!notificationContainer) {
            notificationContainer = document.createElement('div');
            notificationContainer.className = 'router-notifications';
            notificationContainer.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                display: flex;
                flex-direction: column;
                gap: 10px;
            `;
            document.body.appendChild(notificationContainer);
        }

        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `router-notification router-notification-${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle'
        };

        notification.innerHTML = `
            <div class="notification-content">
                <i class="${icons[type]}"></i>
                <span>${message}</span>
            </div>
        `;

        // 添加通知样式
        const notificationStyle = document.createElement('style');
        notificationStyle.textContent = `
            .router-notification {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 8px;
                padding: 12px 16px;
                color: #ffffff;
                font-size: 14px;
                backdrop-filter: blur(10px);
                transform: translateX(100%);
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                gap: 8px;
                min-width: 250px;
            }

            .router-notification.show {
                transform: translateX(0);
            }

            .router-notification-success {
                border-color: rgba(40, 167, 69, 0.5);
                background: rgba(40, 167, 69, 0.1);
            }

            .router-notification-error {
                border-color: rgba(220, 53, 69, 0.5);
                background: rgba(220, 53, 69, 0.1);
            }

            .router-notification-info {
                border-color: rgba(78, 205, 196, 0.5);
                background: rgba(78, 205, 196, 0.1);
            }
        `;

        if (!document.getElementById('router-notification-styles')) {
            notificationStyle.id = 'router-notification-styles';
            document.head.appendChild(notificationStyle);
        }

        notificationContainer.appendChild(notification);

        // 显示动画
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // 自动隐藏
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notificationContainer.contains(notification)) {
                    notificationContainer.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    /**
     * 创建404组件
     * @returns {Object} 404组件
     */
    createNotFoundComponent() {
        return {
            init: () => {
                const mainContent = document.getElementById('main-content');
                if (mainContent) {
                    mainContent.innerHTML = `
                        <div class="not-found-container">
                            <div class="not-found-content">
                                <i class="fas fa-search"></i>
                                <h1>404</h1>
                                <h2>页面未找到</h2>
                                <p>您访问的页面不存在或已被移动</p>
                                <div class="not-found-actions">
                                    <button class="btn btn-primary" onclick="Router.navigateTo('/')">
                                        <i class="fas fa-home"></i> 返回首页
                                    </button>
                                    <button class="btn btn-secondary" onclick="history.back()">
                                        <i class="fas fa-arrow-left"></i> 返回上一页
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;

                    // 添加404样式
                    const style = document.createElement('style');
                    style.textContent = `
                        .not-found-container {
                            min-height: 100vh;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                            color: #ffffff;
                            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        }

                        .not-found-content {
                            text-align: center;
                            background: rgba(255, 255, 255, 0.05);
                            border: 1px solid rgba(255, 255, 255, 0.1);
                            border-radius: 16px;
                            padding: 60px 40px;
                            backdrop-filter: blur(10px);
                            max-width: 500px;
                            width: 90%;
                        }

                        .not-found-content i {
                            font-size: 64px;
                            color: #4ECDC4;
                            margin-bottom: 20px;
                            opacity: 0.8;
                        }

                        .not-found-content h1 {
                            font-size: 72px;
                            font-weight: 700;
                            margin: 0 0 10px 0;
                            background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                            -webkit-background-clip: text;
                            -webkit-text-fill-color: transparent;
                            background-clip: text;
                        }

                        .not-found-content h2 {
                            font-size: 24px;
                            margin: 0 0 16px 0;
                            color: #ffffff;
                        }

                        .not-found-content p {
                            font-size: 16px;
                            color: rgba(255, 255, 255, 0.7);
                            margin: 0 0 32px 0;
                        }

                        .not-found-actions {
                            display: flex;
                            gap: 16px;
                            justify-content: center;
                            flex-wrap: wrap;
                        }

                        .btn {
                            padding: 12px 24px;
                            border: none;
                            border-radius: 8px;
                            cursor: pointer;
                            font-size: 14px;
                            font-weight: 500;
                            transition: all 0.3s ease;
                            display: inline-flex;
                            align-items: center;
                            gap: 8px;
                            text-decoration: none;
                        }

                        .btn-primary {
                            background: linear-gradient(45deg, #4ECDC4, #45B7D1);
                            color: #ffffff;
                        }

                        .btn-primary:hover {
                            transform: translateY(-2px);
                            box-shadow: 0 8px 25px rgba(78, 205, 196, 0.4);
                        }

                        .btn-secondary {
                            background: rgba(255, 255, 255, 0.1);
                            color: #ffffff;
                            border: 1px solid rgba(255, 255, 255, 0.2);
                        }

                        .btn-secondary:hover {
                            background: rgba(255, 255, 255, 0.15);
                            border-color: #4ECDC4;
                        }
                    `;
                    document.head.appendChild(style);
                }
                return true;
            },
            destroy: () => {
                // 清理404组件
                const mainContent = document.getElementById('main-content');
                if (mainContent) {
                    mainContent.innerHTML = '';
                }
            }
        };
    }

    /**
     * 创建错误组件
     * @param {string} errorMessage 错误消息
     * @returns {Object} 错误组件
     */
    createErrorComponent(errorMessage) {
        return {
            init: () => {
                const mainContent = document.getElementById('main-content');
                if (mainContent) {
                    mainContent.innerHTML = `
                        <div class="error-container">
                            <div class="error-content">
                                <i class="fas fa-exclamation-triangle"></i>
                                <h2>页面加载失败</h2>
                                <p>${errorMessage}</p>
                                <button class="retry-button" onclick="location.reload()">
                                    <i class="fas fa-redo"></i> 重新加载
                                </button>
                            </div>
                        </div>
                    `;
                }
                return true;
            },
            destroy: () => {
                // 清理错误组件
                const mainContent = document.getElementById('main-content');
                if (mainContent) {
                    mainContent.innerHTML = '';
                }
            }
        };
    }

    /**
     * 获取当前路由信息
     * @returns {Object} 当前路由信息
     */
    getCurrentRoute() {
        return {
            route: this.currentRoute,
            params: this.currentParams,
            component: this.currentComponent
        };
    }

    /**
     * 获取路由列表
     * @returns {Array} 路由列表
     */
    getRoutes() {
        return Array.from(this.routes.values());
    }

    /**
     * 获取路由信息
     * @param {string} name 路由名称
     * @returns {Object|null} 路由信息
     */
    getRoute(name) {
        return this.routes.get(name) || null;
    }

    /**
     * 生成路由路径
     * @param {string} name 路由名称
     * @param {Object} params 路由参数
     * @returns {string} 生成的路径
     */
    generatePath(name, params = {}) {
        const route = this.routes.get(name);
        if (!route) {
            console.error('未找到路由:', name);
            return '/';
        }

        let path = route.path;
        
        // 替换参数占位符
        Object.keys(params).forEach(key => {
            const placeholder = `:${key}`;
            path = path.replace(placeholder, params[key]);
        });

        return path;
    }

    /**
     * 后退到上一页
     */
    goBack() {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            this.navigateTo('/');
        }
    }

    /**
     * 前进到下一页
     */
    goForward() {
        window.history.forward();
    }

    /**
     * 跳转到指定历史记录位置
     * @param {number} delta 历史记录位置差值
     */
    go(delta) {
        window.history.go(delta);
    }

    /**
     * 销毁路由服务
     */
    destroy() {
        try {
            // 销毁当前组件
            this.destroyCurrentComponent();

            // 清理事件监听器
            window.removeEventListener('hashchange', this.handleRouteChange);
            window.removeEventListener('popstate', this.handleRouteChange);
            document.removeEventListener('click', this.handleLinkClick);

            // 清理定时器
            if (this.loadingTimeout) {
                clearTimeout(this.loadingTimeout);
            }

            console.log('路由服务已销毁');
        } catch (error) {
            console.error('销毁路由服务失败:', error);
        }
    }
}

// 创建全局路由实例
const Router = new RouterService();

// 暴露到全局作用域
window.Router = Router;

// 导出
export default Router;