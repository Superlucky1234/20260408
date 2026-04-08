const http = require('http');
const https = require('https');
const { performance } = require('perf_hooks');

const BASE_URL = 'http://localhost:3000';
const ENDPOINTS = [
  '/',
  '/dialogue',
  '/creation',
  '/profile'
];

const CONCURRENT_REQUESTS = 10;
const TOTAL_REQUESTS = 50;

class PerformanceTester {
  constructor() {
    this.results = [];
    this.errors = [];
    this.startTime = null;
    this.completedRequests = 0;
  }

  async testEndpoint(endpoint) {
    const url = BASE_URL + endpoint;
    const start = performance.now();

    return new Promise((resolve, reject) => {
      const req = http.get(url, (res) => {
        const firstByteTime = performance.now() - start;
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          const totalTime = performance.now() - start;
          resolve({
            endpoint,
            statusCode: res.statusCode,
            firstByteTime,
            totalTime,
            contentLength: data.length,
            headers: res.headers
          });
        });
      });

      req.on('error', (err) => {
        reject({ endpoint, error: err.message });
      });

      req.setTimeout(10000, () => {
        req.destroy();
        reject({ endpoint, error: 'Timeout after 10s' });
      });
    });
  }

  async runConcurrentTest() {
    console.log('🚀 开始性能测试...');
    console.log(`目标: ${TOTAL_REQUESTS} 个请求 (并发: ${CONCURRENT_REQUESTS})`);
    console.log('端点:', ENDPOINTS.join(', '));
    console.log('-'.repeat(50));

    this.startTime = performance.now();

    const promises = [];
    for (let i = 0; i < TOTAL_REQUESTS; i++) {
      const endpoint = ENDPOINTS[i % ENDPOINTS.length];
      promises.push(this.runSingleTest(i + 1, endpoint));

      // 控制并发数
      if (promises.length >= CONCURRENT_REQUESTS) {
        await Promise.all(promises);
        promises.length = 0;
      }
    }

    // 等待剩余的请求
    await Promise.all(promises);

    this.printResults();
  }

  async runSingleTest(requestId, endpoint) {
    try {
      const result = await this.testEndpoint(endpoint);
      this.results.push(result);
      this.completedRequests++;

      if (requestId % 10 === 0) {
        console.log(`✓ 已完成 ${this.completedRequests}/${TOTAL_REQUESTS} 个请求`);
      }
    } catch (error) {
      this.errors.push(error);
      console.log(`✗ 请求失败: ${endpoint} - ${error.error || error}`);
    }
  }

  printResults() {
    const totalTime = performance.now() - this.startTime;

    console.log('\n' + '='.repeat(60));
    console.log('🎯 性能测试结果汇总');
    console.log('='.repeat(60));

    console.log(`\n📊 总体统计:`);
    console.log(`   总请求数: ${TOTAL_REQUESTS}`);
    console.log(`   成功请求: ${this.results.length}`);
    console.log(`   失败请求: ${this.errors.length}`);
    console.log(`   总测试时间: ${totalTime.toFixed(2)}ms`);
    console.log(`   平均请求率: ${(TOTAL_REQUESTS / (totalTime / 1000)).toFixed(2)} 请求/秒`);

    // 按端点分组统计
    const byEndpoint = {};
    this.results.forEach(result => {
      if (!byEndpoint[result.endpoint]) {
        byEndpoint[result.endpoint] = [];
      }
      byEndpoint[result.endpoint].push(result);
    });

    console.log('\n📈 端点性能分析:');
    Object.entries(byEndpoint).forEach(([endpoint, results]) => {
      const times = results.map(r => r.totalTime);
      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const minTime = Math.min(...times);
      const maxTime = Math.max(...times);
      const p95 = this.calculatePercentile(times, 95);
      const successRate = (results.length / (results.length + this.errors.filter(e => e.endpoint === endpoint).length) * 100).toFixed(1);

      console.log(`\n   ${endpoint}:`);
      console.log(`     请求数: ${results.length}`);
      console.log(`     平均响应时间: ${avgTime.toFixed(2)}ms`);
      console.log(`     最快响应: ${minTime.toFixed(2)}ms`);
      console.log(`     最慢响应: ${maxTime.toFixed(2)}ms`);
      console.log(`     P95响应时间: ${p95.toFixed(2)}ms`);
      console.log(`     首字节时间(平均): ${(results.reduce((sum, r) => sum + r.firstByteTime, 0) / results.length).toFixed(2)}ms`);
      console.log(`     成功率: ${successRate}%`);
      console.log(`     平均内容大小: ${(results.reduce((sum, r) => sum + r.contentLength, 0) / results.length / 1024).toFixed(2)}KB`);
    });

    // 错误分析
    if (this.errors.length > 0) {
      console.log('\n⚠️  错误分析:');
      const errorByType = {};
      this.errors.forEach(error => {
        const key = error.error || 'unknown';
        errorByType[key] = (errorByType[key] || 0) + 1;
      });

      Object.entries(errorByType).forEach(([error, count]) => {
        console.log(`   ${error}: ${count} 次`);
      });
    }

    // 性能建议
    console.log('\n💡 性能优化建议:');
    const allTimes = this.results.map(r => r.totalTime);
    const avgAllTime = allTimes.reduce((a, b) => a + b, 0) / allTimes.length;

    if (avgAllTime > 1000) {
      console.log('   ❗ 响应时间较慢 (>1s)，建议优化:');
      console.log('      1. 启用Next.js静态导出');
      console.log('      2. 优化图像资源大小');
      console.log('      3. 使用CDN缓存静态资源');
    } else if (avgAllTime > 500) {
      console.log('   ⚠️  响应时间一般 (500ms-1s)，可考虑优化:');
      console.log('      1. 检查服务器端渲染性能');
      console.log('      2. 优化CSS/JS打包大小');
    } else {
      console.log('   ✅ 响应时间良好 (<500ms)，继续保持!');
    }

    // 检查内容大小
    const avgSize = this.results.reduce((sum, r) => sum + r.contentLength, 0) / this.results.length;
    if (avgSize > 500 * 1024) {
      console.log(`   ❗ 页面体积较大 (${(avgSize / 1024).toFixed(2)}KB)，建议:`);
      console.log('      1. 启用Next.js图片优化');
      console.log('      2. 代码分割和懒加载');
      console.log('      3. 压缩CSS/JS资源');
    }

    console.log('\n' + '='.repeat(60));
  }

  calculatePercentile(arr, p) {
    const sorted = [...arr].sort((a, b) => a - b);
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }
}

// 运行测试
async function main() {
  const tester = new PerformanceTester();

  try {
    await tester.runConcurrentTest();
  } catch (error) {
    console.error('测试失败:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = PerformanceTester;