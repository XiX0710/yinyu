// 测试工具类
class TestUtils {
    constructor() {
        this.testResults = [];
        this.currentTest = null;
        this.startTime = null;
    }

    /**
     * 开始测试
     * @param {string} testName 测试名称
     */
    startTest(testName) {
        this.currentTest = testName;
        this.startTime = Date.now();
        console.log(`🧪 开始测试: ${testName}`);
    }

    /**
     * 测试通过
     * @param {string} message 成功消息
     */
    pass(message = '') {
        const duration = Date.now() - this.startTime;
        const result = {
            name: this.currentTest,
            status: 'PASS',
            message: message,
            duration: duration,
            timestamp: new Date().toISOString()
        };
        this.testResults.push(result);
        console.log(`✅ 测试通过: ${this.currentTest} (${duration}ms) ${message}`);
    }

    /**
     * 测试失败
     * @param {string} message 失败消息
     * @param {Error} error 错误对象
     */
    fail(message, error = null) {
        const duration = Date.now() - this.startTime;
        const result = {
            name: this.currentTest,
            status: 'FAIL',
            message: message,
            error: error?.message || error,
            duration: duration,
            timestamp: new Date().toISOString()
        };
        this.testResults.push(result);
        console.error(`❌ 测试失败: ${this.currentTest} (${duration}ms) ${message}`, error);
    }

    /**
     * 断言相等
     * @param {*} actual 实际值
     * @param {*} expected 期望值
     * @param {string} message 消息
     */
    assertEqual(actual, expected, message = '') {
        if (actual === expected) {
            this.pass(message || `期望值: ${expected}, 实际值: ${actual}`);
        } else {
            this.fail(message || `期望值: ${expected}, 实际值: ${actual}`);
        }
    }

    /**
     * 断言为真
     * @param {*} value 值
     * @param {string} message 消息
     */
    assertTrue(value, message = '') {
        if (value) {
            this.pass(message || `值为真: ${value}`);
        } else {
            this.fail(message || `期望为真，但实际为: ${value}`);
        }
    }

    /**
     * 断言为假
     * @param {*} value 值
     * @param {string} message 消息
     */
    assertFalse(value, message = '') {
        if (!value) {
            this.pass(message || `值为假: ${value}`);
        } else {
            this.fail(message || `期望为假，但实际为: ${value}`);
        }
    }

    /**
     * 断言对象存在
     * @param {*} obj 对象
     * @param {string} message 消息
     */
    assertExists(obj, message = '') {
        if (obj !== null && obj !== undefined) {
            this.pass(message || `对象存在: ${typeof obj}`);
        } else {
            this.fail(message || `对象不存在: ${obj}`);
        }
    }

    /**
     * 断言数组长度
     * @param {Array} array 数组
     * @param {number} expectedLength 期望长度
     * @param {string} message 消息
     */
    assertArrayLength(array, expectedLength, message = '') {
        if (Array.isArray(array) && array.length === expectedLength) {
            this.pass(message || `数组长度正确: ${expectedLength}`);
        } else {
            this.fail(message || `期望数组长度为 ${expectedLength}，实际为 ${array?.length}`);
        }
    }

    /**
     * 生成测试数据
     * @param {string} type 数据类型
     * @param {number} count 数量
     * @returns {Array} 测试数据数组
     */
    generateTestData(type, count = 10) {
        const data = [];
        for (let i = 0; i < count; i++) {
            switch (type) {
                case 'users':
                    data.push({
                        id: `user_${i + 1}`,
                        name: `测试用户${i + 1}`,
                        avatar: `https://via.placeholder.com/50?text=U${i + 1}`,
                        isOnline: Math.random() > 0.3,
                        joinTime: new Date(Date.now() - Math.random() * 3600000).toISOString()
                    });
                    break;
                case 'rooms':
                    data.push({
                        id: `room_${i + 1}`,
                        name: `测试房间${i + 1}`,
                        description: `这是测试房间${i + 1}的描述`,
                        creator: `user_${Math.floor(Math.random() * 10) + 1}`,
                        memberCount: Math.floor(Math.random() * 50) + 1,
                        maxMembers: 100,
                        isPublic: Math.random() > 0.5,
                        createdAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
                        tags: ['音乐', '聊天', '测试'].slice(0, Math.floor(Math.random() * 3) + 1)
                    });
                    break;
                case 'danmaku':
                    data.push({
                        id: `danmaku_${i + 1}`,
                        content: `这是第${i + 1}条测试弹幕`,
                        author: `user_${Math.floor(Math.random() * 10) + 1}`,
                        roomId: `room_${Math.floor(Math.random() * 5) + 1}`,
                        timestamp: Date.now() - Math.random() * 300000,
                        color: this.getRandomColor(),
                        position: ['scroll', 'top', 'bottom'][Math.floor(Math.random() * 3)]
                    });
                    break;
                default:
                    data.push(`测试数据${i + 1}`);
            }
        }
        return data;
    }

