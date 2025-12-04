/**
 * 导航栏组件
 * 提供全局导航功能
 */
export class Navbar {
    constructor(options = {}) {
        this.props = options.props || {};
        this.router = options.router;
        this.user = options.user || null;
        this.onUserMenuToggle = options.onUserMenuToggle;
        
        // 组件状态
        this.state = {
            isUserMenuOpen: false,
            isMobileMenuOpen: false,
            isScrolled: false
        };
        
        // 绑定方法
        this.handleNavigation = this.handleNavigation.bind(this);
        this.handleUserMenuToggle = this.handleUserMenuToggle.bind(this);
        this.handleMobileMenuToggle = this.handleMobileMenuToggle.bind(this);
        this.handleScroll = this.handleScroll.bind(this);
        this.handleClickOutside = this.handleClickOutside.bind(this);
    }

    /**
     * 渲染组件
     */
    async render() {
        console.log('ℹ️ 渲染导航栏组件');
        
        return `
            <nav class="navbar" id="main-navbar">
                <div class="navbar-container">
                    <!-- Logo -->
                    <div class="navbar-brand">
                        <a href="#" class="brand-link" data-route="/">
                            <i class="fas fa-music brand-icon"></i>
                            <span class="brand-text">MelodyMeet</span>
                        </a>
                    </div>

                    <!-- 桌面端导航菜单 -->
                    <div class="navbar-menu desktop-menu">
                        <ul class="nav-list">
                            <li class="nav-item">
                                <a href="#" class="nav-link" data-route="/">
                                    <i class="fas fa-home nav-icon"></i>
                                    <span>首页</span>
                                </a>
                            </li>
                            <li class="nav-item">
                                <a href="#" class="nav-link" data-route="/rooms">
                                    <i class="fas fa-list nav-icon"></i>
                                    <span>房间列表</span>
                                </a>
                            </li>
                            <li class="nav-item">
                                <a href="#" class="nav-link" data-route="/create-room">
                                    <i class="fas fa-plus nav-icon"></i>
                                    <span>创建房间</span>
                                </a>
                            </li>
                            <li class="nav-item">
                                <a href="#" class="nav-link" data-route="/about">
                                    <i class="fas fa-info-circle nav-icon"></i>
                                    <span>关于</span>
                                </a>
                            </li>
                        </ul>
                    </div>

                    <!-- 用户菜单区域 -->
                    <div class="navbar-user">
                        ${this.user ? this.renderUserMenu() : this.renderLoginButton()}
                    </div>

                    <!-- 移动端菜单按钮 -->
                    <div class="mobile-menu-toggle">
                        <button id="mobile-menu-btn" class="menu-toggle-btn">
                            <i class="fas fa-bars"></i>
                        </button>
                    </div>
                </div>

                <!-- 移动端菜单 -->
                <div class="mobile-menu" id="mobile-menu">
                    <div class="mobile-menu-content">
                        <div class="mobile-menu-header">
                            <div class="mobile-menu-brand">
                                <i class="fas fa-music brand-icon"></i>
                                <span class="brand-text">MelodyMeet</span>
                            </div>
                            <button id="mobile-menu-close" class="menu-close-btn">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <div class="mobile-menu-body">
                            <ul class="mobile-nav-list">
                                <li class="mobile-nav-item">
                                    <a href="#" class="mobile-nav-link" data-route="/">
                                        <i class="fas fa-home nav-icon"></i>
                                        <span>首页</span>
                                    </a>
                                </li>
                                <li class="mobile-nav-item">
                                    <a href="#" class="mobile-nav-link" data-route="/rooms">
                                        <i class="fas fa-list nav-icon"></i>
                                        <span>房间列表</span>
                                    </a>
                                </li>
                                <li class="mobile-nav-item">
                                    <a href="#" class="mobile-nav-link" data-route="/create-room">
                                        <i class="fas fa-plus nav-icon"></i>
                                        <span>创建房间</span>
                                    </a>
                                </li>
                                <li class="mobile-nav-item">
                                    <a href="#" class="mobile-nav-link" data-route="/about">
                                        <i class="fas fa-info-circle nav-icon"></i>
                                        <span>关于</span>
                                    </a>
                                </li>
                            </ul>
                            
                            <div class="mobile-menu-footer">
                                ${this.user ? this.renderMobileUserMenu() : this.renderMobileLoginButton()}
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        `;
    }

