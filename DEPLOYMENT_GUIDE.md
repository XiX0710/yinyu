# MelodyMeet 部署指南

## 🚀 快速开始

### 1. 本地开发环境

```bash
# 克隆项目（如果适用）
# git clone <your-repo-url>
# cd MelodyMeet

# 安装依赖
npm install

# 启动开发服务器
npm run dev
# 或
npm start
```

### 2. 本地测试

打开浏览器访问：
- 主应用: http://localhost:8080
- 集成测试: http://localhost:8080/test_integration.html
- 导航测试: http://localhost:8080/simple_navigation_test.html

## 📦 生产环境部署

### 选项1: 静态文件托管

#### GitHub Pages
1. 将项目推送到GitHub仓库
2. 在仓库设置中启用GitHub Pages
3. 选择主分支作为源
4. 访问 `https://your-username.github.io/MelodyMeet`

#### Netlify
1. 访问 [netlify.com](https://netlify.com)
2. 拖拽项目文件夹到部署区域
3. 自动部署完成

#### Vercel
1. 访问 [vercel.com](https://vercel.com)
2. 导入GitHub仓库
3. 自动部署

### 选项2: 服务器部署

#### 使用Node.js服务器
```bash
# 安装Node.js（版本14+）
# 下载项目文件

# 安装依赖
npm install

# 启动生产服务器
npm run serve

# 使用PM2守护进程（推荐）
npm install -g pm2
pm2 start simple_server.js --name melodymeet
```

#### 使用Nginx
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /path/to/MelodyMeet;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Service Worker
    location /sw.js {
        add_header Cache-Control "no-cache";
    }
}
```

## 🔧 环境配置

### 环境变量
```bash
# 服务器端口
PORT=8080

# 是否启用HTTPS
HTTPS=false

# 日志级别
LOG_LEVEL=info

# 缓存时间（秒）
CACHE_MAX_AGE=3600
```

### 配置文件
创建 `config.json` 文件：
```json
{
  "server": {
    "port": 8080,
    "host": "localhost",
    "https": false
  },
  "pwa": {
    "enabled": true,
    "cacheStrategy": "network-first"
  },
  "features": {
    "danmaku": true,
    "rooms": true,
    "notifications": true,
    "offline": true
  },
  "limits": {
    "maxRoomSize": 100,
    "maxMessageLength": 500,
    "rateLimit": 10
  }
}
```

## 🧪 测试部署

### 部署前检查清单
- [ ] 所有文件已上传
- [ ] 依赖项已安装
- [ ] 环境变量已配置
- [ ] HTTPS证书已配置（如需要）
- [ ] PWA功能测试通过
- [ ] 跨域问题已解决
- [ ] 性能优化已完成

### 功能测试
1. **基础功能**
   - 页面加载正常
   - 导航功能工作
   - 音乐播放正常
   - 弹幕显示正常

2. **PWA功能**
   - 可以安装到主屏幕
   - 离线模式工作
   - 推送通知正常

3. **响应式设计**
   - 移动端适配良好
   - 平板设备正常
   - 桌面端体验良好

4. **性能测试**
   - 首屏加载时间 < 3秒
   - 交互响应时间 < 100ms
   - 内存使用合理

## 🔍 故障排除

### 常见问题

#### 1. 页面空白
- 检查浏览器控制台错误
- 确认所有文件路径正确
- 验证JavaScript语法

#### 2. PWA无法安装
- 确认HTTPS已启用
- 检查manifest.json格式
- 验证Service Worker注册

#### 3. 音乐无法播放
- 检查音频文件路径
- 确认浏览器自动播放策略
- 验证音频格式支持

#### 4. 弹幕不显示
- 检查网络连接
- 确认WebSocket连接
- 验证弹幕层CSS样式

### 调试工具
- Chrome DevTools
- Lighthouse性能测试
- PWA调试工具
- 网络请求监控

## 📈 性能优化

### 代码优化
- 压缩JavaScript和CSS
- 图片优化和懒加载
- 代码分割和懒加载
- 缓存策略优化

### 服务器优化
- 启用Gzip压缩
- 设置合理的缓存头
- 使用CDN加速
- 优化SSL配置

## 🔒 安全建议

### 基本安全
- 使用HTTPS
- 设置安全头
- 输入验证和清理
- XSS防护

### 高级安全
- CSP策略
- CSRF防护
- 安全审计
- 依赖项更新

## 📊 监控和分析

### 性能监控
- 页面加载时间
- 用户交互性能
- 错误率监控
- 资源使用情况

### 用户分析
- 页面访问统计
- 功能使用分析
- 用户行为跟踪
- 性能指标收集

## 🔄 持续集成/部署

### GitHub Actions
```yaml
name: Deploy to Production
on:
  push:
    branches: [ main ]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
    - name: Install dependencies
      run: npm install
    - name: Run tests
      run: npm test
    - name: Deploy
      run: npm run deploy
```

### 自动化测试
- 单元测试
- 集成测试
- 端到端测试
- 性能测试

## 📞 技术支持

### 获取帮助
- 查看项目文档
- 检查GitHub Issues
- 查看错误日志
- 联系开发团队

### 报告问题
- 提供详细的错误信息
- 包含浏览器和系统信息
- 描述重现步骤
- 提供相关代码片段

---

## 🎯 部署成功验证

部署完成后，请验证以下功能：

1. ✅ 应用可以正常访问
2. ✅ 所有页面加载正常
3. ✅ 音乐播放功能工作
4. ✅ 弹幕系统正常
5. ✅ 用户系统功能完整
6. ✅ PWA功能可用
7. ✅ 离线模式工作
8. ✅ 响应式设计正常
9. ✅ 性能指标良好
10. ✅ 安全性检查通过

祝部署顺利！🎉