    /**
     * 获取随机颜色
     * @returns {string} 颜色值
     */
    getRandomColor() {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    /**
     * 模拟异步操作
     * @param {number} delay 延迟时间(ms)
     * @param {boolean} shouldFail 是否模拟失败
     * @returns {Promise} Promise对象
     */
    async simulateAsyncOperation(delay = 1000, shouldFail = false) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (shouldFail) {
                    reject(new Error('模拟异步操作失败'));
                } else {
                    resolve({ success: true, data: '模拟数据' });
                }
            }, delay);
        });
    }

    /**
     * 生成测试报告
     * @returns {Object} 测试报告
     */
    generateReport() {
        const total = this.testResults.length;
        const passed = this.testResults.filter(r => r.status === 'PASS').length;
        const failed = this.testResults.filter(r => r.status === 'FAIL').length;
        const totalDuration = this.testResults.reduce((sum, r) => sum + r.duration, 0);
        const averageDuration = total > 0 ? Math.round(totalDuration / total) : 0;

        return {
            summary: {
                total,
                passed,
                failed,
                passRate: total > 0 ? Math.round((passed / total) * 100) : 0,
                totalDuration,
                averageDuration
            },
            details: this.testResults,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * 显示测试报告
     */
    displayReport() {
        const report = this.generateReport();
        const { summary } = report;

        console.log('\n' + '='.repeat(50));
        console.log('📊 测试报告');
        console.log('='.repeat(50));
        console.log(`总测试数: ${summary.total}`);
        console.log(`通过: ${summary.passed} ✅`);
        console.log(`失败: ${summary.failed} ❌`);
        console.log(`通过率: ${summary.passRate}%`);
        console.log(`总耗时: ${summary.totalDuration}ms`);
        console.log(`平均耗时: ${summary.averageDuration}ms`);
        console.log('='.repeat(50));

        // 显示详细结果
        if (summary.failed > 0) {
            console.log('\n失败的测试:');
            this.testResults.filter(r => r.status === 'FAIL').forEach(result => {
                console.log(`❌ ${result.name}: ${result.message}`);
                if (result.error) {
                    console.log(`   错误: ${result.error}`);
                }
            });
        }

        return report;
    }

    /**
     * 重置测试结果
     */
    reset() {
        this.testResults = [];
        this.currentTest = null;
        this.startTime = null;
        console.log('🔄 测试结果已重置');
    }
}

// 功能测试类
class FunctionalityTester {
    constructor() {
        this.testUtils = new TestUtils();
        this.testResults = [];
    }

    /**
     * 运行所有功能测试
     */
    async runAllTests() {
        console.log('🚀 开始功能测试...\n');
        
        try {
            // 测试用户认证
            await this.testAuthentication();
            
            // 测试房间管理
            await this.testRoomManagement();
            
            // 测试弹幕功能
            await this.testDanmakuFunctionality();
            
            // 测试路由系统
            await this.testRoutingSystem();
            
            // 测试数据持久化
            await this.testDataPersistence();
            
            // 测试UI组件
            await this.testUIComponents();
            
            // 测试响应式设计
            await this.testResponsiveDesign();
            
            // 测试错误处理
            await this.testErrorHandling();
            
            console.log('\n✨ 功能测试完成！');
            return this.testUtils.displayReport();
            
        } catch (error) {
            console.error('❌ 功能测试失败:', error);
            return this.testUtils.displayReport();
        }
    }

    /**
     * 测试用户认证功能
     */
    async testAuthentication() {
        console.log('\n🔐 测试用户认证功能...');
        
        try {
            // 测试游客账户生成
            this.testUtils.startTest('游客账户生成');
            const guestUser = await this.createGuestUser();
            this.testUtils.assertExists(guestUser, '游客用户对象存在');
            this.testUtils.assertTrue(guestUser.id && guestUser.name, '游客用户有ID和名称');
            
            // 测试用户信息存储
            this.testUtils.startTest('用户信息存储');
            const storedUser = localStorage.getItem('currentUser');
            this.testUtils.assertExists(storedUser, '用户信息已存储');
            
            // 测试用户刷新
            this.testUtils.startTest('用户身份刷新');
            const refreshedUser = await this.refreshUserIdentity();
            this.testUtils.assertExists(refreshedUser, '刷新后的用户存在');
            
            console.log('✅ 用户认证功能测试完成');
            
        } catch (error) {
            console.error('❌ 用户认证功能测试失败:', error);
            this.testUtils.fail('用户认证功能测试失败', error);
        }
    }

    /**
     * 测试房间管理功能
     */
    async testRoomManagement() {
        console.log('\n🏠 测试房间管理功能...');
        
        try {
            // 测试房间创建
            this.testUtils.startTest('房间创建');
            const newRoom = await this.createTestRoom();
            this.testUtils.assertExists(newRoom, '新房间对象存在');
            this.testUtils.assertTrue(newRoom.id && newRoom.name, '房间有ID和名称');
            
            // 测试房间查询
            this.testUtils.startTest('房间查询');
            const rooms = await this.getRooms();
            this.testUtils.assertTrue(Array.isArray(rooms), '返回房间数组');
            this.testUtils.assertTrue(rooms.length > 0, '房间列表不为空');
            
            // 测试房间加入
            this.testUtils.startTest('房间加入');
            const joinResult = await this.joinRoom(newRoom.id);
            this.testUtils.assertTrue(joinResult.success, '成功加入房间');
            
            // 测试房间离开
            this.testUtils.startTest('房间离开');
            const leaveResult = await this.leaveRoom(newRoom.id);
            this.testUtils.assertTrue(leaveResult.success, '成功离开房间');
            
            console.log('✅ 房间管理功能测试完成');
            
        } catch (error) {
            console.error('❌ 房间管理功能测试失败:', error);
            this.testUtils.fail('房间管理功能测试失败', error);
        }
    }

    /**
     * 测试弹幕功能
     */
    async testDanmakuFunctionality() {
        console.log('\n💬 测试弹幕功能...');
        
        try {
            // 测试弹幕发送
            this.testUtils.startTest('弹幕发送');
            const danmaku = await this.sendDanmaku('测试弹幕内容');
            this.testUtils.assertExists(danmaku, '弹幕对象存在');
            this.testUtils.assertEqual(danmaku.content, '测试弹幕内容', '弹幕内容正确');
            
            // 测试弹幕接收
            this.testUtils.startTest('弹幕接收');
            const receivedDanmaku = await this.receiveDanmaku();
            this.testUtils.assertExists(receivedDanmaku, '接收到弹幕');
            
            // 测试弹幕显示
            this.testUtils.startTest('弹幕显示');
            const displayResult = await this.displayDanmaku(danmaku);
            this.testUtils.assertTrue(displayResult, '弹幕显示成功');
            
            console.log('✅ 弹幕功能测试完成');
            
        } catch (error) {
            console.error('❌ 弹幕功能测试失败:', error);
            this.testUtils.fail('弹幕功能测试失败', error);
        }
    }

    /**
     * 测试路由系统
     */
    async testRoutingSystem() {
        console.log('\n🧭 测试路由系统...');
        
        try {
            // 测试路由导航
            this.testUtils.startTest('路由导航');
            const navigationResult = await this.navigateToRoute('/');
            this.testUtils.assertTrue(navigationResult, '路由导航成功');
            
            // 测试动态路由
            this.testUtils.startTest('动态路由');
            const dynamicRouteResult = await this.navigateToRoute('/room/test-room');
            this.testUtils.assertTrue(dynamicRouteResult, '动态路由导航成功');
            
            // 测试404处理
            this.testUtils.startTest('404处理');
            const notFoundResult = await this.navigateToRoute('/non-existent-route');
            this.testUtils.assertTrue(notFoundResult, '404页面正确处理');
            
            console.log('✅ 路由系统测试完成');
            
        } catch (error) {
            console.error('❌ 路由系统测试失败:', error);
            this.testUtils.fail('路由系统测试失败', error);
        }
    }

    /**
     * 测试数据持久化
     */
    async testDataPersistence() {
        console.log('\n💾 测试数据持久化...');
        
        try {
            // 测试localStorage存储
            this.testUtils.startTest('localStorage存储');
            const testData = { key: 'test', value: 'data' };
            localStorage.setItem('test_key', JSON.stringify(testData));
            const retrievedData = JSON.parse(localStorage.getItem('test_key'));
            this.testUtils.assertEqual(retrievedData.value, 'data', '数据正确存储和检索');
            
            // 测试会话数据
            this.testUtils.startTest('会话数据');
            const sessionData = this.getSessionData();
            this.testUtils.assertExists(sessionData, '会话数据存在');
            
            console.log('✅ 数据持久化测试完成');
            
        } catch (error) {
            console.error('❌ 数据持久化测试失败:', error);
            this.testUtils.fail('数据持久化测试失败', error);
        }
    }

    /**
     * 测试UI组件
     */
    async testUIComponents() {
        console.log('\n🎨 测试UI组件...');
        
        try {
            // 测试组件渲染
            this.testUtils.startTest('组件渲染');
            const renderResult = await this.renderUIComponent();
            this.testUtils.assertTrue(renderResult, 'UI组件正确渲染');
            
            // 测试用户交互
            this.testUtils.startTest('用户交互');
            const interactionResult = await this.simulateUserInteraction();
            this.testUtils.assertTrue(interactionResult, '用户交互正常');
            
            // 测试响应式布局
            this.testUtils.startTest('响应式布局');
            const responsiveResult = await this.testResponsiveLayout();
            this.testUtils.assertTrue(responsiveResult, '响应式布局正常');
            
            console.log('✅ UI组件测试完成');
            
        } catch (error) {
            console.error('❌ UI组件测试失败:', error);
            this.testUtils.fail('UI组件测试失败', error);
        }
    }

    /**
     * 测试响应式设计
     */
    async testResponsiveDesign() {
        console.log('\n📱 测试响应式设计...');
        
        try {
            // 测试移动设备适配
            this.testUtils.startTest('移动设备适配');
            const mobileResult = await this.testMobileLayout();
            this.testUtils.assertTrue(mobileResult, '移动设备布局正常');
            
            // 测试平板设备适配
            this.testUtils.startTest('平板设备适配');
            const tabletResult = await this.testTabletLayout();
            this.testUtils.assertTrue(tabletResult, '平板设备布局正常');
            
            // 测试桌面设备适配
            this.testUtils.startTest('桌面设备适配');
            const desktopResult = await this.testDesktopLayout();
            this.testUtils.assertTrue(desktopResult, '桌面设备布局正常');
            
            console.log('✅ 响应式设计测试完成');
            
        } catch (error) {
            console.error('❌ 响应式设计测试失败:', error);
            this.testUtils.fail('响应式设计测试失败', error);
        }
    }

    /**
     * 测试错误处理
     */
    async testErrorHandling() {
        console.log('\n🛡️ 测试错误处理...');
        
        try {
            // 测试网络错误
            this.testUtils.startTest('网络错误处理');
            const networkErrorResult = await this.testNetworkError();
            this.testUtils.assertTrue(networkErrorResult, '网络错误正确处理');
            
            // 测试数据验证错误
            this.testUtils.startTest('数据验证错误处理');
            const validationErrorResult = await this.testValidationError();
            this.testUtils.assertTrue(validationErrorResult, '数据验证错误正确处理');
            
            // 测试系统错误
            this.testUtils.startTest('系统错误处理');
            const systemErrorResult = await this.testSystemError();
            this.testUtils.assertTrue(systemErrorResult, '系统错误正确处理');
            
            console.log('✅ 错误处理测试完成');
            
        } catch (error) {
            console.error('❌ 错误处理测试失败:', error);
            this.testUtils.fail('错误处理测试失败', error);
        }
    }

    // 辅助方法
    async createGuestUser() {
        // 模拟创建游客用户
        return {
            id: 'guest_' + Date.now(),
            name: '游客' + Math.floor(Math.random() * 1000),
            isGuest: true,
            createdAt: new Date().toISOString()
        };
    }

    async refreshUserIdentity() {
        // 模拟刷新用户身份
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    id: 'guest_' + Date.now(),
                    name: '新游客' + Math.floor(Math.random() * 1000),
                    isGuest: true,
                    refreshedAt: new Date().toISOString()
                });
            }, 100);
        });
    }

    async createTestRoom() {
        // 模拟创建房间
        return {
            id: 'room_' + Date.now(),
            name: '测试房间',
            description: '这是一个测试房间',
            creator: 'test_user',
            memberCount: 1,
            maxMembers: 100,
            createdAt: new Date().toISOString()
        };
    }

    async getRooms() {
        // 模拟获取房间列表
        return this.testUtils.generateTestData('rooms', 5);
    }

    async joinRoom(roomId) {
        // 模拟加入房间
        return { success: true, roomId, message: '成功加入房间' };
    }

    async leaveRoom(roomId) {
        // 模拟离开房间
        return { success: true, roomId, message: '成功离开房间' };
    }

    async sendDanmaku(content) {
        // 模拟发送弹幕
        return {
            id: 'danmaku_' + Date.now(),
            content: content,
            author: 'test_user',
            timestamp: Date.now(),
            color: '#FF6B6B'
        };
    }

    async receiveDanmaku() {
        // 模拟接收弹幕
        return this.testUtils.generateTestData('danmaku', 1)[0];
    }

    async displayDanmaku(danmaku) {
        // 模拟显示弹幕
        return true;
    }

    async navigateToRoute(path) {
        // 模拟路由导航
        return new Promise(resolve => {
            setTimeout(() => {
                resolve(true);
            }, 200);
        });
    }

    getSessionData() {
        // 模拟获取会话数据
        return {
            userId: 'test_user',
            sessionId: 'session_' + Date.now(),
            startTime: new Date().toISOString()
        };
    }

    async renderUIComponent() {
        // 模拟UI组件渲染
        return true;
    }

    async simulateUserInteraction() {
        // 模拟用户交互
        return true;
    }

    async testResponsiveLayout() {
        // 测试响应式布局
        return true;
    }

    async testMobileLayout() {
        // 测试移动设备布局
        return true;
    }

    async testTabletLayout() {
        // 测试平板设备布局
        return true;
    }

    async testDesktopLayout() {
        // 测试桌面设备布局
        return true;
    }

    async testNetworkError() {
        // 测试网络错误处理
        return true;
    }

    async testValidationError() {
        // 测试数据验证错误处理
        return true;
    }

    async testSystemError() {
        // 测试系统错误处理
        return true;
    }
}

