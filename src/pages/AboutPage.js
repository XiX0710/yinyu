/**
 * 关于页面组件
 * 展示应用信息和开发团队
 */
export class AboutPage {
    constructor(options = {}) {
        this.props = options.props || {};
        this.router = options.router;
        this.title = '关于我们';
        
        // 组件状态
        this.state = {
            isLoading: false,
            error: null
        };
        
        // 绑定方法
        this.handleContactClick = this.handleContactClick.bind(this);
        this.handleGithubClick = this.handleGithubClick.bind(this);
        this.handleBackClick = this.handleBackClick.bind(this);
    }

    /**
     * 渲染组件
     */
    async render() {
        console.log('ℹ️ 渲染关于页面组件');
        
        return `
            <div class="about-page min-h-screen">
                <!-- 页面头部 -->
                <div class="page-header">
                    <div class="container mx-auto px-4 py-8">
                        <div class="flex items-center justify-between">
                            <div>
                                <h1 class="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                                    关于 MelodyMeet
                                </h1>
                                <p class="text-lg text-text-secondary">
                                    与朋友一起享受音乐的社交音乐平台
                                </p>
                            </div>
                            <button id="back-btn" class="btn btn-outline">
                                <i class="fas fa-arrow-left mr-2"></i>
                                返回
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 主要内容 -->
                <div class="about-content">
                    <div class="container mx-auto px-4 py-12">
                        <div class="grid lg:grid-cols-2 gap-12">
                            <!-- 左侧：应用介绍 -->
                            <div class="about-intro">
                                <div class="intro-card">
                                    <div class="intro-icon">
                                        <i class="fas fa-music text-4xl text-primary"></i>
                                    </div>
                                    <h2 class="text-2xl font-semibold mb-4">我们的愿景</h2>
                                    <p class="text-text-secondary mb-6 leading-relaxed">
                                        MelodyMeet 是一个创新的社交音乐平台，旨在让音乐爱好者能够与朋友一起享受音乐的美妙时光。
                                        我们相信音乐是连接人心的桥梁，通过同步播放、弹幕互动等功能，让音乐体验更加丰富多彩。
                                    </p>
                                    
                                    <div class="feature-list">
                                        <div class="feature-item">
                                            <i class="fas fa-check-circle text-primary mr-3"></i>
                                            <span>实时同步播放，享受一致的音乐体验</span>
                                        </div>
                                        <div class="feature-item">
                                            <i class="fas fa-check-circle text-primary mr-3"></i>
                                            <span>弹幕互动，分享音乐感受</span>
                                        </div>
                                        <div class="feature-item">
                                            <i class="fas fa-check-circle text-primary mr-3"></i>
                                            <span>创建私人房间，邀请好友加入</span>
                                        </div>
                                        <div class="feature-item">
                                            <i class="fas fa-check-circle text-primary mr-3"></i>
                                            <span>跨平台支持，随时随地享受音乐</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 右侧：技术栈 -->
                            <div class="tech-stack">
                                <div class="tech-card">
                                    <h2 class="text-2xl font-semibold mb-6">技术栈</h2>
                                    <div class="tech-categories">
                                        <div class="tech-category">
                                            <h3 class="text-lg font-medium mb-3 text-primary">前端技术</h3>
                                            <div class="tech-tags">
                                                <span class="tech-tag">HTML5</span>
                                                <span class="tech-tag">CSS3</span>
                                                <span class="tech-tag">JavaScript</span>
                                                <span class="tech-tag">Tailwind CSS</span>
                                                <span class="tech-tag">Font Awesome</span>
                                            </div>
                                        </div>
                                        
                                        <div class="tech-category">
                                            <h3 class="text-lg font-medium mb-3 text-secondary">核心功能</h3>
                                            <div class="tech-tags">
                                                <span class="tech-tag">WebSocket</span>
                                                <span class="tech-tag">Web Audio API</span>
                                                <span class="tech-tag">LocalStorage</span>
                                                <span class="tech-tag">Service Worker</span>
                                            </div>
                                        </div>
                                        
                                        <div class="tech-category">
                                            <h3 class="text-lg font-medium mb-3 text-accent">架构设计</h3>
                                            <div class="tech-tags">
                                                <span class="tech-tag">组件化</span>
                                                <span class="tech-tag">模块化</span>
                                                <span class="tech-tag">响应式</span>
                                                <span class="tech-tag">PWA</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 开发团队 -->
                        <section class="team-section">
                            <h2 class="text-3xl font-bold text-center mb-12">开发团队</h2>
                            <div class="team-grid">
                                <div class="team-member">
                                    <div class="member-avatar">
                                        <i class="fas fa-user text-4xl text-primary"></i>
                                    </div>
                                    <h3 class="text-xl font-semibold mb-2">开发团队</h3>
                                    <p class="text-text-secondary mb-4">MelodyMeet 开发组</p>
                                    <div class="member-social">
                                        <button id="github-btn" class="social-btn">
                                            <i class="fab fa-github"></i>
                                        </button>
                                        <button id="contact-btn" class="social-btn">
                                            <i class="fas fa-envelope"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <!-- 版本信息 -->
                        <section class="version-section">
                            <div class="version-card">
                                <h2 class="text-2xl font-semibold mb-6">版本信息</h2>
                                <div class="version-info">
                                    <div class="version-item">
                                        <span class="version-label">当前版本:</span>
                                        <span class="version-value">v1.0.0</span>
                                    </div>
                                    <div class="version-item">
                                        <span class="version-label">发布日期:</span>
                                        <span class="version-value">2024年1月</span>
                                    </div>
                                    <div class="version-item">
                                        <span class="version-label">最后更新:</span>
                                        <span class="version-value">2024年1月</span>
                                    </div>
                                    <div class="version-item">
                                        <span class="version-label">许可证:</span>
                                        <span class="version-value">MIT License</span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <!-- 联系我们 -->
                        <section class="contact-section">
                            <div class="contact-card">
                                <h2 class="text-2xl font-semibold mb-6">联系我们</h2>
                                <p class="text-text-secondary mb-6">
                                    如果您有任何问题、建议或反馈，欢迎与我们联系。我们非常重视用户的意见，
                                    您的反馈将帮助我们不断改进产品。
                                </p>
                                <div class="contact-buttons">
                                    <button id="contact-btn-main" class="btn btn-primary">
                                        <i class="fas fa-envelope mr-2"></i>
                                        发送邮件
                                    </button>
                                    <button id="github-btn-main" class="btn btn-outline">
                                        <i class="fab fa-github mr-2"></i>
                                        GitHub
                                    </button>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                <!-- 页脚 -->
                <footer class="about-footer">
                    <div class="container mx-auto px-4 py-8">
                        <div class="footer-content">
                            <div class="footer-brand">
                                <h3 class="text-xl font-bold mb-2">MelodyMeet</h3>
                                <p class="text-text-secondary">让音乐连接你我</p>
                            </div>
                            <div class="footer-links">
                                <a href="#" class="footer-link">隐私政策</a>
                                <a href="#" class="footer-link">服务条款</a>
                                <a href="#" class="footer-link">帮助中心</a>
                                <a href="#" class="footer-link">反馈建议</a>
                            </div>
                        </div>
                        <div class="footer-bottom">
                            <p class="text-text-secondary text-sm">
                                © 2024 MelodyMeet. 保留所有权利。
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        `;
    }

