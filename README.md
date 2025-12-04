# MelodyMeet - 一起听音乐

一个现代化的音乐分享和同步播放应用，让用户可以一起在线听音乐、分享音乐体验。

## 功能特性

### 🎵 音乐播放
- 实时同步音乐播放
- 支持多种音频格式
- 播放列表管理
- 音量控制和音效调节
- 循环播放和随机播放模式

### 💬 弹幕系统
- 实时弹幕消息
- 自定义弹幕样式
- 弹幕开关控制
- 弹幕统计和管理

### 🏠 房间系统
- 创建和管理音乐房间
- 房间成员管理
- 房间权限控制
- 房间历史记录

### 👤 用户系统
- 用户注册和登录
- 个人资料管理
- 用户等级系统
- 好友系统

### 🎨 界面特性
- 现代化深色/浅色主题
- 响应式设计
- 流畅的动画效果
- 直观的用户界面

### 📱 技术特性
- 渐进式Web应用(PWA)
- 离线缓存支持
- 键盘快捷键
- 通知系统

## 技术栈

### 前端技术
- **HTML5 + CSS3 + JavaScript (ES6+)**
- **Tailwind CSS** - 样式框架
- **Font Awesome** - 图标库
- **Web Components** - 组件化开发
- **Service Worker** - 离线支持

### 架构设计
- **模块化架构** - 清晰的代码组织
- **组件化开发** - 可复用的UI组件
- **路由系统** - 单页应用路由
- **状态管理** - 集中式状态管理
- **事件系统** - 组件间通信

### 音频处理
- **Web Audio API** - 音频处理
- **HTML5 Audio** - 音频播放
- **音频同步** - 多用户同步播放

## 项目结构

```
MelodyMeet/
├── index.html                 # 主HTML文件
├── sw.js                      # Service Worker
├── src/
│   ├── app.js                 # 主应用类
│   ├── components/            # UI组件
│   │   ├── Navbar.js          # 导航栏组件
│   │   ├── MusicPlayer.js     # 音乐播放器组件
│   │   └── Danmaku.js         # 弹幕组件
│   ├── pages/                 # 页面组件
│   │   ├── HomePage.js        # 首页
│   │   ├── RoomPage.js        # 房间页面
│   │   └── AboutPage.js       # 关于页面
│   ├── services/              # 服务类
│   │   ├── router_new.js      # 路由系统
│   │   └── AuthService.js     # 用户认证服务
│   ├── styles/                # 样式文件
│   │   └── global.css         # 全局样式
│   └── utils/                 # 工具函数
└── README.md                  # 项目文档
```

## 快速开始

### 1. 克隆项目
```bash
git clone <repository-url>
cd MelodyMeet
```

### 2. 安装依赖
由于这是一个纯前端项目，不需要安装额外的依赖。所有外部资源都通过CDN加载。

### 3. 启动开发服务器
您可以使用任何静态文件服务器来运行项目：

#### 使用Python
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### 使用Node.js
```bash
# 安装http-server
npm install -g http-server

# 启动服务器
http-server -p 8000
```

#### 使用Live Server (VS Code扩展)
在VS Code中安装"Live Server"扩展，然后右键点击`index.html`文件，选择"Open with Live Server"。

### 4. 访问应用
打开浏览器，访问 `http://localhost:8000`

## 使用说明

### 基本操作

#### 导航
- 使用顶部导航栏浏览不同页面
- 点击Logo返回首页
- 使用用户菜单进行登录/注册

#### 音乐播放
- **空格键**: 播放/暂停
- **Alt + ←**: 上一首
- **Alt + →**: 下一首
- **Alt + ↑**: 增加音量
- **Alt + ↓**: 减少音量
- **Alt + M**: 静音切换

#### 弹幕
- **Alt + D**: 弹幕开关
- 在弹幕输入框中输入消息并发送

#### 其他快捷键
- **Alt + F**: 全屏切换
- **ESC**: 关闭模态框

### 功能使用

#### 创建房间
1. 点击"创建房间"按钮
2. 输入房间名称和描述
3. 设置房间权限（公开/私密）
4. 点击"创建"按钮

#### 加入房间
1. 在房间列表中找到想要加入的房间
2. 点击"加入房间"按钮
3. 等待房间加载完成

#### 发送弹幕
1. 确保弹幕功能已开启
2. 在弹幕输入框中输入消息
3. 按Enter或点击发送按钮

#### 管理播放列表
1. 点击播放器中的播放列表按钮
2. 添加或删除歌曲
3. 拖拽调整播放顺序

## 开发指南

### 组件开发

#### 创建新组件
```javascript
export class MyComponent {
  constructor(options) {
    this.container = options.container;
    this.props = options.props || {};
    this.state = {};
    
    this.init();
  }
  
  init() {
    this.render();
    this.bindEvents();
  }
  
  render() {
    this.container.innerHTML = `
      <div class="my-component">
        <!-- 组件内容 -->
      </div>
    `;
  }
  
  bindEvents() {
    // 绑定事件
  }
  
  setProps(newProps) {
    this.props = { ...this.props, ...newProps };
    this.render();
  }
  
  destroy() {
    // 清理资源
  }
}
```

#### 使用组件
```javascript
import { MyComponent } from './components/MyComponent.js';

const component = new MyComponent({
  container: document.getElementById('container'),
  props: {
    title: 'My Component'
  }
});
```

### 状态管理

#### 获取状态
```javascript
const state = app.getState();
console.log(state.currentUser);
```

#### 更新状态
```javascript
app.setState({
  currentUser: newUser,
  isAuthenticated: true
});
```

### 路由使用

#### 导航到新页面
```javascript
app.router.navigate('/room/123');
```

#### 获取当前路由
```javascript
const currentRoute = app.router.currentRoute;
console.log(currentRoute.path);
```

## 部署

### 静态部署
1. 将所有文件上传到Web服务器
2. 确保服务器支持HTTPS（PWA功能需要）
3. 配置正确的MIME类型

### CDN部署
1. 将静态资源上传到CDN
2. 更新HTML中的资源引用路径
3. 配置跨域访问（如果需要）

## 浏览器兼容性

### 支持浏览器
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### 必需功能
- ES6+ 支持
- Fetch API
- Promise
- localStorage
- Service Worker (可选)

## 贡献指南

### 开发流程
1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

### 代码规范
- 使用ES6+语法
- 遵循模块化开发
- 添加适当的注释
- 保持代码整洁

## 许可证

此项目采用 MIT 许可证 - 详情请查看 [LICENSE](LICENSE) 文件。

## 联系方式

- 项目维护者: [Your Name]
- 邮箱: [your.email@example.com]
- 项目主页: [https://github.com/yourusername/MelodyMeet](https://github.com/yourusername/MelodyMeet)

## 致谢

- 感谢所有贡献者的支持
- 感谢开源社区的贡献
- 特别感谢 [Tailwind CSS](https://tailwindcss.com/) 和 [Font Awesome](https://fontawesome.com/) 提供优秀的工具

---

**享受音乐，分享快乐！** 🎵