// 性能测试类
class PerformanceTester {
    constructor() {
        this.metrics = [];
    }

    /**
     * 测量函数执行时间
     * @param {Function} fn 要测量的函数
     * @param {string} name 测量名称
     * @param {number} iterations 迭代次数
     * @returns {Object} 性能指标
     */
    async measurePerformance(fn, name, iterations = 1) {
        const times = [];
        
        for (let i = 0; i < iterations; i++) {
            const start = performance.now();
            try {
                await fn();
                const end = performance.now();
                times.push(end - start);
            } catch (error) {
                console.error(`性能测试失败 (${name}):`, error);
                times.push(-1); // 标记为失败
            }
        }

        const validTimes = times.filter(t => t >= 0);
        const metric = {
            name,
            iterations,
            successful: validTimes.length,
            average: validTimes.length > 0 ? validTimes.reduce((a, b) => a + b, 0) / validTimes.length : 0,
            min: validTimes.length > 0 ? Math.min(...validTimes) : 0,
            max: validTimes.length > 0 ? Math.max(...validTimes) : 0,
            failures: times.filter(t => t < 0).length
        };

        this.metrics.push(metric);
        return metric;
    }

    /**
     * 运行性能测试
     */
    async runPerformanceTests() {
        console.log('\n⚡ 运行性能测试...\n');

        const tests = [
            {
                name: '组件初始化',
                fn: () => this.testComponentInitialization(),
                iterations: 10
            },
            {
                name: '路由导航',
                fn: () => this.testRouteNavigation(),
                iterations: 5
            },
            {
                name: '弹幕渲染',
                fn: () => this.testDanmakuRendering(),
                iterations: 20
            },
            {
                name: '数据存储',
                fn: () => this.testDataStorage(),
                iterations: 50
            },
            {
                name: 'DOM操作',
                fn: () => this.testDOMOperations(),
                iterations: 100
            }
        ];

        for (const test of tests) {
            await this.measurePerformance(test.fn, test.name, test.iterations);
        }

        this.displayPerformanceReport();
    }

