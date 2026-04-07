"use client";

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
  const completionPercentage = (progress.completedLessons / progress.totalLessons) * 100;

  return (
    <div className="space-y-6">
      {/* 进度条 */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-ink/70">课程进度</span>
          <span className="text-sm font-semibold text-ink-dark">
            {progress.completedLessons} / {progress.totalLessons}
          </span>
        </div>
        <div className="h-3 bg-ink/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-vermilion to-mineral-green rounded-full transition-all duration-700"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
        <p className="text-xs text-ink/50 mt-2">
          完成全部课程解锁大师徽章
        </p>
      </div>

      {/* 数据统计 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-vermilion/5 p-4 rounded-xl">
          <div className="text-2xl font-bold text-vermilion">{progress.createdWorks}</div>
          <div className="text-sm text-ink/70 mt-1">创作作品</div>
        </div>
        <div className="bg-mineral-green/5 p-4 rounded-xl">
          <div className="text-2xl font-bold text-mineral-green">{progress.learningTime}</div>
          <div className="text-sm text-ink/70 mt-1">学习时长</div>
        </div>
      </div>

      {/* 徽章预览 */}
      <div>
        <h4 className="text-sm font-medium text-ink/70 mb-3">已获徽章</h4>
        <div className="flex gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-vermilion to-mineral-yellow flex items-center justify-center text-white">
            🎨
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-mineral-green to-mineral-blue flex items-center justify-center text-white">
            📚
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-mineral-blue to-stone-gray flex items-center justify-center text-white">
            🖌️
          </div>
          <div className="w-12 h-12 rounded-full bg-ink/10 flex items-center justify-center text-ink/30 border border-dashed border-ink/20">
            ?
          </div>
        </div>
        <p className="text-xs text-ink/50 mt-3">
          还有5个徽章待解锁
        </p>
      </div>

      {/* 继续学习按钮 */}
      <button className="w-full py-3 bg-gradient-to-r from-ink-dark to-vermilion text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
        继续学习之旅
      </button>
    </div>
  );
}