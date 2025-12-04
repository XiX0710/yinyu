/**
 * 简单的HTTP服务器
 * 用于测试MelodyMeet应用
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// 服务器配置
const PORT = process.env.PORT || 8080;
const HOST = 'localhost';

// MIME类型映射
const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject'
};

/**
 * 安全的文件路径解析
 */
function safeResolvePath(requestPath) {
    // 解码URL
    const decodedPath = decodeURIComponent(requestPath);
    
    // 移除查询参数
    const cleanPath = decodedPath.split('?')[0];
    
    // 解析路径
    const parsedPath = path.join(__dirname, cleanPath);
    
    // 确保路径在项目目录内
    const resolvedPath = path.resolve(parsedPath);
    const projectRoot = path.resolve(__dirname);
    
    if (!resolvedPath.startsWith(projectRoot)) {
        return null; // 路径越界
    }
    
    return resolvedPath;
}

/**
 * 读取文件内容
 */
function readFile(filePath) {
    return new Promise((resolve, reject) => {
        fs.readFile(filePath, (err, data) => {
            if (err) {
                reject(err);
            } else {
                resolve(data);
            }
        });
    });
}

/**
 * 处理HTTP请求
 */
async function handleRequest(req, res) {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    
    console.log(`[${new Date().toISOString()}] ${req.method} ${pathname}`);
    
    try {
        // 默认首页
        let filePath;
        if (pathname === '/') {
            filePath = path.join(__dirname, 'index.html');
        } else {
            filePath = safeResolvePath(pathname);
        }
        
        if (!filePath || !fs.existsSync(filePath)) {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <title>404 - 页面未找到</title>
                    <style>
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            height: 100vh;
                            margin: 0;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                        }
                        .error-container {
                            text-align: center;
                            padding: 40px;
                            background: rgba(255, 255, 255, 0.1);
                            border-radius: 20px;
                            backdrop-filter: blur(10px);
                        }
                        h1 { font-size: 4em; margin: 0; }
                        p { font-size: 1.2em; margin: 20px 0; }
                        a {
                            color: white;
                            text-decoration: none;
                            padding: 12px 24px;
                            background: rgba(255, 255, 255, 0.2);
                            border-radius: 25px;
                            transition: all 0.3s ease;
                        }
                        a:hover { background: rgba(255, 255, 255, 0.3); }
                    </style>
                </head>
                <body>
                    <div class="error-container">
                        <h1>404</h1>
                        <p>页面未找到</p>
                        <p>请求的路径: ${pathname}</p>
                        <a href="/">返回首页</a>
                    </div>
                </body>
                </html>
            `);
            return;
        }
        
        // 检查是否为目录
        const stats = fs.statSync(filePath);
        if (stats.isDirectory()) {
            const indexPath = path.join(filePath, 'index.html');
            if (fs.existsSync(indexPath)) {
                filePath = indexPath;
            } else {
                // 显示目录列表
                const files = fs.readdirSync(filePath);
                const fileList = files.map(file => {
                    const fileStats = fs.statSync(path.join(filePath, file));
                    const isDir = fileStats.isDirectory();
                    const size = isDir ? '-' : formatBytes(fileStats.size);
                    const icon = isDir ? '📁' : '📄';
                    return `<tr><td>${icon}</td><td><a href="${path.join(pathname, file)}">${file}${isDir ? '/' : ''}</a></td><td>${size}</td></tr>`;
                }).join('');
                
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8">
                        <title>目录列表 - ${pathname}</title>
                        <style>
                            body {
                                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                                margin: 0;
                                padding: 20px;
                                background: #f5f5f5;
                            }
                            .container {
                                max-width: 800px;
                                margin: 0 auto;
                                background: white;
                                border-radius: 10px;
                                padding: 20px;
                                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                            }
                            h1 { color: #333; }
                            table { width: 100%; border-collapse: collapse; }
                            th, td { padding: 10px; text-align: left; border-bottom: 1px solid #eee; }
                            th { background: #f8f9fa; font-weight: 600; }
                            a { color: #2196F3; text-decoration: none; }
                            a:hover { text-decoration: underline; }
                            .back { margin-bottom: 20px; }
                            .back a { color: #666; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="back"><a href="../">⬅️ 返回上级目录</a></div>
                            <h1>📂 ${pathname}</h1>
                            <table>
                                <thead>
                                    <tr><th>类型</th><th>文件名</th><th>大小</th></tr>
                                </thead>
                                <tbody>
                                    ${fileList}
                                </tbody>
                            </table>
                        </div>
                    </body>
                    </html>
                `);
                return;
            }
        }
        
        // 获取文件扩展名
        const ext = path.extname(filePath).toLowerCase();
        const contentType = mimeTypes[ext] || 'application/octet-stream';
        
        // 读取并发送文件
        const data = await readFile(filePath);
        
        // 设置响应头
        const headers = {
            'Content-Type': contentType,
            'Content-Length': data.length,
            'Cache-Control': 'public, max-age=3600', // 缓存1小时
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'X-XSS-Protection': '1; mode=block'
        };
        
        // 特殊处理JavaScript模块
        if (ext === '.js' && contentType === 'text/javascript') {
            headers['Content-Type'] = 'application/javascript';
        }
        
        res.writeHead(200, headers);
        res.end(data);
        
    } catch (error) {
        console.error(`错误处理请求 ${pathname}:`, error);
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>500 - 服务器错误</title>
                <style>
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        height: 100vh;
                        margin: 0;
                        background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
                        color: white;
                    }
                    .error-container {
                        text-align: center;
                        padding: 40px;
                        background: rgba(255, 255, 255, 0.1);
                        border-radius: 20px;
                        backdrop-filter: blur(10px);
                    }
                    h1 { font-size: 4em; margin: 0; }
                    p { font-size: 1.2em; margin: 20px 0; }
                    a {
                        color: white;
                        text-decoration: none;
                        padding: 12px 24px;
                        background: rgba(255, 255, 255, 0.2);
                        border-radius: 25px;
                        transition: all 0.3s ease;
                    }
                    a:hover { background: rgba(255, 255, 255, 0.3); }
                </style>
            </head>
            <body>
                <div class="error-container">
                    <h1>500</h1>
                    <p>服务器内部错误</p>
                    <p>路径: ${pathname}</p>
                    <a href="/">返回首页</a>
                </div>
            </body>
            </html>
        `);
    }
}

/**
 * 格式化文件大小
 */
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * 创建HTTP服务器
 */
const server = http.createServer(handleRequest);

/**
 * 启动服务器
 */
server.listen(PORT, HOST, () => {
    console.log(`🎵 MelodyMeet 测试服务器已启动`);
    console.log(`📡 服务器地址: http://${HOST}:${PORT}`);
    console.log(`🏠 应用首页: http://${HOST}:${PORT}/`);
    console.log(`🧪 集成测试: http://${HOST}:${PORT}/test_integration.html`);
    console.log(`📊 简单测试: http://${HOST}:${PORT}/test.html`);
    console.log(`📝 导航测试: http://${HOST}:${PORT}/simple_navigation_test.html`);
    console.log('');
    console.log('按 Ctrl+C 停止服务器');
});

/**
 * 优雅关闭
 */
process.on('SIGINT', () => {
    console.log('\n🛑 正在关闭服务器...');
    server.close(() => {
        console.log('✅ 服务器已关闭');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('\n🛑 收到终止信号，正在关闭服务器...');
    server.close(() => {
        console.log('✅ 服务器已关闭');
        process.exit(0);
    });
});

module.exports = server;