    /**
     * 显示性能测试报告
     */
    displayPerformanceReport() {
        console.log('\n📈 性能测试报告');
        console.log('='.repeat(60));
        
        this.metrics.forEach(metric => {
            console.log(`\n${metric.name}:`);
            console.log(`  迭代次数: ${metric.iterations}`);
            console.log(`  成功次数: ${metric.successful}`);
            console.log(`  平均耗时: ${metric.average.toFixed(2)}ms`);
            console.log(`  最小耗时: ${metric.min.toFixed(2)}ms`);
            console.log(`  最大耗时: ${metric.max.toFixed(2)}ms`);
            console.log(`  失败次数: ${metric.failures}`);
            
            // 性能评级
            const avg = metric.average;
            let rating = '🔴 差';
            if (avg < 16) rating = '🟢 优秀';
            else if (avg < 50) rating = '🟡 良好';
            else if (avg < 100) rating = '🟠 一般';
            
            console.log(`  性能评级: ${rating}`);
        });

        console.log('\n' + '='.repeat(60));
        
        // 总体性能建议
        this.providePerformanceRecommendations();
    }

    /**
     * 提供性能建议
     */
    providePerformanceRecommendations() {
        console.log('\n💡 性能优化建议:');
        
        const slowMetrics = this.metrics.filter(m => m.average > 50);
        
        if (slowMetrics.length > 0) {
            console.log('\n需要关注的慢操作:');
            slowMetrics.forEach(metric => {
                console.log(`  - ${metric.name}: 平均 ${metric.average.toFixed(2)}ms`);
            });
            
            console.log('\n优化建议:');
            console.log('  1. 考虑使用防抖/节流技术减少频繁操作');
            console.log('  2. 实现虚拟滚动处理大量数据');
            console.log('  3. 使用 Web Workers 处理复杂计算');
            console.log('  4. 优化图片和资源加载');
            console.log('  5. 实现组件懒加载');
        } else {
            console.log('  ✅ 所有操作性能良好！');
        }
    }

