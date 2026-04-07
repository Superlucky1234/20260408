const http = require('http');
const { performance } = require('perf_hooks');

// 配置常量
const CONFIG = {
  BASE_URL: process.env.PERF_TEST_BASE_URL || 'http://localhost:3000',
  CONCURRENT_REQUESTS: parseInt(process.env.CONCURRENT_REQUESTS) || 10,
  TOTAL_REQUESTS: parseInt(process.env.TOTAL_REQUESTS) || 50,
  TIMEOUT_MS: parseInt(process.env.TIMEOUT_MS) || 10000,
  ENDPOINTS: ['/', '/dialogue', '/creation', '/profile']
};

// 消息常量
const MESSAGES = {
  START_TEST: '🚀 开始性能测试...',
  TEST_RESULTS: '🎯 性能测试结果汇总',
  COMPLETED: '✓ 已完成',
  FAILED: '✗ 请求失败'
};

// 性能指标类型定义
class PerformanceMetrics {
  constructor() {
    this.requests = [];
    this.errors = [];
    this.startTime = 0;
    this.completed = 0;
  }

  addRequest(result) {
    this.requests.push(result);
    this.completed++;
  }

  addError(error) {
    this.errors.push(error);
  }

  getStatsByEndpoint() {
    const byEndpoint = {};
    this.requests.forEach(result => {
      if (!byEndpoint[result.endpoint]) {
        byEndpoint[result.endpoint] = [];
      }
      byEndpoint[result.endpoint].push(result);
    });
    return byEndpoint;
  }

  calculatePercentile(times, percentile) {
    const sorted = [...times].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }
}

// HTTP请求工具
class HttpTester {
  static async makeRequest(url, timeoutMs) {
    return new Promise((resolve, reject) => {
      const start = performance.now();
      const req = http.get(url, (res) => {
        const firstByteTime = performance.now() - start;
        const chunks = [];

        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const totalTime = performance.now() - start;
          const contentLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);

          resolve({
            endpoint: url.replace(CONFIG.BASE_URL, ''),
            statusCode: res.statusCode,
            firstByteTime,
            totalTime,
            contentLength,
            headers: res.headers
          });
        });
      });

      req.on('error', reject);
      req.setTimeout(timeoutMs, () => {
        req.destroy();
        reject(new Error(`Timeout after ${timeoutMs}ms`));
      });
    });
  }
}

// 并发控制器
class ConcurrentController {
  constructor(concurrency) {
    this.concurrency = concurrency;
    this.queue = [];
    this.active = 0;
  }

  async run(task) {
    return new Promise((resolve, reject) => {
      this.queue.push({ task, resolve, reject });
      this.process();
    });
  }

  process() {
    while (this.active < this.concurrency && this.queue.length > 0) {
      const { task, resolve, reject } = this.queue.shift();
      this.active++;

      task()
        .then(resolve)
        .catch(reject)
        .finally(() => {
          this.active--;
          this.process();
        });
    }
  }
}

// 主要测试类
class PerformanceTester {
  constructor() {
    this.metrics = new PerformanceMetrics();
    this.controller = new ConcurrentController(CONFIG.CONCURRENT_REQUESTS);
  }

  async testEndpoint(endpoint) {
    const url = CONFIG.BASE_URL + endpoint;

    try {
      const result = await HttpTester.makeRequest(url, CONFIG.TIMEOUT_MS);
      this.metrics.addRequest(result);

      if (this.metrics.completed % 10 === 0) {
        console.log(`${MESSAGES.COMPLETED} ${this.metrics.completed}/${CONFIG.TOTAL_REQUESTS} 个请求`);
      }
      return result;
    } catch (error) {
      const errorData = { endpoint, error: error.message };
      this.metrics.addError(errorData);
      console.log(`${MESSAGES.FAILED}: ${endpoint} - ${error.message}`);
      throw error;
    }
  }

  async runConcurrentTest() {
    console.log(MESSAGES.START_TEST);
    console.log(`目标: ${CONFIG.TOTAL_REQUESTS} 个请求 (并发: ${CONFIG.CONCURRENT_REQUESTS})`);
    console.log('端点:', CONFIG.ENDPOINTS.join(', '));
    console.log('-'.repeat(50));

    this.metrics.startTime = performance.now();

    const promises = [];
    for (let i = 0; i < CONFIG.TOTAL_REQUESTS; i++) {
      const endpoint = CONFIG.ENDPOINTS[i % CONFIG.ENDPOINTS.length];
      promises.push(this.controller.run(() => this.testEndpoint(endpoint)));
    }

    await Promise.all(promises);
    this.printResults();
  }