    /**
     * 组件挂载
     */
    async mount() {
        console.log('ℹ️ 关于页面组件挂载');
        
        // 绑定事件监听器
        this.bindEventListeners();
        
        // 添加样式
        this.addStyles();
        
        // 添加动画效果
        this.addAnimations();
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 返回按钮
        const backBtn = document.getElementById('back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', this.handleBackClick);
        }
        
        // GitHub 按钮
        const githubBtn = document.getElementById('github-btn');
        const githubBtnMain = document.getElementById('github-btn-main');
        
        if (githubBtn) {
            githubBtn.addEventListener('click', this.handleGithubClick);
        }
        if (githubBtnMain) {
            githubBtnMain.addEventListener('click', this.handleGithubClick);
        }
        
        // 联系按钮
        const contactBtn = document.getElementById('contact-btn');
        const contactBtnMain = document.getElementById('contact-btn-main');
        
        if (contactBtn) {
            contactBtn.addEventListener('click', this.handleContactClick);
        }
        if (contactBtnMain) {
            contactBtnMain.addEventListener('click', this.handleContactClick);
        }
        
        // 页脚链接
        document.querySelectorAll('.footer-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.App && window.App.showNotification) {
                    window.App.showNotification('页面功能开发中...', 'info');
                }
            });
        });
    }

    /**
     * 处理返回点击
     */
    handleBackClick() {
        console.log('ℹ️ 返回按钮点击');
        
        if (this.router) {
            this.router.navigate('/');
        } else {
            window.history.back();
        }
    }

    /**
     * 处理 GitHub 点击
     */
    handleGithubClick() {
        console.log('ℹ️ GitHub 按钮点击');
        
        if (window.App && window.App.showNotification) {
            window.App.showNotification('GitHub 页面即将打开...', 'info');
        }
        
        // 模拟打开 GitHub
        setTimeout(() => {
            window.open('https://github.com', '_blank');
        }, 1000);
    }

    /**
     * 处理联系点击
     */
    handleContactClick() {
        console.log('ℹ️ 联系按钮点击');
        
        if (window.App && window.App.showNotification) {
            window.App.showNotification('邮件客户端即将打开...', 'info');
        }
        
        // 模拟打开邮件客户端
        setTimeout(() => {
            window.location.href = 'mailto:contact@melodymeet.com';
        }, 1000);
    }

    /**
     * 添加样式
     */
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .about-page {
                background: var(--bg-secondary);
                min-height: 100vh;
            }
            
            .page-header {
                background: linear-gradient(135deg, var(--primary-light), var(--secondary-light));
                color: white;
                padding: 2rem 0;
            }
            
            .about-content {
                padding: 2rem 0;
            }
            
            .intro-card, .tech-card, .version-card, .contact-card {
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 16px;
                padding: 2rem;
                margin-bottom: 2rem;
                transition: all 0.3s ease;
            }
            
            .intro-card:hover, .tech-card:hover, .version-card:hover, .contact-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            }
            
            .intro-icon {
                width: 80px;
                height: 80px;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 2rem;
                color: white;
            }
            
            .feature-list {
                margin-top: 2rem;
            }
            
            .feature-item {
                display: flex;
                align-items: center;
                margin-bottom: 1rem;
                padding: 0.5rem 0;
            }
            
            .tech-categories {
                display: flex;
                flex-direction: column;
                gap: 2rem;
            }
            
            .tech-category h3 {
                margin-bottom: 1rem;
            }
            
            .tech-tags {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
            }
            
            .tech-tag {
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                color: var(--text-primary);
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-size: 0.875rem;
                transition: all 0.2s ease;
            }
            
            .tech-tag:hover {
                background: var(--primary-light);
                border-color: var(--primary);
                color: var(--primary);
            }
            
            .team-section {
                margin: 4rem 0;
            }
            
            .team-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 2rem;
                margin-top: 2rem;
            }
            
            .team-member {
                background: var(--glass-bg);
                backdrop-filter: blur(10px);
                border: 1px solid var(--glass-border);
                border-radius: 16px;
                padding: 2rem;
                text-align: center;
                transition: all 0.3s ease;
            }
            
            .team-member:hover {
                transform: translateY(-4px);
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            }
            
            .member-avatar {
                width: 100px;
                height: 100px;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 1rem;
                color: white;
            }
            
            .member-social {
                display: flex;
                justify-content: center;
                gap: 1rem;
                margin-top: 1rem;
            }
            
            .social-btn {
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                color: var(--text-primary);
                width: 40px;
                height: 40px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
                cursor: pointer;
            }
            
            .social-btn:hover {
                background: var(--primary);
                color: white;
                border-color: var(--primary);
            }
            
            .version-info {
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }
            
            .version-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 0.75rem 0;
                border-bottom: 1px solid var(--glass-border);
            }
            
            .version-item:last-child {
                border-bottom: none;
            }
            
            .version-label {
                font-weight: 500;
                color: var(--text-secondary);
            }
            
            .version-value {
                font-weight: 600;
                color: var(--primary);
            }
            
            .contact-buttons {
                display: flex;
                gap: 1rem;
                justify-content: center;
                margin-top: 2rem;
            }
            
            .about-footer {
                background: var(--bg-primary);
                border-top: 1px solid var(--glass-border);
                margin-top: 4rem;
            }
            
            .footer-content {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 2rem;
            }
            
            .footer-links {
                display: flex;
                gap: 2rem;
            }
            
            .footer-link {
                color: var(--text-secondary);
                text-decoration: none;
                transition: color 0.2s ease;
            }
            
            .footer-link:hover {
                color: var(--primary);
            }
            
            .footer-bottom {
                text-align: center;
                padding-top: 2rem;
                border-top: 1px solid var(--glass-border);
            }
            
            @media (max-width: 768px) {
                .footer-content {
                    flex-direction: column;
                    gap: 2rem;
                    text-align: center;
                }
                
                .footer-links {
                    flex-wrap: wrap;
                    justify-content: center;
                }
                
                .contact-buttons {
                    flex-direction: column;
                }
                
                .team-grid {
                    grid-template-columns: 1fr;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 添加动画效果
     */
    addAnimations() {
        // 添加滚动动画
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        });
        
        // 观察所有卡片元素
        document.querySelectorAll('.intro-card, .tech-card, .team-member, .version-card, .contact-card').forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(card);
        });
    }

    /**
     * 销毁组件
     */
    destroy() {
        console.log('ℹ️ 销毁关于页面组件');
        
        // 移除事件监听器
        const elements = ['back-btn', 'github-btn', 'contact-btn', 'github-btn-main', 'contact-btn-main'];
        
        elements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.removeEventListener('click', this[id.replace(/-/g, '')]);
            }
        });
        
        // 移除样式
        const style = document.querySelector('style[data-about-styles]');
        if (style) {
            style.remove();
        }
    }
}

export default AboutPage;