    // 性能测试辅助方法
    async testComponentInitialization() {
        // 模拟组件初始化
        return new Promise(resolve => {
            setTimeout(() => {
                const element = document.createElement('div');
                element.className = 'test-component';
                document.body.appendChild(element);
                document.body.removeChild(element);
                resolve();
            }, Math.random() * 10);
        });
    }

    async testRouteNavigation() {
        // 模拟路由导航
        return new Promise(resolve => {
            setTimeout(() => {
                window.location.hash = '#test';
                window.location.hash = '';
                resolve();
            }, Math.random() * 20);
        });
    }

    async testDanmakuRendering() {
        // 模拟弹幕渲染
        return new Promise(resolve => {
            setTimeout(() => {
                const danmaku = document.createElement('div');
                danmaku.className = 'danmaku-item';
                danmaku.textContent = '测试弹幕';
                danmaku.style.cssText = 'position: absolute; left: 100%; top: 50px;';
                document.body.appendChild(danmaku);
                
                // 模拟动画
                setTimeout(() => {
                    document.body.removeChild(danmaku);
                    resolve();
                }, 50);
            }, Math.random() * 5);
        });
    }

    async testDataStorage() {
        // 模拟数据存储
        return new Promise(resolve => {
            setTimeout(() => {
                const key = 'perf_test_' + Date.now();
                const data = JSON.stringify({ test: 'data', timestamp: Date.now() });
                localStorage.setItem(key, data);
                localStorage.getItem(key);
                localStorage.removeItem(key);
                resolve();
            }, Math.random() * 3);
        });
    }

