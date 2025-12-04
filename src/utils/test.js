// 测试配置和工具

import { generateId, formatTime, debounce, throttle } from '../utils/index.js';

/**
 * 测试工具类
 */
export class TestUtils {
  constructor() {
    this.tests = [];
    this.results = [];
    this.isRunning = false;
  }
  
  /**
   * 添加测试用例
   * @param {string} name - 测试名称
   * @param {Function} testFn - 测试函数
   * @param {object} options - 选项
   */
  addTest(name, testFn, options = {}) {
    this.tests.push({
      id: generateId('test'),
      name,
      testFn,
      options: {
        timeout: 5000,
        retries: 1,
        ...options
      }
    });
  }
  
  /**
   * 运行所有测试
   */
  async runAll() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.results = [];
    
    console.log('🧪 开始运行测试...');
    
    for (const test of this.tests) {
      try {
        const result = await this.runTest(test);
        this.results.push(result);
        
        if (result.passed) {
          console.log(`✅ ${test.name}`);
        } else {
          console.error(`❌ ${test.name}: ${result.error}`);
        }
      } catch (error) {
        this.results.push({
          testId: test.id,
          testName: test.name,
          passed: false,
          error: error.message,
          duration: 0
        });
        
        console.error(`❌ ${test.name}: ${error.message}`);
      }
    }
    
    this.isRunning = false;
    this.printSummary();
    
    return this.results;
  }
  
  /**
   * 运行单个测试
   * @param {object} test - 测试对象
   */
  async runTest(test) {
    const startTime = performance.now();
    
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error(`测试超时 (${test.options.timeout}ms)`));
      }, test.options.timeout);
      
      try {
        const result = test.testFn();
        
        if (result instanceof Promise) {
          result
            .then(() => {
              clearTimeout(timeout);
              const duration = performance.now() - startTime;
              resolve({
                testId: test.id,
                testName: test.name,
                passed: true,
                duration
              });
            })
            .catch(error => {
              clearTimeout(timeout);
              const duration = performance.now() - startTime;
              resolve({
                testId: test.id,
                testName: test.name,
                passed: false,
                error: error.message,
                duration
              });
            });
        } else {
          clearTimeout(timeout);
          const duration = performance.now() - startTime;
          resolve({
            testId: test.id,
            testName: test.name,
            passed: true,
            duration
          });
        }
      } catch (error) {
        clearTimeout(timeout);
        const duration = performance.now() - startTime;
        resolve({
          testId: test.id,
          testName: test.name,
          passed: false,
          error: error.message,
          duration
        });
      }
    });
  }
  
  /**
   * 打印测试摘要
   */
  printSummary() {
    const total = this.results.length;
    const passed = this.results.filter(r => r.passed).length;
    const failed = total - passed;
    const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);
    
    console.log('\n📊 测试摘要:');
    console.log(`总测试数: ${total}`);
    console.log(`通过: ${passed}`);
    console.log(`失败: ${failed}`);
    console.log(`总耗时: ${formatTime(totalDuration / 1000)}`);
    
    if (failed > 0) {
      console.log('\n❌ 失败测试:');
      this.results
        .filter(r => !r.passed)
        .forEach(r => console.log(`  - ${r.testName}: ${r.error}`));
    }
  }
  
  /**
   * 断言函数
   * @param {*} actual - 实际值
   * @param {*} expected - 期望值
   * @param {string} message - 错误消息
   */
  static assert(actual, expected, message = '') {
    if (actual !== expected) {
      throw new Error(
        message || `断言失败: 期望 ${expected}, 实际得到 ${actual}`
      );
    }
  }
  
  /**
   * 深度断言
   * @param {*} actual - 实际值
   * @param {*} expected - 期望值
   * @param {string} message - 错误消息
   */
  static assertDeepEqual(actual, expected, message = '') {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(
        message || `深度断言失败: 期望 ${JSON.stringify(expected)}, 实际得到 ${JSON.stringify(actual)}`
      );
    }
  }
  
  /**
   * 异步测试辅助函数
   * @param {Function} asyncFn - 异步函数
   * @param {number} timeout - 超时时间
   */
  static async testAsync(asyncFn, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('异步测试超时'));
      }, timeout);
      
      Promise.resolve(asyncFn())
        .then(() => {
          clearTimeout(timeoutId);
          resolve();
        })
        .catch(reject);
    });
  }
}

/**
 * 组件测试工具
 */
export class ComponentTestUtils {
  constructor() {
    this.container = null;
  }
  
  /**
   * 创建测试容器
   */
  createContainer() {
    this.container = document.createElement('div');
    this.container.id = 'test-container';
    this.container.style.cssText = `
      position: fixed;
      top: -9999px;
      left: -9999px;
      width: 1px;
      height: 1px;
      overflow: hidden;
    `;
    document.body.appendChild(this.container);
    return this.container;
  }
  
  /**
   * 销毁测试容器
   */
  destroyContainer() {
    if (this.container) {
      document.body.removeChild(this.container);
      this.container = null;
    }
  }
  
  /**
   * 模拟事件
   * @param {HTMLElement} element - 元素
   * @param {string} eventType - 事件类型
   * @param {object} eventData - 事件数据
   */
  simulateEvent(element, eventType, eventData = {}) {
    const event = new Event(eventType, { bubbles: true, cancelable: true });
    Object.assign(event, eventData);
    element.dispatchEvent(event);
  }
  
  /**
   * 等待下一个渲染周期
   */
  async waitForNextFrame() {
    return new Promise(resolve => {
      requestAnimationFrame(resolve);
    });
  }
  
