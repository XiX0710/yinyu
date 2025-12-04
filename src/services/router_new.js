/**
 * MelodyMeet 路由器
 * 基于哈希的路由系统，支持动态路由和嵌套路由
 */
export class Router {
    constructor(options = {}) {
        this.routes = [];
        this.currentRoute = null;
        this.currentComponent = null;
        this.hooks = {
            beforeEach: [],
            afterEach: []
        };
        this.options = {
            mode: 'hash',
            base: '',
            linkActiveClass: 'active',
            ...options
        };
        this.initialized = false;
        this.loading = false;
        
        // 绑定方法
        this.navigate = this.navigate.bind(this);
        this.handleHashChange = this.handleHashChange.bind(this);
        this.handlePopState = this.handlePopState.bind(this);
        this.handleLinkClick = this.handleLinkClick.bind(this);
    }

    /**
     * 初始化路由器
     */
    async init() {
        if (this.initialized) {
            console.warn('路由器已经初始化');
            return;
        }

        console.log('🚀 初始化路由器...');
        
        try {
            // 绑定事件监听器
            this.bindEventListeners();
            
            // 处理初始路由
            await this.processInitialRoute();
            
            this.initialized = true;
            console.log('✅ 路由器初始化完成');
            
        } catch (error) {
            console.error('❌ 路由器初始化失败:', error);
            throw error;
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        console.log('🔗 绑定事件监听器...');
        
        // 监听路由变化事件
        if (this.options.mode === 'hash') {
            window.addEventListener('hashchange', this.handleHashChange);
        } else {
            window.addEventListener('popstate', this.handlePopState);
        }
        
        // 监听页面加载事件
        window.addEventListener('load', () => {
            this.processInitialRoute();
        });
        
        // 监听所有链接点击事件
        document.addEventListener('click', this.handleLinkClick);
        
        console.log('✅ 事件监听器绑定完成');
    }

    /**
     * 处理链接点击事件
     */
    handleLinkClick(event) {
        const link = event.target.closest('a');
        
        if (!link) return;
        
        // 检查是否是路由链接
        if (this.isRouteLink(link)) {
            event.preventDefault();
            
            const href = link.getAttribute('href');
            const path = href.replace('#', '');
            
            console.log(`🖱️ 路由链接点击: ${path}`);
            this.navigate(path);
        }
    }

    /**
     * 检查是否是路由链接
     */
    isRouteLink(link) {
        const href = link.getAttribute('href');
        
        if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
            return false;
        }
        
        // 检查是否以 # 开头
        return href.startsWith('#');
    }

    /**
     * 处理哈希变化
     */
    handleHashChange(event) {
        console.log('🔄 哈希变化事件:', event);
        const path = window.location.hash.slice(1) || '/';
        this.navigate(path, false);
    }

    /**
     * 处理浏览器历史变化
     */
    handlePopState(event) {
        console.log('🔄 历史状态变化事件:', event);
        const path = window.location.pathname;
        this.navigate(path, false);
    }

    /**
     * 处理初始路由
     */
    async processInitialRoute() {
        console.log('🎯 处理初始路由...');
        
        let path;
        
        if (this.options.mode === 'hash') {
            path = window.location.hash.slice(1) || '/';
        } else {
            path = window.location.pathname;
        }
        
        if (path) {
            await this.navigate(path, false);
        }
    }

    /**
     * 添加路由
     */
    addRoute(path, component, options = {}) {
        const route = {
            path: this.normalizePath(path),
            component,
            props: options.props || {},
            meta: options.meta || {},
            children: options.children || []
        };
        
        this.routes.push(route);
        console.log(`📍 添加路由: ${path} -> ${component}`);
        
        return this;
    }