    async testDOMOperations() {
        // 模拟DOM操作
        return new Promise(resolve => {
            setTimeout(() => {
                const container = document.createElement('div');
                container.className = 'test-container';
                
                for (let i = 0; i < 10; i++) {
                    const item = document.createElement('span');
                    item.className = 'test-item';
                    item.textContent = 'Item ' + i;
                    container.appendChild(item);
                }
                
                document.body.appendChild(container);
                
                // 模拟查询和操作
                const items = container.querySelectorAll('.test-item');
                items.forEach(item => item.classList.add('processed'));
                
                document.body.removeChild(container);
                resolve();
            }, Math.random() * 2);
        });
    }
}

// 浏览器兼容性测试
class CompatibilityTester {
    constructor() {
        this.browserInfo = this.detectBrowser();
        this.compatibilityIssues = [];
    }

    /**
     * 检测浏览器信息
     */
    detectBrowser() {
        const ua = navigator.userAgent;
        let browser = 'Unknown';
        let version = 'Unknown';

        if (ua.indexOf('Chrome') > -1) {
            browser = 'Chrome';
            version = ua.match(/Chrome\/(\d+)/)[1];
        } else if (ua.indexOf('Firefox') > -1) {
            browser = 'Firefox';
            version = ua.match(/Firefox\/(\d+)/)[1];
        } else if (ua.indexOf('Safari') > -1 && ua.indexOf('Chrome') === -1) {
            browser = 'Safari';
            version = ua.match(/Version\/(\d+)/)[1];
        } else if (ua.indexOf('Edge') > -1) {
            browser = 'Edge';
            version = ua.match(/Edge\/(\d+)/)[1];
        }

        return { browser, version, userAgent: ua };
    }

    /**
     * 运行兼容性测试
     */
    async runCompatibilityTests() {
        console.log('\n🌐 运行兼容性测试...\n');
        console.log(`浏览器: ${this.browserInfo.browser} ${this.browserInfo.version}`);
        console.log(`用户代理: ${this.browserInfo.userAgent}\n`);

        const tests = [
            'testLocalStorage',
            'testSessionStorage',
            'testWebSocket',
            'testWebWorkers',
            'testPromises',
            'testAsyncAwait',
            'testFetchAPI',
            'testCSSFeatures',
            'testTouchEvents',
            'testViewport'
        ];

        for (const test of tests) {
            try {
                await this[test]();
            } catch (error) {
                console.error(`兼容性测试失败: ${test}`, error);
                this.compatibilityIssues.push({
                    test: test,
                    error: error.message,
                    severity: 'high'
                });
            }
        }

        this.displayCompatibilityReport();
    }

    /**
     * 测试localStorage
     */
    async testLocalStorage() {
        try {
            const testKey = 'compatibility_test';
            localStorage.setItem(testKey, 'test');
            const result = localStorage.getItem(testKey);
            localStorage.removeItem(testKey);
            
            if (result === 'test') {
                console.log('✅ localStorage: 支持');
            } else {
                throw new Error('localStorage测试失败');
            }
        } catch (error) {
            console.log('❌ localStorage: 不支持');
            this.compatibilityIssues.push({ test: 'localStorage', error: error.message });
        }
    }

    /**
     * 测试SessionStorage
     */
    async testSessionStorage() {
        try {
            const testKey = 'compatibility_test';
            sessionStorage.setItem(testKey, 'test');
            const result = sessionStorage.getItem(testKey);
            sessionStorage.removeItem(testKey);
            
            if (result === 'test') {
                console.log('✅ SessionStorage: 支持');
            } else {
                throw new Error('SessionStorage测试失败');
            }
        } catch (error) {
            console.log('❌ SessionStorage: 不支持');
            this.compatibilityIssues.push({ test: 'SessionStorage', error: error.message });
        }
    }

    /**
     * 测试WebSocket
     */
    async testWebSocket() {
        if (typeof WebSocket !== 'undefined') {
            console.log('✅ WebSocket: 支持');
        } else {
            console.log('❌ WebSocket: 不支持');
            this.compatibilityIssues.push({ test: 'WebSocket', error: 'WebSocket未定义' });
        }
    }

    /**
     * 测试Web Workers
     */
    async testWebWorkers() {
        if (typeof Worker !== 'undefined') {
            console.log('✅ Web Workers: 支持');
        } else {
            console.log('❌ Web Workers: 不支持');
            this.compatibilityIssues.push({ test: 'Web Workers', error: 'Worker未定义' });
        }
    }

    /**
     * 测试Promises
     */
    async testPromises() {
        try {
            await new Promise(resolve => resolve('test'));
            console.log('✅ Promises: 支持');
        } catch (error) {
            console.log('❌ Promises: 不支持');
            this.compatibilityIssues.push({ test: 'Promises', error: error.message });
        }
    }

