'use client';

import { useEffect, useState } from 'react';

interface Progress {
  completedLessons: number;
  totalLessons: number;
  createdWorks: number;
  learningTime: string;
}

interface ProgressDisplayProps {
  progress: Progress;
}

export default function ProgressDisplay({ progress }: ProgressDisplayProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const progressPercentage = (progress.completedLessons / progress.totalLessons) * 100;

  useEffect(() => {
    // 动画效果
    const timer = setTimeout(() => {
      setAnimatedProgress(progressPercentage);
    }, 300);
    return () => clearTimeout(timer);
  }, [progressPercentage]);

  return (
    <div className="space-y-6">
      {/* 进度条 */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <h4 className="font-medium text-ink-dark">课程进度</h4>
          <span className="text-vermilion font-bold">{progress.completedLessons}/{progress.totalLessons}</span>
        </div>
        <div className="h-3 bg-ink/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-vermilion to-mineral-green rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${animatedProgress}%` }}
          />
        </div>
        <div className="flex justify-between text-sm text-ink/60 mt-1">
          <span>0%</span>
          <span>{Math.round(progressPercentage)}%</span>
          <span>100%</span>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-vermilion/5 to-vermilion/10 p-4 rounded-xl border border-vermilion/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-vermilion/20 flex items-center justify-center">
              <span className="text-vermilion text-xl">📚</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-ink-dark">{progress.completedLessons}</p>
              <p className="text-sm text-ink/60">完成课程</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-mineral-green/5 to-mineral-green/10 p-4 rounded-xl border border-mineral-green/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-mineral-green/20 flex items-center justify-center">
              <span className="text-mineral-green text-xl">🎨</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-ink-dark">{progress.createdWorks}</p>
              <p className="text-sm text-ink/60">创作作品</p>
            </div>
          </div>
        </div>
      </div>

      {/* 学习时间 */}
      <div className="bg-gradient-to-br from-mineral-blue/5 to-mineral-blue/10 p-4 rounded-xl border border-mineral-blue/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-mineral-blue/20 flex items-center justify-center">
              <span className="text-mineral-blue text-xl">⏱️</span>
            </div>
            <div>
              <p className="text-lg font-bold text-ink-dark">{progress.learningTime}</p>
              <p className="text-sm text-ink/60">累计学习时间</p>
            </div>
          </div>
          <button className="text-sm px-3 py-1 rounded-full border border-mineral-blue/30 text-mineral-blue hover:bg-mineral-blue/10 transition-colors">
            详情
          </button>
        </div>
      </div>

      {/* 进度提示 */}
      <div className="bg-ink/5 p-4 rounded-xl">
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-vermilion/20 flex items-center justify-center flex-shrink-0">
            <span className="text-vermilion text-sm">💡</span>
          </div>
          <div>
            <p className="text-sm font-medium text-ink-dark mb-1">学习建议</p>
            <p className="text-xs text-ink/60">
              {progress.completedLessons < 3
                ? '完成基础山水画课程，解锁更多创作工具。'
                : progress.completedLessons < 6
                ? '继续学习构图技巧，尝试创作完整作品。'
                : '深入学习色彩运用，探索个人艺术风格。'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}