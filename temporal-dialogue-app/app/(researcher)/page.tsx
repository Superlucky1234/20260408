"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ResearcherDashboard() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    // 简单密码验证 - 实际应用中应使用更安全的验证
    if (password === 'research2026') {
      setIsAuthenticated(true);
      setError('');
      // 设置30分钟超时的会话
      localStorage.setItem('researcher_session', Date.now().toString());
    } else {
      setError('密码错误，请重试');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword('');
    localStorage.removeItem('researcher_session');
    router.push('/');
  };

  // 检查会话是否过期
  const checkSession = () => {
    const sessionTime = localStorage.getItem('researcher_session');
    if (sessionTime) {
      const timeDiff = Date.now() - parseInt(sessionTime);
      const minutesDiff = Math.floor(timeDiff / (1000 * 60));
      return minutesDiff < 30; // 30分钟超时
    }
    return false;
  };

  // 如果已有有效会话，自动认证
  if (!isAuthenticated && checkSession()) {
    setIsAuthenticated(true);
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-stone-900 to-stone-800 flex items-center justify-center">
        <div className="bg-stone-800/50 backdrop-blur-md rounded-2xl p-8 max-w-md w-full border border-stone-700">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-amber-400 mb-2">🔐 研究者模式</h1>
            <p className="text-stone-400">请输入密码访问研究数据仪表板</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-stone-300 mb-2 text-sm font-medium">
                研究密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-stone-900/50 border border-stone-700 rounded-lg px-4 py-3 text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="请输入密码..."
                required
              />
            </div>

            {error && (
              <div className="text-red-400 text-sm bg-red-900/30 border border-red-800/50 rounded-lg p-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 rounded-lg transition-colors"
            >
              进入研究仪表板
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="text-stone-400 hover:text-stone-300 text-sm"
              >
                ← 返回普通用户模式
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-stone-700">
            <p className="text-xs text-stone-500 text-center">
              提示：密码在论文文档中提供，用于研究数据访问
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 认证后的研究仪表板
  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-900 to-stone-800">
      <div className="container mx-auto px-4 py-8">
        {/* 顶部导航栏 */}
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-bold text-amber-400 mb-2">
              📊 研究者仪表板
            </h1>
            <p className="text-stone-400">
              Annotated Portfolio 数据分析与案例管理
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-stone-800 hover:bg-stone-700 text-stone-300 px-6 py-2 rounded-lg border border-stone-700 transition-colors"
          >
            退出研究模式
          </button>
        </header>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-stone-800/50 backdrop-blur-sm rounded-xl p-6 border border-stone-700">
            <div className="text-2xl font-bold text-emerald-400 mb-2">42</div>
            <div className="text-stone-400 text-sm">收集案例数</div>
          </div>
          <div className="bg-stone-800/50 backdrop-blur-sm rounded-xl p-6 border border-stone-700">
            <div className="text-2xl font-bold text-blue-400 mb-2">18</div>
            <div className="text-stone-400 text-sm">活跃参与者</div>
          </div>
          <div className="bg-stone-800/50 backdrop-blur-sm rounded-xl p-6 border border-stone-700">
            <div className="text-2xl font-bold text-purple-400 mb-2">76%</div>
            <div className="text-stone-400 text-sm">任务完成率</div>
          </div>
          <div className="bg-stone-800/50 backdrop-blur-sm rounded-xl p-6 border border-stone-700">
            <div className="text-2xl font-bold text-amber-400 mb-2">3.8</div>
            <div className="text-stone-400 text-sm">平均创作评分</div>
          </div>
        </div>

        {/* 主内容区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 案例列表 */}
          <div className="lg:col-span-2 bg-stone-800/30 backdrop-blur-sm rounded-2xl p-6 border border-stone-700">
            <h2 className="text-xl font-bold text-stone-200 mb-6">📋 最近案例</h2>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="bg-stone-900/50 rounded-lg p-4 border border-stone-800">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-stone-200 mb-1">
                        水墨山水创作 #{i}
                      </h3>
                      <p className="text-sm text-stone-400">
                        用户ID: U-2026-{i} | 创作时间: 2026-04-0{i}
                      </p>
                    </div>
                    <span className="text-xs bg-emerald-900/30 text-emerald-400 px-2 py-1 rounded">
                      已完成
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 数据导出面板 */}
          <div className="bg-stone-800/30 backdrop-blur-sm rounded-2xl p-6 border border-stone-700">
            <h2 className="text-xl font-bold text-stone-200 mb-6">📥 数据导出</h2>
            <div className="space-y-4">
              <button className="w-full bg-stone-800 hover:bg-stone-700 text-stone-200 py-3 rounded-lg border border-stone-700 transition-colors flex items-center justify-center space-x-2">
                <span>📄</span>
                <span>导出CSV格式</span>
              </button>
              <button className="w-full bg-stone-800 hover:bg-stone-700 text-stone-200 py-3 rounded-lg border border-stone-700 transition-colors flex items-center justify-center space-x-2">
                <span>🔢</span>
                <span>导出JSON格式</span>
              </button>
              <button className="w-full bg-stone-800 hover:bg-stone-700 text-stone-200 py-3 rounded-lg border border-stone-700 transition-colors flex items-center justify-center space-x-2">
                <span>📊</span>
                <span>生成统计报告</span>
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-stone-700">
              <h3 className="font-medium text-stone-300 mb-4">研究伦理声明</h3>
              <p className="text-sm text-stone-400">
                所有数据收集均获得参与者知情同意，数据已匿名化处理。
                研究遵守学术伦理规范，数据仅用于学术研究目的。
              </p>
            </div>
          </div>
        </div>

        {/* 会话超时提醒 */}
        <div className="mt-8 bg-amber-900/20 border border-amber-800/50 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <span className="text-amber-400">⏰</span>
            <div>
              <p className="text-sm text-amber-300">
                研究会话将在30分钟后自动结束
              </p>
              <p className="text-xs text-amber-500/80">
                出于安全考虑，请及时保存工作进度
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}