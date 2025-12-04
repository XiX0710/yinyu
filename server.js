// 简单的静态文件服务器 - 用于本地开发
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const PUBLIC_DIR = __dirname;

// MIME类型映射
const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// 创建HTTP服务器
const server = http.createServer((req, res) => {
  let filePath = path.join(PUBLIC_DIR, req.url === '/' ? '/index.html' : req.url);
  
  // 安全检查 - 确保不会访问到上级目录
  const resolvedPath = path.resolve(filePath);
  const publicPath = path.resolve(PUBLIC_DIR);
  
  if (!resolvedPath.startsWith(publicPath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }
  
  // 检查文件是否存在
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // 尝试添加 .html 扩展名
      if (!path.extname(filePath)) {
        filePath += '.html';
        fs.stat(filePath, (err2, stats2) => {
          if (err2 || !stats2.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
          } else {
            serveFile(filePath, res);
          }
        });
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      }
      return;
    }
    
    serveFile(filePath, res);
  });
});

// 服务文件函数
function serveFile(filePath, res) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('500 Internal Server Error');
      return;
    }
    
    // 添加CORS头，支持ES6模块
    const headers = {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    };
    
    res.writeHead(200, headers);
    res.end(data);
  });
}

// 启动服务器
server.listen(PORT, () => {
  console.log(`🚀 MelodyMeet 应用服务器已启动！`);
  console.log(`📱 请访问: http://localhost:${PORT}`);
  console.log(`🎯 应用路径: ${PUBLIC_DIR}`);
  console.log('');
  console.log('💡 提示:');
  console.log('   - 在浏览器中打开上述地址');
  console.log('   - 使用现代浏览器(Chrome, Firefox, Safari, Edge)');
  console.log('   - 支持ES6模块的浏览器');
  console.log('');
  console.log('🎵 享受音乐分享的乐趣吧！');
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n👋 正在关闭服务器...');
  server.close(() => {
    console.log('✅ 服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n👋 正在关闭服务器...');
  server.close(() => {
    console.log('✅ 服务器已关闭');
    process.exit(0);
  });
});