  printResults() {
    const totalTime = performance.now() - this.metrics.startTime;

    console.log('\n' + '='.repeat(60));
    console.log(MESSAGES.TEST_RESULTS);
    console.log('='.repeat(60));

    console.log(`\n📊 总体统计:`);
    console.log(`   总请求数: ${CONFIG.TOTAL_REQUESTS}`);
    console.log(`   成功请求: ${this.metrics.requests.length}`);
    console.log(`   失败请求: ${this.metrics.errors.length}`);
    console.log(`   总测试时间: ${totalTime.toFixed(2)}ms`);
    console.log(`   平均请求率: ${(CONFIG.TOTAL_REQUESTS / (totalTime / 1000)).toFixed(2)} 请求/秒`);

    // 端点性能分析
    const byEndpoint = this.metrics.getStatsByEndpoint();
    console.log('\n📈 端点性能分析:');

    Object.entries(byEndpoint).forEach(([endpoint, results]) => {
      const times = results.map(r => r.totalTime);
      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const minTime = Math.min(...times);
      const maxTime = Math.max(...times);
      const p95 = this.metrics.calculatePercentile(times, 95);
      const firstByteAvg = results.reduce((sum, r) => sum + r.firstByteTime, 0) / results.length;
      const avgSizeKB = results.reduce((sum, r) => sum + r.contentLength, 0) / results.length / 1024;

      console.log(`\n   ${endpoint}:`);
      console.log(`     请求数: ${results.length}`);
      console.log(`     平均响应时间: ${avgTime.toFixed(2)}ms`);
      console.log(`     最快响应: ${minTime.toFixed(2)}ms`);
      console.log(`     最慢响应: ${maxTime.toFixed(2)}ms`);
      console.log(`     P95响应时间: ${p95.toFixed(2)}ms`);
      console.log(`     首字节时间(平均): ${firstByteAvg.toFixed(2)}ms`);
      console.log(`     平均内容大小: ${avgSizeKB.toFixed(2)}KB`);
    });

    // 错误分析
    if (this.metrics.errors.length > 0) {
      console.log('\n⚠️  错误分析:');
      const errorCounts = {};
      this.metrics.errors.forEach(({ error }) => {
        errorCounts[error] = (errorCounts[error] || 0) + 1;
      });

      Object.entries(errorCounts).forEach(([error, count]) => {
        console.log(`   ${error}: ${count} 次`);
      });
    }

    // 性能建议
    this.printOptimizationSuggestions();
    console.log('\n' + '='.repeat(60));
  }

  printOptimizationSuggestions() {
    const allTimes = this.metrics.requests.map(r => r.totalTime);
    const avgTime = allTimes.reduce((a, b) => a + b, 0) / allTimes.length;
    const avgSize = this.metrics.requests.reduce((sum, r) => sum + r.contentLength, 0) / this.metrics.requests.length;

    console.log('\n💡 性能优化建议:');

    if (avgTime > 1000) {
      console.log('   ❗ 响应时间较慢 (>1s)，建议优化:');
      console.log('      1. 启用Next.js静态导出');
      console.log('      2. 优化图像资源大小');
      console.log('      3. 使用CDN缓存静态资源');
    } else if (avgTime > 500) {
      console.log('   ⚠️  响应时间一般 (500ms-1s)，可考虑优化:');
      console.log('      1. 检查服务器端渲染性能');
      console.log('      2. 优化CSS/JS打包大小');
    } else {
      console.log('   ✅ 响应时间良好 (<500ms)，继续保持!');
    }

    if (avgSize > 500 * 1024) {
      console.log(`   ❗ 页面体积较大 (${(avgSize / 1024).toFixed(2)}KB)，建议:`);
      console.log('      1. 启用Next.js图片优化');
      console.log('      2. 代码分割和懒加载');
      console.log('      3. 压缩CSS/JS资源');
    }
  }
}

// 主函数
async function main() {
  const tester = new PerformanceTester();

  try {
    await tester.runConcurrentTest();
  } catch (error) {
    console.error('测试失败:', error);
    process.exit(1);
  }
}

// 支持直接运行或作为模块导入
if (require.main === module) {
  main();
}

module.exports = {
  PerformanceTester,
  HttpTester,
  ConcurrentController,
  PerformanceMetrics,
  CONFIG
};