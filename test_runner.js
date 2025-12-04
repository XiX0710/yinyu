#!/usr/bin/env node

/**
 * MelodyMeet 测试运行器
 * 用于运行各种测试并生成报告
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// 测试配置
const testConfig = {
    timeout: 30000,
    retries: 3,
    parallel: false,
    verbose: true
};

// 颜色输出
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

/**
 * 日志工具
 */
class Logger {
    static info(message) {
        console.log(`${colors.blue}ℹ️  ${message}${colors.reset}`);
    }

    static success(message) {
        console.log(`${colors.green}✅ ${message}${colors.reset}`);
    }

    static warning(message) {
        console.log(`${colors.yellow}⚠️  ${message}${colors.reset}`);
    }

    static error(message) {
        console.log(`${colors.red}❌ ${message}${colors.reset}`);
    }

    static test(message) {
        console.log(`${colors.cyan}🧪 ${message}${colors.reset}`);
    }

    static header(message) {
        console.log(`\n${colors.bright}${colors.magenta}🎵 ${message}${colors.reset}\n`);
    }
}

/**
 * 测试结果
 */
class TestResult {
    constructor(name, passed, message = '', duration = 0) {
        this.name = name;
        this.passed = passed;
        this.message = message;
        this.duration = duration;
        this.timestamp = new Date().toISOString();
    }
}

/**
 * 测试套件
 */
class TestSuite {
    constructor(name) {
        this.name = name;
        this.tests = [];
        this.results = [];
    }

    addTest(name, testFunction) {
        this.tests.push({ name, testFunction });
    }

    async run() {
        Logger.header(`运行测试套件: ${this.name}`);
        
        for (const test of this.tests) {
            const startTime = Date.now();
            
            try {
                Logger.test(`正在运行: ${test.name}`);
                await test.testFunction();
                
                const duration = Date.now() - startTime;
                const result = new TestResult(test.name, true, '', duration);
                this.results.push(result);
                Logger.success(`测试通过: ${test.name} (${duration}ms)`);
                
            } catch (error) {
                const duration = Date.now() - startTime;
                const result = new TestResult(test.name, false, error.message, duration);
                this.results.push(result);
                Logger.error(`测试失败: ${test.name} - ${error.message}`);
            }
        }
        
        return this.generateReport();
    }

    generateReport() {
        const total = this.results.length;
        const passed = this.results.filter(r => r.passed).length;
        const failed = total - passed;
        const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);

        return {
            suiteName: this.name,
            total,
            passed,
            failed,
            totalDuration,
            results: this.results,
            successRate: total > 0 ? (passed / total * 100).toFixed(2) : 0
        };
    }
}

/**
 * 文件系统测试
 */
function createFileSystemTests() {
    const suite = new TestSuite('文件系统测试');

    suite.addTest('检查项目结构', async () => {
        const requiredFiles = [
            'index.html',
            'manifest.json',
            'package.json',
            'src/app.js',
            'src/router/index.js',
            'src/services/pwa.js',
            'src/utils/index.js'
        ];

        for (const file of requiredFiles) {
            const filePath = path.join(__dirname, file);
            if (!fs.existsSync(filePath)) {
                throw new Error(`缺少必需文件: ${file}`);
            }
        }
    });

    suite.addTest('检查文件内容', async () => {
        const appPath = path.join(__dirname, 'src/app.js');
        const content = fs.readFileSync(appPath, 'utf8');
        
        if (!content.includes('class MelodyMeetApp')) {
            throw new Error('app.js 缺少 MelodyMeetApp 类定义');
        }
        
        if (!content.includes('init()')) {
            throw new Error('app.js 缺少 init 方法');
        }
    });

    return suite;
}

/**
 * JavaScript语法测试
 */
function createJavaScriptTests() {
    const suite = new TestSuite('JavaScript语法测试');

    suite.addTest('验证核心模块语法', async () => {
        const files = [
            'src/app.js',
            'src/router/index.js',
            'src/services/pwa.js',
            'src/utils/index.js',
            'src/utils/responsive.js'
        ];

        for (const file of files) {
            const filePath = path.join(__dirname, file);
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath, 'utf8');
                
                // 基础语法检查
                if (content.includes('class ') && !content.includes('constructor')) {
                    Logger.warning(`${file} 包含类定义但可能没有构造函数`);
                }
                
                // 检查导入导出
                if (content.includes('import ') && !content.includes('export')) {
                    Logger.warning(`${file} 有导入语句但没有导出语句`);
                }
            }
        }
    });

    suite.addTest('检查依赖关系', async () => {
        const appPath = path.join(__dirname, 'src/app.js');
        const content = fs.readFileSync(appPath, 'utf8');
        
        const expectedImports = [
            'Router',
            'Navbar',
            'MusicPlayer',
            'Danmaku',
            'AuthService'
        ];

        for (const imp of expectedImports) {
            if (!content.includes(imp)) {
                throw new Error(`app.js 缺少导入: ${imp}`);
            }
        }
    });

    return suite;
}

/**
 * HTML结构测试
 */
function createHTMLTests() {
    const suite = new TestSuite('HTML结构测试');

    suite.addTest('检查index.html结构', async () => {
        const htmlPath = path.join(__dirname, 'index.html');
        const content = fs.readFileSync(htmlPath, 'utf8');
        
        const requiredElements = [
            '<!DOCTYPE html>',
            '<html',
            '<head>',
            '<body>',
            'id="app"',
            'id="navbar"',
            'id="main-content"',
            'id="music-player"',
            'id="danmaku-layer"'
        ];

        for (const element of requiredElements) {
            if (!content.includes(element)) {
                throw new Error(`index.html 缺少元素: ${element}`);
            }
        }
    });

    suite.addTest('检查manifest.json', async () => {
        const manifestPath = path.join(__dirname, 'manifest.json');
        const content = fs.readFileSync(manifestPath, 'utf8');
        const manifest = JSON.parse(content);
        
        const requiredFields = ['name', 'short_name', 'description', 'start_url', 'display'];
        
        for (const field of requiredFields) {
            if (!manifest[field]) {
                throw new Error(`manifest.json 缺少字段: ${field}`);
            }
        }
    });

    return suite;
}

