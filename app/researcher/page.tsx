/**
 * 研究者仪表板页面
 * 密码保护的研究功能入口
 */

"use client";

import { useResearch, ResearcherOnly } from '@/lib/research-context';
import { useResearchCollection } from '@/lib/research-collection';
import { PortfolioCase } from '@/lib/research-types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ResearcherDashboard() {
  const router = useRouter();
  const { isResearcherMode } = useResearch();
  const research = useResearchCollection();
  const [isLoading, setIsLoading] = useState(true);
  const [researchData, setResearchData] = useState({
    totalCases: 0,
    totalEvents: 0,
    totalArtworks: 0,
    totalVideos: 0,
    averageCreationTime: 0,
    portfolioCases: [] as PortfolioCase[],
    statistics: null as any
  });

  // 检查研究者模式权限
  useEffect(() => {
    setIsLoading(false);
  }, []);

  // 加载研究数据
  useEffect(() => {
    if (isResearcherMode && !isLoading) {
      const allCases = research.getAllCases();
      const allEvents = research.getAllEvents();
      const allProcesses = research.getAllProcesses();

      // 计算视频生成数量
      const videoEvents = allEvents.filter(e => e.type === 'video_generated');

      // 计算平均创作时间
      const completedProcesses = allProcesses.filter(p => p.duration > 0);
      const avgCreationTime = completedProcesses.length > 0
        ? completedProcesses.reduce((sum, p) => sum + p.duration, 0) / completedProcesses.length
        : 0;

      // 获取导出数据（包含统计信息）
      const exportData = research.exportResearchData();

      setResearchData({
        totalCases: allCases.length,
        totalEvents: allEvents.length,
        totalArtworks: allProcesses.length,
        totalVideos: videoEvents.length,
        averageCreationTime: avgCreationTime / 60000, // 转换为分钟
        portfolioCases: allCases.slice(0, 10), // 只显示前10个案例
        statistics: exportData.statistics
      });
    }
  }, [isResearcherMode, isLoading, research]);

  // 如果没有研究者权限，重定向到主页
  if (!isLoading && !isResearcherMode) {
    router.push('/');
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-vermilion"></div>
          <p className="mt-4 text-ink/60">验证访问权限...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-ink-light to-stone-gray/10">
      {/* 导航栏 */}
      <nav className="sticky top-0 z-50 border-b border-ink/10 bg-white/90 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-vermilion text-white">
                <span className="text-xl font-serif">研</span>
              </div>
              <div>
                <h1 className="text-xl font-serif font-bold text-ink-dark">研究者仪表板</h1>
                <p className="text-xs text-ink/60">研究数据收集与分析平台</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="px-4 py-2 border border-ink/20 rounded-full text-sm font-medium hover:bg-ink/5 transition-colors"
              >
                返回用户界面
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-serif font-bold text-ink-dark mb-4">
            Annotated Portfolio 研究数据
          </h2>
          <p className="text-ink/60 mb-6">
            透明收集的用户创作过程数据，用于设计案例分析和模式识别
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：快速概览 */}
          <div className="lg:col-span-1 space-y-6">
            {/* 数据概览卡片 */}
            <div className="bg-white rounded-xl border border-ink/10 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-ink-dark mb-4">数据概览</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-ink/60">收集案例数</span>
                  <span className="text-2xl font-bold text-vermilion">{researchData.totalCases}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-ink/60">用户互动数</span>
                  <span className="text-2xl font-bold text-mineral-green">{researchData.totalEvents}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-ink/60">平均创作时间</span>
                  <span className="text-2xl font-bold text-mineral-blue">{researchData.averageCreationTime.toFixed(1)}分钟</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-ink/60">水墨视频生成数</span>
                  <span className="text-2xl font-bold text-mineral-yellow">{researchData.totalVideos}</span>
                </div>
              </div>
            </div>

            {/* 导出功能 */}
            <div className="bg-white rounded-xl border border-ink/10 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-ink-dark mb-4">数据导出</h3>
              <div className="space-y-3">
                <button
                  className="w-full px-4 py-3 bg-mineral-green text-white rounded-lg font-medium hover:bg-mineral-green/80 transition-colors"
                  onClick={() => {
                    const exportData = research.exportResearchData();
                    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `temporal-dialogue-research-data_${new Date().toISOString().split('T')[0]}.json`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);

                    // 记录导出事件
                    research.recordEvent('data_exported', {
                      format: 'json',
                      dataSize: blob.size,
                      timestamp: new Date().toISOString()
                    });
                  }}
                >
                  导出所有数据 (JSON)
                </button>
                <button
                  className="w-full px-4 py-3 border border-mineral-green text-mineral-green rounded-lg font-medium hover:bg-mineral-green/5 transition-colors"
                  onClick={() => {
                    const exportData = research.exportResearchData();
                    // 模拟PDF导出 - 创建包含统计信息的文本文件
                    const stats = exportData.statistics;
                    const pdfContent = `
时空对话者研究统计报告
生成时间: ${new Date().toLocaleString('zh-CN')}

数据概览:
- 总事件数: ${stats.totalEvents}
- 总作品数: ${stats.totalArtworks}
- 总视频生成数: ${stats.totalVideos}
- 总学习时间: ${Math.round(stats.totalLearningTime / 60000)}分钟
- 平均创作时间: ${(stats.averageCreationTime / 1000).toFixed(1)}秒
- 用户参与度分数: ${stats.userEngagementScore.toFixed(2)}

分析结果:
${exportData.analysis.commonPatterns.map(p => `• ${p}`).join('\n')}

此报告为演示版本，完整PDF导出功能将在后续版本中实现。
                    `;

                    const blob = new Blob([pdfContent], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `temporal-dialogue-statistics_${new Date().toISOString().split('T')[0]}.txt`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);

                    // 记录导出事件
                    research.recordEvent('data_exported', {
                      format: 'pdf_simulation',
                      dataSize: blob.size,
                      timestamp: new Date().toISOString()
                    });

                    alert('PDF导出功能演示：统计报告已保存为文本文件。完整PDF导出将在后续版本中实现。');
                  }}
                >
                  导出统计报告 (PDF)
                </button>
                <button
                  className="w-full px-4 py-3 border border-ink/20 text-ink rounded-lg font-medium hover:bg-ink/5 transition-colors"
                  onClick={() => {
                    const cases = research.getAllCases();
                    if (cases.length === 0) {
                      alert('暂无案例数据可导出');
                      return;
                    }

                    // 创建CSV内容
                    const headers = ['案例ID', '标题', '创建时间', '标签', '注释数', '反思数', '状态'];
                    const rows = cases.map(c => [
                      c.id,
                      c.title || '未命名',
                      new Date(c.createdAt).toLocaleString('zh-CN'),
                      c.tags?.join(';') || '',
                      c.annotations?.length || 0,
                      c.reflections?.length || 0,
                      c.creationProcess?.result?.artwork ? '已完成' : '进行中'
                    ]);

                    const csvContent = [
                      headers.join(','),
                      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
                    ].join('\n');

                    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `temporal-dialogue-cases_${new Date().toISOString().split('T')[0]}.csv`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);

                    // 记录导出事件
                    research.recordEvent('data_exported', {
                      format: 'csv',
                      dataSize: blob.size,
                      caseCount: cases.length,
                      timestamp: new Date().toISOString()
                    });
                  }}
                >
                  导出案例详情 (CSV)
                </button>
              </div>
            </div>
          </div>

          {/* 中间：案例列表 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-ink/10 p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-ink-dark">最近案例</h3>
                <div className="flex gap-2">
                  <button className="px-3 py-1 border border-ink/20 rounded text-sm hover:bg-ink/5">
                    全部
                  </button>
                  <button className="px-3 py-1 border border-ink/20 rounded text-sm hover:bg-ink/5">
                    已完成
                  </button>
                  <button className="px-3 py-1 border border-ink/20 rounded text-sm hover:bg-ink/5">
                    进行中
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {/* 案例项目示例 - 简化用于调试 */}
                <div className="p-4 border border-ink/10 rounded-lg">
                  <div>测试案例1</div>
                </div>
                <div className="p-4 border border-ink/10 rounded-lg">
                  <div>测试案例2</div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-ink/10">
                <button className="w-full px-4 py-3 border border-ink/20 rounded-lg text-ink hover:bg-ink/5 transition-colors">
                  加载更多案例...
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 数据可视化部分 */}
        <div className="mt-8">
          <div className="bg-white rounded-xl border border-ink/10 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-ink-dark mb-6">数据分析可视化</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 简单的图表占位 */}
              <div className="border border-ink/10 rounded-lg p-4">
                <h4 className="font-medium text-ink-dark mb-4">墨色浓度分布</h4>
                <div className="h-48 flex items-end gap-2">
                  {[25, 40, 55, 70, 85, 100].map((value, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full bg-mineral-green rounded-t"
                        style={{ height: `${value * 0.6}%` }}
                      ></div>
                      <span className="mt-2 text-xs text-ink/60">{value}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-ink/10 rounded-lg p-4">
                <h4 className="font-medium text-ink-dark mb-4">创作时间分布</h4>
                <div className="h-48 flex items-center justify-center">
                  <div className="relative w-32 h-32">
                    {/* 简单的饼图占位 */}
                    <div className="absolute inset-0 rounded-full border-8 border-mineral-green"></div>
                    <div className="absolute inset-0 rounded-full border-8 border-vermilion" style={{ clipPath: 'inset(0 50% 0 0)' }}></div>
                    <div className="absolute inset-0 rounded-full border-8 border-mineral-blue" style={{ clipPath: 'inset(0 0 50% 50%)' }}></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-ink-dark">8.2</div>
                        <div className="text-xs text-ink/60">平均分钟</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 使用说明 */}
        <div className="mt-8 bg-ink-light/30 rounded-xl border border-mineral-green/20 p-6">
          <h3 className="text-lg font-semibold text-ink-dark mb-4">研究者模式说明</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white/50 rounded-lg">
              <div className="text-2xl mb-2">📊</div>
              <h4 className="font-medium text-ink-dark mb-2">数据透明收集</h4>
              <p className="text-sm text-ink/60">用户在创作过程中的所有交互都被透明收集，用于设计研究分析。</p>
            </div>
            <div className="p-4 bg-white/50 rounded-lg">
              <div className="text-2xl mb-2">🔒</div>
              <h4 className="font-medium text-ink-dark mb-2">密码保护访问</h4>
              <p className="text-sm text-ink/60">研究者功能完全隐藏，普通用户无法访问，确保研究环境纯净。</p>
            </div>
            <div className="p-4 bg-white/50 rounded-lg">
              <div className="text-2xl mb-2">📈</div>
              <h4 className="font-medium text-ink-dark mb-2">实时分析展示</h4>
              <p className="text-sm text-ink/60">提供实时数据可视化和分析工具，支持设计决策和研究验证。</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}