    /**
     * 导航到指定路径
     */
    async navigate(path, updateHistory = true) {
        console.log(`🧭 导航到: ${path}`);
        
        if (this.loading) {
            console.warn('导航正在进行中，忽略此次导航');
            return;
        }
        
        try {
            this.loading = true;
            
            // 执行前置钩子
            const shouldContinue = await this.runHooks('beforeEach', { path, route: this.currentRoute });
            if (!shouldContinue) {
                console.log('🚫 导航被前置钩子取消');
                return;
            }
            
            // 查找路由
            const route = this.findRoute(path);
            if (!route) {
                console.error(`❌ 未找到路由: ${path}`);
                this.showError(`页面未找到: ${path}`);
                return;
            }
            
            console.log(`📍 找到路由:`, route);
            
            // 更新浏览器历史
            if (updateHistory) {
                this.updateHistory(path);
            }
            
            // 销毁当前组件
            if (this.currentComponent && this.currentComponent.destroy) {
                console.log('🗑️ 销毁当前组件');
                this.currentComponent.destroy();
            }
            
            // 加载新组件
            console.log(`🔄 加载组件: ${route.component}`);
            const ComponentClass = await this.loadComponent(route.component);
            
            if (!ComponentClass) {
                throw new Error(`无法加载组件: ${route.component}`);
            }
            
            // 创建组件实例
            this.currentComponent = new ComponentClass({
                props: { ...route.props, ...this.parseParams(path, route) },
                router: this
            });
            
            // 渲染组件
            await this.renderComponent(this.currentComponent);
            
            // 更新当前路由
            this.currentRoute = route;
            
            // 执行后置钩子
            await this.runHooks('afterEach', { path, route });
            
            console.log('✅ 导航完成');
            
        } catch (error) {
            console.error('❌ 导航失败:', error);
            this.showError(`导航失败: ${error.message}`);
            
        } finally {
            this.loading = false;
        }
    }

    /**
     * 查找路由
     */
    findRoute(path) {
        const normalizedPath = this.normalizePath(path);
        
        // 精确匹配
        let route = this.routes.find(r => r.path === normalizedPath);
        if (route) return route;
        
        // 动态路由匹配
        route = this.matchDynamicRoute(normalizedPath);
        if (route) return route;
        
        // 404路由
        return this.routes.find(r => r.path === '/404') || null;
    }

    /**
     * 匹配动态路由
     */
    matchDynamicRoute(path) {
        for (const route of this.routes) {
            if (route.path.includes(':')) {
                const routePattern = route.path.replace(/:([^/]+)/g, '([^/]+)');
                const regex = new RegExp(`^${routePattern}$`);
                
                if (regex.test(path)) {
                    return route;
                }
            }
        }
        return null;
    }

    /**
     * 解析路由参数
     */
    parseParams(path, route) {
        const params = {};
        
        if (route.path.includes(':')) {
            const pathParts = this.normalizePath(path).split('/');
            const routeParts = route.path.split('/');
            
            routeParts.forEach((part, index) => {
                if (part.startsWith(':')) {
                    const paramName = part.slice(1);
                    params[paramName] = pathParts[index];
                }
            });
        }
        
        // 解析查询参数
        const queryString = path.split('?')[1];
        if (queryString) {
            const urlParams = new URLSearchParams(queryString);
            urlParams.forEach((value, key) => {
                params[key] = value;
            });
        }
        
        return params;
    }

    /**
     * 加载组件
     */
    async loadComponent(componentName) {
        try {
            console.log(`📦 加载组件: ${componentName}`);
            
            // 动态导入组件
            const module = await import(`../pages/${componentName}.js`);
            return module.default || module[componentName];
            
        } catch (error) {
            console.error(`❌ 加载组件失败: ${componentName}`, error);
            throw new Error(`无法加载组件: ${componentName}`);
        }
    }