/**
 * 性能测试
 */
function createPerformanceTests() {
    const suite = new TestSuite('性能测试');

    suite.addTest('文件大小检查', async () => {
        const maxFileSize = 1024 * 1024; // 1MB
        const criticalFiles = [
            'src/app.js',
            'src/router/index.js',
            'src/services/pwa.js'
        ];

        for (const file of criticalFiles) {
            const filePath = path.join(__dirname, file);
            if (fs.existsSync(filePath)) {
                const stats = fs.statSync(filePath);
                if (stats.size > maxFileSize) {
                    throw new Error(`${file} 文件过大: ${(stats.size / 1024 / 1024).toFixed(2)}MB`);
                }
            }
        }
    });

    suite.addTest('依赖数量检查', async () => {
        const packagePath = path.join(__dirname, 'package.json');
        const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
        
        const depCount = Object.keys(packageData.dependencies || {}).length;
        const devDepCount = Object.keys(packageData.devDependencies || {}).length;
        
        if (depCount > 20) {
            Logger.warning(`生产依赖数量较多: ${depCount}`);
        }
        
        if (devDepCount > 15) {
            Logger.warning(`开发依赖数量较多: ${devDepCount}`);
        }
    });

    return suite;
}

/**
 * 安全性测试
 */
function createSecurityTests() {
    const suite = new TestSuite('安全性测试');

    suite.addTest('检查XSS防护', async () => {
        const files = [
            'src/app.js',
            'src/utils/index.js',
            'src/components/Navbar.js'
        ];

        for (const file of files) {
            const filePath = path.join(__dirname, file);
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath, 'utf8');
                
                // 检查是否使用innerHTML插入用户输入
                if (content.includes('innerHTML') && !content.includes('sanitize')) {
                    Logger.warning(`${file} 使用innerHTML但没有明显的清理函数`);
                }
                
                // 检查是否对用户输入进行验证
                if (content.includes('userInput') && !content.includes('validate')) {
                    Logger.warning(`${file} 处理用户输入但没有明显的验证`);
                }
            }
        }
    });

    suite.addTest('检查HTTPS配置', async () => {
        const indexPath = path.join(__dirname, 'index.html');
        const content = fs.readFileSync(indexPath, 'utf8');
        
        if (content.includes('http://') && !content.includes('https://')) {
            Logger.warning('index.html 包含HTTP链接，建议在生产环境使用HTTPS');
        }
    });

    return suite;
}

/**
 * 运行所有测试
 */
async function runAllTests() {
    Logger.header('开始运行 MelodyMeet 集成测试');
    
    const startTime = Date.now();
    const testSuites = [
        createFileSystemTests(),
        createJavaScriptTests(),
        createHTMLTests(),
        createPerformanceTests(),
        createSecurityTests()
    ];

    const allResults = [];

    for (const suite of testSuites) {
        try {
            const result = await suite.run();
            allResults.push(result);
        } catch (error) {
            Logger.error(`测试套件运行失败: ${error.message}`);
        }
    }

    const totalTime = Date.now() - startTime;
    generateFinalReport(allResults, totalTime);
}

/**
 * 生成最终报告
 */
function generateFinalReport(results, totalTime) {
    Logger.header('测试报告');

    let totalTests = 0;
    let totalPassed = 0;
    let totalFailed = 0;

    results.forEach(result => {
        totalTests += result.total;
        totalPassed += result.passed;
        totalFailed += result.failed;
        
        console.log(`\n${colors.cyan}${result.suiteName}:${colors.reset}`);
        console.log(`  总测试数: ${result.total}`);
        console.log(`  通过: ${colors.green}${result.passed}${colors.reset}`);
        console.log(`  失败: ${colors.red}${result.failed}${colors.reset}`);
        console.log(`  成功率: ${result.successRate}%`);
        console.log(`  耗时: ${result.totalDuration}ms`);
    });

    console.log(`\n${colors.bright}总体统计:${colors.reset}`);
    console.log(`总测试数: ${totalTests}`);
    console.log(`通过: ${colors.green}${totalPassed}${colors.reset}`);
    console.log(`失败: ${colors.red}${totalFailed}${colors.reset}`);
    console.log(`总体成功率: ${totalTests > 0 ? (totalPassed / totalTests * 100).toFixed(2) : 0}%`);
    console.log(`总耗时: ${totalTime}ms`);

    // 保存报告到文件
    const report = {
        timestamp: new Date().toISOString(),
        summary: {
            totalTests,
            totalPassed,
            totalFailed,
            successRate: totalTests > 0 ? (totalPassed / totalTests * 100).toFixed(2) : 0,
            totalTime
        },
        details: results
    };

    const reportPath = path.join(__dirname, 'test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    Logger.success(`测试报告已保存到: ${reportPath}`);

    // 根据测试结果决定退出码
    process.exit(totalFailed > 0 ? 1 : 0);
}

/**
 * 主函数
 */
async function main() {
    try {
        await runAllTests();
    } catch (error) {
        Logger.error(`测试运行器出错: ${error.message}`);
        process.exit(1);
    }
}

// 运行测试
if (require.main === module) {
    main();
}

module.exports = {
    TestSuite,
    TestResult,
    Logger,
    runAllTests
};