    /**
     * 渲染用户菜单
     */
    renderUserMenu() {
        return `
            <div class="user-menu">
                <button id="user-menu-btn" class="user-menu-trigger">
                    <div class="user-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <span class="user-name">${this.user.name}</span>
                    <i class="fas fa-chevron-down user-menu-arrow"></i>
                </button>
                
                <div class="user-menu-dropdown" id="user-menu-dropdown">
                    <div class="user-menu-header">
                        <div class="user-menu-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="user-menu-info">
                            <div class="user-menu-name">${this.user.name}</div>
                            <div class="user-menu-email">${this.user.email}</div>
                        </div>
                    </div>
                    
                    <div class="user-menu-body">
                        <a href="#" class="user-menu-item" data-route="/profile">
                            <i class="fas fa-user nav-icon"></i>
                            <span>个人资料</span>
                        </a>
                        <a href="#" class="user-menu-item" data-route="/settings">
                            <i class="fas fa-cog nav-icon"></i>
                            <span>设置</span>
                        </a>
                        <a href="#" class="user-menu-item" data-route="/help">
                            <i class="fas fa-question-circle nav-icon"></i>
                            <span>帮助中心</span>
                        </a>
                    </div>
                    
                    <div class="user-menu-footer">
                        <button id="logout-btn" class="logout-btn">
                            <i class="fas fa-sign-out-alt nav-icon"></i>
                            <span>退出登录</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染登录按钮
     */
    renderLoginButton() {
        return `
            <div class="auth-buttons">
                <button id="login-btn" class="btn btn-outline">
                    <i class="fas fa-sign-in-alt"></i>
                    <span>登录</span>
                </button>
                <button id="register-btn" class="btn btn-primary">
                    <i class="fas fa-user-plus"></i>
                    <span>注册</span>
                </button>
            </div>
        `;
    }

    /**
     * 渲染移动端用户菜单
     */
    renderMobileUserMenu() {
        return `
            <div class="mobile-user-info">
                <div class="mobile-user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="mobile-user-details">
                    <div class="mobile-user-name">${this.user.name}</div>
                    <div class="mobile-user-email">${this.user.email}</div>
                </div>
            </div>
            <div class="mobile-user-actions">
                <button id="mobile-logout-btn" class="btn btn-outline btn-block">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>退出登录</span>
                </button>
            </div>
        `;
    }

    /**
     * 渲染移动端登录按钮
     */
    renderMobileLoginButton() {
        return `
            <div class="mobile-auth-buttons">
                <button id="mobile-login-btn" class="btn btn-outline btn-block">
                    <i class="fas fa-sign-in-alt"></i>
                    <span>登录</span>
                </button>
                <button id="mobile-register-btn" class="btn btn-primary btn-block">
                    <i class="fas fa-user-plus"></i>
                    <span>注册</span>
                </button>
            </div>
        `;
    }

    /**
     * 组件挂载
     */
    async mount() {
        console.log('ℹ️ 导航栏组件挂载');
        
        // 绑定事件监听器
        this.bindEventListeners();
        
        // 添加样式
        this.addStyles();
        
        // 添加滚动监听
        this.addScrollListener();
        
        // 添加点击外部监听
        this.addClickOutsideListener();
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 导航链接点击事件
        document.querySelectorAll('.nav-link, .mobile-nav-link, .brand-link').forEach(link => {
            link.addEventListener('click', this.handleNavigation);
        });
        
        // 用户菜单按钮
        const userMenuBtn = document.getElementById('user-menu-btn');
        if (userMenuBtn) {
            userMenuBtn.addEventListener('click', this.handleUserMenuToggle);
        }
        
        // 移动端菜单按钮
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenuClose = document.getElementById('mobile-menu-close');
        
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', this.handleMobileMenuToggle);
        }
        if (mobileMenuClose) {
            mobileMenuClose.addEventListener('click', this.handleMobileMenuToggle);
        }
        
        // 登录和注册按钮
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        const mobileLoginBtn = document.getElementById('mobile-login-btn');
        const mobileRegisterBtn = document.getElementById('mobile-register-btn');
        
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.handleAuthAction('login'));
        }
        if (registerBtn) {
            registerBtn.addEventListener('click', () => this.handleAuthAction('register'));
        }
        if (mobileLoginBtn) {
            mobileLoginBtn.addEventListener('click', () => this.handleAuthAction('login'));
        }
        if (mobileRegisterBtn) {
            mobileRegisterBtn.addEventListener('click', () => this.handleAuthAction('register'));
        }
        
        // 退出登录按钮
        const logoutBtn = document.getElementById('logout-btn');
        const mobileLogoutBtn = document.getElementById('mobile-logout-btn');
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleAuthAction('logout'));
        }
        if (mobileLogoutBtn) {
            mobileLogoutBtn.addEventListener('click', () => this.handleAuthAction('logout'));
        }
    }

    /**
     * 处理导航
     */
    handleNavigation(e) {
        e.preventDefault();
        
        const route = e.currentTarget.dataset.route;
        if (route) {
            console.log('ℹ️ 导航到:', route);
            
            if (this.router) {
                this.router.navigate(route);
            } else {
                window.location.hash = route;
            }
            
            // 关闭移动端菜单
            if (this.state.isMobileMenuOpen) {
                this.toggleMobileMenu(false);
            }
        }
    }

    /**
     * 处理用户菜单切换
     */
    handleUserMenuToggle(e) {
        e.preventDefault();
        e.stopPropagation();
        
        this.toggleUserMenu(!this.state.isUserMenuOpen);
    }

    /**
     * 处理移动端菜单切换
     */
    handleMobileMenuToggle(e) {
        e.preventDefault();
        
        this.toggleMobileMenu(!this.state.isMobileMenuOpen);
    }

    /**
     * 处理认证操作
     */
    handleAuthAction(action) {
        console.log('ℹ️ 认证操作:', action);
        
        switch (action) {
            case 'login':
                if (window.App && window.App.showLoginModal) {
                    window.App.showLoginModal();
                } else {
                    window.location.hash = '/login';
                }
                break;
                
            case 'register':
                if (window.App && window.App.showRegisterModal) {
                    window.App.showRegisterModal();
                } else {
                    window.location.hash = '/register';
                }
                break;
                
            case 'logout':
                this.handleLogout();
                break;
        }
        
        // 关闭菜单
        this.toggleUserMenu(false);
        this.toggleMobileMenu(false);
    }

    /**
     * 处理退出登录
     */
    handleLogout() {
        console.log('ℹ️ 用户退出登录');
        
        // 清除用户数据
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        
        // 更新状态
        this.user = null;
        
        // 显示通知
        if (window.App && window.App.showNotification) {
            window.App.showNotification('已退出登录', 'info');
        }
        
        // 刷新页面或导航到首页
        if (this.router) {
            this.router.navigate('/');
        } else {
            window.location.hash = '/';
            window.location.reload();
        }
    }

    /**
     * 处理滚动
     */
    handleScroll() {
        const scrolled = window.scrollY > 10;
        
        if (scrolled !== this.state.isScrolled) {
            this.state.isScrolled = scrolled;
            
            const navbar = document.getElementById('main-navbar');
            if (navbar) {
                if (scrolled) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            }
        }
    }

    /**
     * 处理点击外部
     */
    handleClickOutside(e) {
        const userMenu = document.querySelector('.user-menu');
        const userMenuBtn = document.getElementById('user-menu-btn');
        
        if (this.state.isUserMenuOpen && 
            userMenu && 
            userMenuBtn && 
            !userMenu.contains(e.target) && 
            !userMenuBtn.contains(e.target)) {
            this.toggleUserMenu(false);
        }
    }

    /**
     * 切换用户菜单
     */
    toggleUserMenu(open) {
        this.state.isUserMenuOpen = open;
        
        const dropdown = document.getElementById('user-menu-dropdown');
        const trigger = document.getElementById('user-menu-btn');
        
        if (dropdown && trigger) {
            if (open) {
                dropdown.classList.add('show');
                trigger.classList.add('active');
            } else {
                dropdown.classList.remove('show');
                trigger.classList.remove('active');
            }
        }
    }

    /**
     * 切换移动端菜单
     */
    toggleMobileMenu(open) {
        this.state.isMobileMenuOpen = open;
        
        const mobileMenu = document.getElementById('mobile-menu');
        const body = document.body;
        
        if (mobileMenu) {
            if (open) {
                mobileMenu.classList.add('show');
                body.classList.add('mobile-menu-open');
            } else {
                mobileMenu.classList.remove('show');
                body.classList.remove('mobile-menu-open');
            }
        }
    }

    /**
     * 添加滚动监听
     */
    addScrollListener() {
        window.addEventListener('scroll', this.handleScroll);
        
        // 初始化滚动状态
        this.handleScroll();
    }

    /**
     * 添加点击外部监听
     */
    addClickOutsideListener() {
        document.addEventListener('click', this.handleClickOutside);
    }

    /**
     * 更新用户状态
     */
    updateUser(user) {
        this.user = user;
        
        // 重新渲染用户菜单区域
        const userContainer = document.querySelector('.navbar-user');
        if (userContainer) {
            userContainer.innerHTML = this.user ? this.renderUserMenu() : this.renderLoginButton();
            
            // 重新绑定事件
            const userMenuBtn = document.getElementById('user-menu-btn');
            if (userMenuBtn) {
                userMenuBtn.addEventListener('click', this.handleUserMenuToggle);
            }
            
            // 重新绑定登录按钮
            const loginBtn = document.getElementById('login-btn');
            const registerBtn = document.getElementById('register-btn');
            
            if (loginBtn) {
                loginBtn.addEventListener('click', () => this.handleAuthAction('login'));
            }
            if (registerBtn) {
                registerBtn.addEventListener('click', () => this.handleAuthAction('register'));
            }
        }
    }

    /**
     * 添加样式
     */
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .navbar {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                z-index: 1000;
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border-bottom: 1px solid var(--glass-border);
                transition: all 0.3s ease;
            }
            
            .navbar.scrolled {
                background: var(--glass-bg-strong);
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
            }
            
            .navbar-container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 0 1rem;
                display: flex;
                align-items: center;
                justify-content: space-between;
                height: 4rem;
            }
            
            .navbar-brand {
                flex-shrink: 0;
            }
            
            .brand-link {
                display: flex;
                align-items: center;
                text-decoration: none;
                color: var(--text-primary);
                transition: all 0.3s ease;
            }
            
            .brand-link:hover {
                color: var(--primary);
            }
            
            .brand-icon {
                font-size: 1.5rem;
                margin-right: 0.5rem;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }
            
            .brand-text {
                font-size: 1.25rem;
                font-weight: 700;
            }
            
            .navbar-menu {
                flex: 1;
                display: flex;
                justify-content: center;
            }
            
            .nav-list {
                display: flex;
                list-style: none;
                margin: 0;
                padding: 0;
                gap: 0.5rem;
            }
            
            .nav-item {
                position: relative;
            }
            
            .nav-link {
                display: flex;
                align-items: center;
                padding: 0.75rem 1rem;
                text-decoration: none;
                color: var(--text-secondary);
                border-radius: 8px;
                transition: all 0.3s ease;
                position: relative;
                overflow: hidden;
            }
            
            .nav-link:hover {
                color: var(--primary);
                background: var(--glass-bg-hover);
            }
            
            .nav-link.active {
                color: var(--primary);
                background: var(--glass-bg-active);
            }
            
            .nav-link::before {
                content: '';
                position: absolute;
                bottom: 0;
                left: 50%;
                width: 0;
                height: 2px;
                background: var(--primary);
                transition: all 0.3s ease;
                transform: translateX(-50%);
            }
            
            .nav-link.active::before {
                width: 80%;
            }
            
            .nav-icon {
                margin-right: 0.5rem;
                font-size: 1rem;
            }
            
            .navbar-user {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .auth-buttons {
                display: flex;
                gap: 0.5rem;
            }
            
            .user-menu {
                position: relative;
            }
            
            .user-menu-trigger {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                padding: 0.5rem 1rem;
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                border-radius: 8px;
                color: var(--text-primary);
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .user-menu-trigger:hover {
                background: var(--glass-bg-hover);
            }
            
            .user-menu-trigger.active {
                background: var(--glass-bg-active);
            }
            
            .user-avatar {
                width: 32px;
                height: 32px;
                border-radius: 50%;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 0.875rem;
            }
            
            .user-name {
                font-weight: 500;
                font-size: 0.875rem;
            }
            
            .user-menu-arrow {
                font-size: 0.75rem;
                transition: transform 0.3s ease;
            }
            
            .user-menu-trigger.active .user-menu-arrow {
                transform: rotate(180deg);
            }
            
            .user-menu-dropdown {
                position: absolute;
                top: 100%;
                right: 0;
                margin-top: 0.5rem;
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 12px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
                min-width: 200px;
                opacity: 0;
                visibility: hidden;
                transform: translateY(-10px);
                transition: all 0.3s ease;
                z-index: 1001;
            }
            
            .user-menu-dropdown.show {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }
            
            .user-menu-header {
                padding: 1rem;
                border-bottom: 1px solid var(--glass-border);
                display: flex;
                align-items: center;
                gap: 0.75rem;
            }
            
            .user-menu-avatar {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 1rem;
            }
            
            .user-menu-info {
                flex: 1;
            }
            
            .user-menu-name {
                font-weight: 600;
                font-size: 0.875rem;
                color: var(--text-primary);
            }
            
            .user-menu-email {
                font-size: 0.75rem;
                color: var(--text-secondary);
                margin-top: 0.25rem;
            }
            
            .user-menu-body {
                padding: 0.5rem 0;
            }
            
            .user-menu-item {
                display: flex;
                align-items: center;
                padding: 0.75rem 1rem;
                text-decoration: none;
                color: var(--text-secondary);
                transition: all 0.3s ease;
            }
            
            .user-menu-item:hover {
                background: var(--glass-bg-hover);
                color: var(--primary);
            }
            
            .user-menu-footer {
                padding: 0.5rem;
                border-top: 1px solid var(--glass-border);
            }
            
            .logout-btn {
                width: 100%;
                padding: 0.75rem;
                background: transparent;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                border-radius: 6px;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                font-size: 0.875rem;
            }
            
            .logout-btn:hover {
                background: var(--glass-bg-hover);
                color: var(--danger);
            }
            
            .mobile-menu-toggle {
                display: none;
            }
            
            .menu-toggle-btn {
                background: transparent;
                border: none;
                color: var(--text-primary);
                font-size: 1.25rem;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 6px;
                transition: all 0.3s ease;
            }
            
            .menu-toggle-btn:hover {
                background: var(--glass-bg-hover);
            }
            
            .mobile-menu {
                position: fixed;
                top: 0;
                right: -100%;
                width: 80%;
                max-width: 320px;
                height: 100vh;
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border-left: 1px solid var(--glass-border);
                transition: right 0.3s ease;
                z-index: 1002;
            }
            
            .mobile-menu.show {
                right: 0;
            }
            
            .mobile-menu-content {
                height: 100%;
                display: flex;
                flex-direction: column;
            }
            
            .mobile-menu-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 1rem;
                border-bottom: 1px solid var(--glass-border);
            }
            
            .mobile-menu-brand {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .menu-close-btn {
                background: transparent;
                border: none;
                color: var(--text-primary);
                font-size: 1.25rem;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 6px;
                transition: all 0.3s ease;
            }
            
            .menu-close-btn:hover {
                background: var(--glass-bg-hover);
            }
            
            .mobile-menu-body {
                flex: 1;
                padding: 1rem;
                overflow-y: auto;
            }
            
            .mobile-nav-list {
                list-style: none;
                margin: 0;
                padding: 0;
            }
            
            .mobile-nav-item {
                margin-bottom: 0.5rem;
            }
            
            .mobile-nav-link {
                display: flex;
                align-items: center;
                padding: 1rem;
                text-decoration: none;
                color: var(--text-secondary);
                border-radius: 8px;
                transition: all 0.3s ease;
            }
            
            .mobile-nav-link:hover {
                background: var(--glass-bg-hover);
                color: var(--primary);
            }
            
            .mobile-nav-link.active {
                background: var(--glass-bg-active);
                color: var(--primary);
            }
            
            .mobile-menu-footer {
                padding: 1rem;
                border-top: 1px solid var(--glass-border);
            }
            
            .mobile-user-info {
                display: flex;
                align-items: center;
                gap: 1rem;
                margin-bottom: 1rem;
            }
            
            .mobile-user-avatar {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
            }
            
            .mobile-user-name {
                font-weight: 600;
                color: var(--text-primary);
            }
            
            .mobile-user-email {
                font-size: 0.875rem;
                color: var(--text-secondary);
            }
            
            .mobile-user-actions {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .mobile-auth-buttons {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .btn-block {
                width: 100%;
            }
            
            @media (max-width: 768px) {
                .desktop-menu {
                    display: none;
                }
                
                .mobile-menu-toggle {
                    display: block;
                }
                
                .navbar-user {
                    display: none;
                }
                
                .navbar-container {
                    padding: 0 1rem;
                }
                
                .auth-buttons {
                    flex-direction: column;
                    gap: 0.5rem;
                }
                
                .btn {
                    padding: 0.5rem 1rem;
                    font-size: 0.875rem;
                }
            }
            
            @media (max-width: 480px) {
                .brand-text {
                    display: none;
                }
                
                .mobile-menu {
                    width: 100%;
                    max-width: none;
                }
            }
            
            body.mobile-menu-open {
                overflow: hidden;
            }
            
            body.mobile-menu-open::before {
                content: '';
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                z-index: 1001;
                backdrop-filter: blur(2px);
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 销毁组件
     */
    destroy() {
        console.log('ℹ️ 导航栏组件销毁');
        
        // 移除事件监听器
        window.removeEventListener('scroll', this.handleScroll);
        document.removeEventListener('click', this.handleClickOutside);
        
        // 移除样式
        const style = document.querySelector('style[data-navbar-styles]');
        if (style) {
            style.remove();
        }
    }
}

export default Navbar;