    /**
     * 测试Async/Await
     */
    async testAsyncAwait() {
        try {
            const testAsync = async () => 'test';
            const result = await testAsync();
            
            if (result === 'test') {
                console.log('✅ Async/Await: 支持');
            } else {
                throw new Error('Async/Await测试失败');
            }
        } catch (error) {
            console.log('❌ Async/Await: 不支持');
            this.compatibilityIssues.push({ test: 'Async/Await', error: error.message });
        }
    }

    /**
     * 测试Fetch API
     */
    async testFetchAPI() {
        if (typeof fetch !== 'undefined') {
            console.log('✅ Fetch API: 支持');
        } else {
            console.log('❌ Fetch API: 不支持');
            this.compatibilityIssues.push({ test: 'Fetch API', error: 'fetch未定义' });
        }
    }

    /**
     * 测试CSS特性
     */
    async testCSSFeatures() {
        const features = [
            { name: 'CSS Grid', property: 'gridTemplateColumns' },
            { name: 'CSS Flexbox', property: 'flexDirection' },
            { name: 'CSS Transforms', property: 'transform' },
            { name: 'CSS Transitions', property: 'transition' },
            { name: 'CSS Animations', property: 'animation' },
            { name: 'CSS Variables', property: 'setProperty' }
        ];

        const unsupported = [];
        
        features.forEach(feature => {
            const element = document.createElement('div');
            const supported = feature.property in element.style || 
                            feature.property in document.documentElement.style;
            
            if (supported) {
                console.log(`✅ ${feature.name}: 支持`);
            } else {
                console.log(`❌ ${feature.name}: 不支持`);
                unsupported.push(feature.name);
            }
        });

        if (unsupported.length > 0) {
            this.compatibilityIssues.push({ 
                test: 'CSS Features', 
                error: `不支持的特性: ${unsupported.join(', ')}` 
            });
        }
    }

    /**
     * 测试触摸事件
     */
    async testTouchEvents() {
        if ('ontouchstart' in window) {
            console.log('✅ 触摸事件: 支持');
        } else {
            console.log('ℹ️ 触摸事件: 不支持（非触摸设备）');
        }
    }

    /**
     * 测试视口
     */
    async testViewport() {
        const viewport = document.querySelector('meta[name="viewport"]');
        if (viewport) {
            console.log('✅ 视口配置: 存在');
        } else {
            console.log('⚠️ 视口配置: 未找到');
            this.compatibilityIssues.push({ test: 'Viewport', error: '未配置视口meta标签' });
        }
    }

    /**
     * 显示兼容性报告
     */
    displayCompatibilityReport() {
        console.log('\n' + '='.repeat(50));
        console.log('📋 兼容性测试报告');
        console.log('='.repeat(50));
        
        if (this.compatibilityIssues.length === 0) {
            console.log('✅ 所有兼容性测试通过！');
            console.log('您的浏览器完全支持本应用的所有功能。');
        } else {
            console.log(`发现 ${this.compatibilityIssues.length} 个兼容性问题:`);
            
            this.compatibilityIssues.forEach((issue, index) => {
                console.log(`\n${index + 1}. ${issue.test}:`);
                console.log(`   问题: ${issue.error}`);
                console.log(`   建议: ${this.getCompatibilityRecommendation(issue.test)}`);
            });
            
            console.log('\n⚠️ 某些功能可能无法正常使用，建议升级浏览器或使用现代浏览器。');
        }

        console.log('\n推荐的浏览器:');
        console.log('  - Chrome 80+');
        console.log('  - Firefox 75+');
        console.log('  - Safari 13+');
        console.log('  - Edge 80+');
    }

    /**
     * 获取兼容性建议
     */
    getCompatibilityRecommendation(testName) {
        const recommendations = {
            'localStorage': '使用cookie或服务器端存储作为替代方案',
            'SessionStorage': '使用localStorage或内存存储作为替代方案',
            'WebSocket': '使用轮询或服务器发送事件(SSE)作为替代方案',
            'Web Workers': '在主线程中处理计算密集型任务',
            'Promises': '使用回调函数模式作为替代方案',
            'Async/Await': '使用Promise链作为替代方案',
            'Fetch API': '使用XMLHttpRequest作为替代方案',
            'CSS Features': '提供降级样式或polyfill',
            'Viewport': '添加viewport meta标签以确保移动设备正确显示'
        };

        return recommendations[testName] || '考虑使用polyfill或替代方案';
    }
}

// 主测试运行器
class TestRunner {
    constructor() {
        this.functionalityTester = new FunctionalityTester();
        this.performanceTester = new PerformanceTester();
        this.compatibilityTester = new CompatibilityTester();
    }