    /**
     * 渲染组件
     */
    async renderComponent(component) {
        console.log('🎨 渲染组件:', component.constructor.name);
        
        const container = document.getElementById('page-container');
        if (!container) {
            throw new Error('找不到页面容器');
        }
        
        // 显示加载状态
        this.showLoading(true);
        
        try {
            // 等待组件渲染
            const html = await component.render();
            
            // 添加页面过渡效果
            container.classList.add('page-transition');
            
            // 更新DOM
            container.innerHTML = html;
            
            // 执行组件挂载逻辑
            if (component.mount) {
                await component.mount();
            }
            
            // 更新页面标题
            this.updateTitle(component.title || 'MelodyMeet');
            
            // 更新活动导航链接
            this.updateActiveLinks();
            
        } catch (error) {
            console.error('❌ 渲染组件失败:', error);
            throw error;
            
        } finally {
            // 隐藏加载状态
            this.showLoading(false);
        }
    }

    /**
     * 更新浏览器历史
     */
    updateHistory(path) {
        if (this.options.mode === 'hash') {
            window.location.hash = path;
        } else {
            const url = this.options.base + path;
            window.history.pushState({}, '', url);
        }
    }

    /**
     * 更新页面标题
     */
    updateTitle(title) {
        document.title = `${title} - MelodyMeet`;
    }

    /**
     * 更新活动导航链接
     */
    updateActiveLinks() {
        const currentPath = this.getCurrentPath();
        
        // 移除所有活动状态
        document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
            link.classList.remove('text-primary', 'font-semibold');
            link.classList.add('text-white');
        });
        
        // 添加活动状态
        document.querySelectorAll(`[data-page="${currentPath.slice(1)}"]`).forEach(link => {
            link.classList.remove('text-white');
            link.classList.add('text-primary', 'font-semibold');
        });
    }

    /**
     * 获取当前路径
     */
    getCurrentPath() {
        if (this.options.mode === 'hash') {
            return window.location.hash.slice(1) || '/';
        } else {
            return window.location.pathname;
        }
    }

    /**
     * 规范化路径
     */
    normalizePath(path) {
        if (!path || path === '/') return '/';
        
        // 移除查询参数
        path = path.split('?')[0];
        
        // 确保以 / 开头
        if (!path.startsWith('/')) {
            path = '/' + path;
        }
        
        // 移除末尾的 /
        if (path.length > 1 && path.endsWith('/')) {
            path = path.slice(0, -1);
        }
        
        return path;
    }

    /**
     * 添加钩子函数
     */
    addHook(type, hook) {
        if (this.hooks[type]) {
            this.hooks[type].push(hook);
        }
    }

    /**
     * 运行钩子函数
     */
    async runHooks(type, context) {
        const hooks = this.hooks[type] || [];
        
        for (const hook of hooks) {
            try {
                const result = await hook(context);
                if (result === false) {
                    return false; // 取消导航
                }
            } catch (error) {
                console.error(`钩子执行失败: ${type}`, error);
            }
        }
        
        return true;
    }

    /**
     * 显示加载状态
     */
    showLoading(show) {
        const loadingEl = document.getElementById('loading-overlay');
        if (loadingEl) {
            if (show) {
                loadingEl.classList.remove('hidden');
            } else {
                loadingEl.classList.add('hidden');
            }
        }
    }

    /**
     * 显示错误信息
     */
    showError(message) {
        console.error('❌ 路由错误:', message);
        
        // 显示错误通知
        if (window.App && window.App.showNotification) {
            window.App.showNotification(message, 'error');
        }
    }

    /**
     * 销毁路由器
     */
    destroy() {
        console.log('🗑️ 销毁路由器');
        
        // 移除事件监听器
        if (this.options.mode === 'hash') {
            window.removeEventListener('hashchange', this.handleHashChange);
        } else {
            window.removeEventListener('popstate', this.handlePopState);
        }
        
        document.removeEventListener('click', this.handleLinkClick);
        
        // 销毁当前组件
        if (this.currentComponent && this.currentComponent.destroy) {
            this.currentComponent.destroy();
        }
        
        this.initialized = false;
    }
}

export default Router;