export default function UserHomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-stone-100">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-stone-800 mb-4">
            时空对话者
          </h1>
          <p className="text-xl text-stone-600">
            探索中国传统艺术，体验水墨创作的魅力
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* 学习地图卡片 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-stone-200">
            <h2 className="text-2xl font-bold text-stone-800 mb-4">📚 学习地图</h2>
            <p className="text-stone-600 mb-4">
              跟随黄公望的足迹，学习传统水墨技法。完成课程解锁新技能。
            </p>
            <button className="w-full bg-amber-500 hover:bg-amber-600 text-white font-medium py-3 rounded-lg transition-colors">
              开始学习之旅
            </button>
          </div>

          {/* 水墨创作卡片 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-stone-200">
            <h2 className="text-2xl font-bold text-stone-800 mb-4">🎨 水墨创作</h2>
            <p className="text-stone-600 mb-4">
              使用AI生成水墨风格动画视频。调整参数，创造属于你的艺术作品。
            </p>
            <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-3 rounded-lg transition-colors">
              开始创作
            </button>
          </div>

          {/* 个人中心卡片 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-stone-200">
            <h2 className="text-2xl font-bold text-stone-800 mb-4">🏆 我的进度</h2>
            <p className="text-stone-600 mb-4">
              查看学习成就，跟踪进度，解锁徽章和奖励。
            </p>
            <button className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-3 rounded-lg transition-colors">
              查看进度
            </button>
          </div>
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center space-x-4 bg-white/50 backdrop-blur-sm rounded-full px-8 py-4 border border-stone-200">
            <span className="text-stone-600">研究模式入口已隐藏</span>
            <span className="text-xs bg-stone-100 text-stone-500 px-3 py-1 rounded-full">
              长按Logo 5秒访问
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}