"use client";

import { useState, useEffect } from 'react';
import Navigation from "@/components/navigation";
import ArtworkCard from "@/components/artwork-card";
import { useLocalStorage } from "@/lib/local-storage";

export default function ProfileClientPage() {
  const storage = useLocalStorage();
  const [progress, setProgress] = useState(storage.getProgress());
  const [artworks, setArtworks] = useState(storage.getArtworks());
  const [isExporting, setIsExporting] = useState(false);

  const badges = [
    { id: 1, name: '山水初心', icon: '🎯', earned: progress.badges.includes('山水初心') },
    { id: 2, name: '墨色掌握', icon: '🖌️', earned: progress.badges.includes('墨色掌握') },
    { id: 3, name: '构图大师', icon: '🎨', earned: progress.badges.includes('构图大师') },
    { id: 4, name: '意境表达', icon: '💭', earned: progress.badges.includes('意境表达') },
    { id: 5, name: '传统传承', icon: '📜', earned: progress.badges.includes('传统传承') },
    { id: 6, name: '创新融合', icon: '✨', earned: progress.badges.includes('创新融合') },
    { id: 7, name: '对话达人', icon: '💬', earned: progress.badges.includes('对话达人') },
    { id: 8, name: '创作达人', icon: '🎨', earned: progress.badges.includes('创作达人') },
    { id: 9, name: '时空旅者', icon: '⏳', earned: progress.badges.includes('时空旅者') },
    { id: 10, name: '大师认证', icon: '👑', earned: progress.badges.includes('大师认证') },
  ];

  const learningProgress = [
    { course: '山水画基础', progress: Math.min(100, (progress.completedLessons >= 1 ? 100 : 0)) },
    { course: '水墨技法', progress: Math.min(100, (progress.completedLessons >= 2 ? 100 : 0)) },
    { course: '构图原理', progress: Math.min(100, (progress.completedLessons >= 3 ? 100 : 0)) },
    { course: '色彩运用', progress: Math.min(100, (progress.completedLessons >= 4 ? 100 : 0)) },
    { course: '意境营造', progress: Math.min(100, (progress.completedLessons >= 5 ? 100 : 0)) },
  ];

  useEffect(() => {
    // 模拟一些未获得的徽章
    if (progress.createdWorks >= 3 && !progress.badges.includes('创作达人')) {
      const newProgress = storage.addBadge('创作达人');
      setProgress(newProgress);
    }

    if (progress.completedLessons >= 5 && !progress.badges.includes('大师认证')) {
      const newProgress = storage.addBadge('大师认证');
      setProgress(newProgress);
    }
  }, [progress]);

  const handleExportData = () => {
    setIsExporting(true);

    setTimeout(() => {
      const data = storage.exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `时空对话者学习数据_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
      alert('数据导出成功！');
    }, 1000);
  };

  const handleExportArtworks = () => {
    const artworksData = artworks.map(artwork => ({
      title: artwork.title,
      description: artwork.description,
      parameters: {
        inkDensity: artwork.inkDensity,
        brushSize: artwork.brushSize,
        composition: artwork.composition,
        strokeStyle: artwork.strokeStyle,
      },
      createdAt: artwork.createdAt,
    }));

    const data = {
      artworks: artworksData,
      exportedAt: new Date().toISOString(),
      totalArtworks: artworks.length,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `时空对话者作品集_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateReport = () => {
    const report = `
# 时空对话者学习报告
生成时间：${new Date().toLocaleString()}

## 学习概览
- 学习时长：${progress.learningTime}
- 完成课程：${progress.completedLessons}/${progress.totalLessons}
- 创作作品：${progress.createdWorks}幅
- 获得徽章：${progress.badges.length}个

## 课程进度
${learningProgress.map(item => `- ${item.course}: ${item.progress}%`).join('\n')}

## 已获徽章
${progress.badges.map(badge => `- ${badge}`).join('\n')}

## 作品统计
共创作 ${artworks.length} 幅水墨作品
平均墨色浓度：${artworks.reduce((sum, art) => sum + art.inkDensity, 0) / (artworks.length || 1)}%

## 学习建议
${progress.completedLessons < 3 ? '建议完成基础课程，掌握山水画基本原理。' :
  progress.createdWorks < 3 ? '建议多进行创作实践，体验不同参数组合。' :
  '继续保持学习热情，探索更深层的艺术表达。'}
    `.trim();

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `学习报告_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearData = () => {
    if (confirm('确定要清除所有数据吗？此操作不可撤销。')) {
      storage.clearAllData();
      setProgress(storage.getProgress());
      setArtworks([]);
      alert('数据已清除');
    }
  };

  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          const success = storage.importData(content);
          if (success) {
            setProgress(storage.getProgress());
            setArtworks(storage.getArtworks());
            alert('数据导入成功！');
          } else {
            alert('数据导入失败，请检查文件格式。');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ink-light via-white to-mineral-green/5">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        {/* 用户信息头部 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-8 shadow-lg mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* 用户头像 */}
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-vermilion to-mineral-green flex items-center justify-center">
              <div className="text-5xl text-white">👤</div>
            </div>

            {/* 用户信息 */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-serif font-bold text-ink-dark">时空学习者</h1>
              <p className="text-ink/60 mt-2">传统文化探索者 | 学习时长 {progress.learningTime}</p>
              <p className="mt-4 text-ink/70">
                "通过时空对话者平台，我不仅学习了山水画技法，更深刻理解了传统文化的精神内涵。"
              </p>

              {/* 数据统计 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="text-center p-4 bg-vermilion/5 rounded-xl">
                  <div className="text-2xl font-bold text-vermilion">{progress.completedLessons}/{progress.totalLessons}</div>
                  <div className="text-sm text-ink/70 mt-1">完成课程</div>
                </div>
                <div className="text-center p-4 bg-mineral-green/5 rounded-xl">
                  <div className="text-2xl font-bold text-mineral-green">{progress.createdWorks}</div>
                  <div className="text-sm text-ink/70 mt-1">创作作品</div>
                </div>
                <div className="text-center p-4 bg-mineral-blue/5 rounded-xl">
                  <div className="text-2xl font-bold text-mineral-blue">{progress.badges.length}</div>
                  <div className="text-sm text-ink/70 mt-1">获得徽章</div>
                </div>
                <div className="text-center p-4 bg-mineral-yellow/5 rounded-xl">
                  <div className="text-2xl font-bold text-mineral-yellow">{progress.learningTime}</div>
                  <div className="text-sm text-ink/70 mt-1">学习时长</div>
                </div>
              </div>
            </div>

            {/* 编辑资料按钮 */}
            <div className="flex flex-col gap-2">
              <button className="px-6 py-3 border border-ink/20 rounded-full font-medium hover:bg-ink/5 transition-colors">
                编辑资料
              </button>
              <button
                onClick={handleImportData}
                className="px-6 py-3 border border-ink/20 rounded-full font-medium hover:bg-ink/5 transition-colors"
              >
                导入数据
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：学习进度 */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6 mb-8">
              <h2 className="text-2xl font-serif font-bold text-ink-dark mb-6">学习进度</h2>
              <div className="space-y-6">
                {learningProgress.map((item, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-ink-dark">{item.course}</span>
                      <span className="text-sm font-semibold text-ink/70">{item.progress}%</span>
                    </div>
                    <div className="h-3 bg-ink/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-vermilion to-mineral-green rounded-full transition-all duration-700"
                        style={{ width: `${item.progress}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 作品集 */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-serif font-bold text-ink-dark">我的作品集</h2>
                <button
                  onClick={() => window.location.href = '/creation'}
                  className="px-4 py-2 bg-ink-dark text-white rounded-full text-sm font-medium hover:bg-ink transition-colors"
                >
                  新建作品
                </button>
              </div>

              {artworks.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🎨</div>
                  <h3 className="text-xl font-medium text-ink-dark mb-2">暂无作品</h3>
                  <p className="text-ink/60 mb-6">开始创作你的第一幅水墨作品吧！</p>
                  <button
                    onClick={() => window.location.href = '/creation'}
                    className="px-6 py-3 bg-gradient-to-r from-vermilion to-mineral-green text-white rounded-full font-medium hover:opacity-90 transition-opacity"
                  >
                    前往创作工作室
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {artworks.slice().reverse().map((artwork) => (
                    <div key={artwork.id} className="bg-ink/5 rounded-xl p-4">
                      <div className="h-40 bg-gradient-to-br from-ink/10 to-mineral-green/10 rounded-lg flex items-center justify-center mb-4">
                        <div className="text-4xl opacity-50">
                          {artwork.composition === 'mountain' ? '⛰️' :
                           artwork.composition === 'water' ? '💧' :
                           artwork.composition === 'tree' ? '🌲' : '☁️'}
                        </div>
                      </div>
                      <h3 className="font-semibold text-ink-dark truncate">{artwork.title}</h3>
                      <p className="text-xs text-ink/60 mt-1 truncate">{artwork.description}</p>
                      <div className="flex items-center justify-between mt-4">
                        <div className="text-xs text-ink/50">
                          {new Date(artwork.createdAt).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs">墨色: {artwork.inkDensity}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {artworks.length > 0 && (
                <div className="text-center mt-8">
                  <button
                    onClick={handleExportArtworks}
                    className="px-6 py-2 border border-ink/20 rounded-full font-medium hover:bg-ink/5 transition-colors"
                  >
                    导出全部作品
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 右侧：徽章墙 */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6 sticky top-24">
              <h2 className="text-2xl font-serif font-bold text-ink-dark mb-6">徽章墙</h2>
              <div className="grid grid-cols-3 gap-4">
                {badges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center p-4 ${badge.earned
                        ? 'bg-gradient-to-br from-vermilion/10 to-mineral-green/10 border border-vermilion/20'
                        : 'bg-ink/5 border border-ink/10 opacity-40'
                      }`}
                  >
                    <div className="text-3xl mb-2">{badge.icon}</div>
                    <div className={`text-xs text-center ${badge.earned ? 'font-medium' : 'text-ink/40'}`}>
                      {badge.name}
                    </div>
                    {!badge.earned && (
                      <div className="text-[10px] text-ink/30 mt-1">未获得</div>
                    )}
                  </div>
                ))}
              </div>

              {/* 成就总结 */}
              <div className="mt-8 p-4 bg-ink/5 rounded-xl">
                <h4 className="font-semibold text-ink-dark mb-3">成就总结</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-ink/60">已获得徽章</span>
                    <span className="font-medium">{badges.filter(b => b.earned).length}/{badges.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink/60">下一徽章进度</span>
                    <span className="font-medium">
                      {progress.createdWorks < 3 ? `还需创作${3 - progress.createdWorks}幅作品` : '已完成'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink/60">距离大师认证</span>
                    <span className="font-medium">
                      {progress.completedLessons < 5 ? `还需完成${5 - progress.completedLessons}门课程` : '已获得'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 学习建议 */}
              <div className="mt-8 p-4 bg-mineral-green/5 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">💡</div>
                  <div>
                    <h4 className="font-semibold text-ink-dark">学习建议</h4>
                    <p className="text-sm text-ink/70 mt-1">
                      {progress.completedLessons < 3
                        ? '建议完成基础课程，掌握山水画基本原理。'
                        : progress.createdWorks < 3
                        ? '建议多进行创作实践，体验不同参数组合。'
                        : '继续保持学习热情，探索更深层的艺术表达。'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 数据管理 */}
              <div className="mt-8">
                <h4 className="font-semibold text-ink-dark mb-3">数据管理</h4>
                <div className="space-y-2">
                  <button
                    onClick={handleExportData}
                    disabled={isExporting}
                    className="w-full py-2.5 border border-ink/20 rounded-lg text-sm hover:bg-ink/5 transition-colors disabled:opacity-50"
                  >
                    {isExporting ? '导出中...' : '导出学习数据'}
                  </button>
                  <button
                    onClick={handleGenerateReport}
                    className="w-full py-2.5 border border-ink/20 rounded-lg text-sm hover:bg-ink/5 transition-colors"
                  >
                    学习报告生成
                  </button>
                  <button
                    onClick={handleClearData}
                    className="w-full py-2.5 border border-red-200 rounded-lg text-sm hover:bg-red-50 transition-colors text-red-600"
                  >
                    清除所有数据
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}