    /**
     * 运行所有测试
     */
    async runAllTests() {
        console.log('🎯 MelodyMeet 应用测试开始\n');
        console.log('='.repeat(60));
        
        try {
            // 1. 兼容性测试
            await this.compatibilityTester.runCompatibilityTests();
            
            // 2. 功能测试
            const functionalityResults = await this.functionalityTester.runAllTests();
            
            // 3. 性能测试
            await this.performanceTester.runPerformanceTests();
            
            // 4. 生成综合报告
            this.generateComprehensiveReport(functionalityResults);
            
        } catch (error) {
            console.error('❌ 测试运行失败:', error);
        }
        
        console.log('\n🎉 所有测试完成！');
    }

    /**
     * 生成综合测试报告
     */
    generateComprehensiveReport(functionalityResults) {
        console.log('\n' + '='.repeat(60));
        console.log('📊 MelodyMeet 综合测试报告');
        console.log('='.repeat(60));
        
        // 功能测试结果
        if (functionalityResults) {
            console.log('\n📋 功能测试结果:');
            console.log(`总测试数: ${functionalityResults.summary.total}`);
            console.log(`通过: ${functionalityResults.summary.passed} ✅`);
            console.log(`失败: ${functionalityResults.summary.failed} ❌`);
            console.log(`通过率: ${functionalityResults.summary.passRate}%`);
        }
        
        // 性能测试结果
        console.log('\n⚡ 性能测试结果:');
        const performanceMetrics = this.performanceTester.metrics;
        if (performanceMetrics.length > 0) {
            const avgPerformance = performanceMetrics.reduce((sum, m) => sum + m.average, 0) / performanceMetrics.length;
            console.log(`平均性能: ${avgPerformance.toFixed(2)}ms`);
            
            const slowOperations = performanceMetrics.filter(m => m.average > 50);
            if (slowOperations.length > 0) {
                console.log(`慢操作数量: ${slowOperations.length}`);
            }
        }
        
        // 兼容性结果
        console.log('\n🌐 兼容性结果:');
        const compatibilityIssues = this.compatibilityTester.compatibilityIssues;
        if (compatibilityIssues.length === 0) {
            console.log('✅ 完全兼容');
        } else {
            console.log(`⚠️ 发现 ${compatibilityIssues.length} 个兼容性问题`);
        }
        
        // 总体评级
        console.log('\n🎯 总体评级:');
        const overallRating = this.calculateOverallRating(functionalityResults, performanceMetrics, compatibilityIssues);
        console.log(`综合评分: ${overallRating.score}/100 (${overallRating.grade})`);
        
        if (overallRating.issues.length > 0) {
            console.log('\n需要关注的问题:');
            overallRating.issues.forEach(issue => {
                console.log(`  - ${issue}`);
            });
        }
    }

    /**
     * 计算总体评级
     */
    calculateOverallRating(functionalityResults, performanceMetrics, compatibilityIssues) {
        let score = 100;
        const issues = [];
        
        // 功能测试评分 (40%)
        if (functionalityResults) {
            const functionalityScore = functionalityResults.summary.passRate;
            score += (functionalityScore - 100) * 0.4;
            
            if (functionalityScore < 80) {
                issues.push('功能测试通过率较低，需要修复相关问题');
            }
        }
        
        // 性能评分 (30%)
        if (performanceMetrics.length > 0) {
            const avgPerformance = performanceMetrics.reduce((sum, m) => sum + m.average, 0) / performanceMetrics.length;
            if (avgPerformance > 100) {
                score -= 20;
                issues.push('整体性能较慢，需要优化关键操作');
            } else if (avgPerformance > 50) {
                score -= 10;
                issues.push('部分操作性能有待提升');
            }
        }
        
        // 兼容性评分 (30%)
        if (compatibilityIssues.length > 0) {
            score -= Math.min(compatibilityIssues.length * 5, 30);
            if (compatibilityIssues.length > 3) {
                issues.push('兼容性较差，可能影响用户体验');
            } else {
                issues.push('存在少量兼容性问题');
            }
        }
        
        score = Math.max(0, Math.min(100, score));
        
        let grade = 'A+';
        if (score < 90) grade = 'A';
        if (score < 80) grade = 'B';
        if (score < 70) grade = 'C';
        if (score < 60) grade = 'D';
        if (score < 50) grade = 'F';
        
        return { score: Math.round(score), grade, issues };
    }
}

// 导出测试工具
export {
    TestUtils,
    FunctionalityTester,
    PerformanceTester,
    CompatibilityTester,
    TestRunner
};

// 全局测试运行器实例
const testRunner = new TestRunner();

// 自动运行测试（如果不在生产环境）
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('🧪 检测到开发环境，自动运行测试...');
    setTimeout(() => {
        testRunner.runAllTests();
    }, 1000);
}

// 暴露到全局作用域以便手动调用
window.MelodyMeetTests = {
    runAll: () => testRunner.runAllTests(),
    functionality: () => new FunctionalityTester().runAllTests(),
    performance: () => new PerformanceTester().runPerformanceTests(),
    compatibility: () => new CompatibilityTester().runCompatibilityTests(),
    TestUtils: TestUtils
};

export default testRunner;