  /**
   * 等待指定时间
   * @param {number} ms - 毫秒
   */
  async wait(ms) {
    return new Promise(resolve => {
      setTimeout(resolve, ms);
    });
  }
  
  /**
   * 查找元素
   * @param {string} selector - 选择器
   * @param {HTMLElement} container - 容器
   */
  find(selector, container = this.container) {
    return container.querySelector(selector);
  }
  
  /**
   * 查找所有元素
   * @param {string} selector - 选择器
   * @param {HTMLElement} container - 容器
   */
  findAll(selector, container = this.container) {
    return container.querySelectorAll(selector);
  }
  
  /**
   * 检查元素是否存在
   * @param {string} selector - 选择器
   * @param {HTMLElement} container - 容器
   */
  exists(selector, container = this.container) {
    return !!this.find(selector, container);
  }
  
  /**
   * 获取元素文本
   * @param {string} selector - 选择器
   * @param {HTMLElement} container - 容器
   */
  getText(selector, container = this.container) {
    const element = this.find(selector, container);
    return element ? element.textContent.trim() : '';
  }
  
  /**
   * 获取元素属性
   * @param {string} selector - 选择器
   * @param {string} attribute - 属性名
   * @param {HTMLElement} container - 容器
   */
  getAttribute(selector, attribute, container = this.container) {
    const element = this.find(selector, container);
    return element ? element.getAttribute(attribute) : null;
  }
  
  /**
   * 检查元素是否有类名
   * @param {string} selector - 选择器
   * @param {string} className - 类名
   * @param {HTMLElement} container - 容器
   */
  hasClass(selector, className, container = this.container) {
    const element = this.find(selector, container);
    return element ? element.classList.contains(className) : false;
  }
}

/**
 * 集成测试工具
 */
export class IntegrationTestUtils {
  constructor() {
    this.testUtils = new TestUtils();
    this.componentTestUtils = new ComponentTestUtils();
  }
  
  /**
   * 测试路由导航
   * @param {Router} router - 路由器实例
   * @param {string} path - 路径
   */
  async testRouteNavigation(router, path) {
    const startTime = performance.now();
    
    try {
      await router.navigate(path);
      const endTime = performance.now();
      
      return {
        success: true,
        duration: endTime - startTime,
        path: window.location.pathname
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        duration: performance.now() - startTime
      };
    }
  }
  
  /**
   * 测试组件渲染
   * @param {Component} component - 组件实例
   * @param {object} props - 属性
   */
  async testComponentRender(component, props = {}) {
    const container = this.componentTestUtils.createContainer();
    const startTime = performance.now();
    
    try {
      await component.render(container, props);
      const endTime = performance.now();
      
      return {
        success: true,
        duration: endTime - startTime,
        html: container.innerHTML
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        duration: performance.now() - startTime
      };
    } finally {
      this.componentTestUtils.destroyContainer();
    }
  }
  
  /**
   * 测试用户交互
   * @param {string} selector - 选择器
   * @param {string} action - 动作类型
   * @param {object} options - 选项
   */
  async testUserInteraction(selector, action, options = {}) {
    const element = document.querySelector(selector);
    if (!element) {
      return {
        success: false,
        error: `找不到元素: ${selector}`
      };
    }
    
    const startTime = performance.now();
    
    try {
      switch (action) {
        case 'click':
          element.click();
          break;
        case 'focus':
          element.focus();
          break;
        case 'blur':
          element.blur();
          break;
        case 'input':
          if (options.value !== undefined) {
            element.value = options.value;
            element.dispatchEvent(new Event('input', { bubbles: true }));
          }
          break;
        default:
          throw new Error(`不支持的动作: ${action}`);
      }
      
      await this.componentTestUtils.waitForNextFrame();
      const endTime = performance.now();
      
      return {
        success: true,
        duration: endTime - startTime
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        duration: performance.now() - startTime
      };
    }
  }
  
  /**
   * 测试性能
   * @param {Function} fn - 要测试的函数
   * @param {number} iterations - 迭代次数
   */
  async testPerformance(fn, iterations = 100) {
    const results = [];
    
    for (let i = 0; i < iterations; i++) {
      const startTime = performance.now();
      
      try {
        await fn();
        const endTime = performance.now();
        results.push(endTime - startTime);
      } catch (error) {
        console.error(`性能测试迭代 ${i} 失败:`, error);
      }
    }
    
    const avgDuration = results.reduce((sum, time) => sum + time, 0) / results.length;
    const minDuration = Math.min(...results);
    const maxDuration = Math.max(...results);
    
    return {
      iterations: results.length,
      avgDuration,
      minDuration,
      maxDuration,
      totalDuration: results.reduce((sum, time) => sum + time, 0)
    };
  }
}

/**
 * 创建测试套件
 * @param {string} name - 套件名称
 * @param {Function} suiteFn - 套件函数
 */
export function createTestSuite(name, suiteFn) {
  const testUtils = new TestUtils();
  const componentTestUtils = new ComponentTestUtils();
  const integrationTestUtils = new IntegrationTestUtils();
  
  console.log(`\n📋 测试套件: ${name}`);
  
  suiteFn({
    test: (testName, testFn, options) => testUtils.addTest(testName, testFn, options),
    assert: TestUtils.assert,
    assertDeepEqual: TestUtils.assertDeepEqual,
    testAsync: TestUtils.testAsync,
    componentTestUtils,
    integrationTestUtils
  });
  
  return testUtils;
}

// 导出默认
export default {
  TestUtils,
  ComponentTestUtils,
  IntegrationTestUtils,
  createTestSuite
};