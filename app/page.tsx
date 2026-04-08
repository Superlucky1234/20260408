import { useMemo } from 'react';
import Navigation from "@/components/navigation";
import MapLandmark from "@/components/map-landmark";
import ProgressDisplay from "@/components/progress-display";
import {
  PageTransition,
  GradientBorderCard,
  HoverCard,
  EnhancedProgressBar,
  InteractiveFeedback,
  Tooltip,
  InkSpreadAnimation
} from "@/components/ui-optimizations";
import { LandmarkData, ProgressData } from "@/lib/types";

export default function Home() {
  const landmarks = useMemo<LandmarkData[]>(() => [
    { id: 1, title: "山水画", description: "与黄公望对话，学习山水画哲学", x: "25%", y: "30%", color: "bg-vermilion", link: "/dialogue" },
    { id: 2, title: "水墨创作", description: "参数化水墨画创作体验", x: "60%", y: "50%", color: "bg-mineral-green", link: "/creation" },
    { id: 3, title: "文人画", description: "了解文人画的精神内涵", x: "40%", y: "70%", color: "bg-mineral-blue", link: "/dialogue?topic=literati" },
    { id: 4, title: "书法", description: "传统书法艺术入门", x: "75%", y: "30%", color: "bg-mineral-yellow", link: "/dialogue?topic=calligraphy" },
    { id: 5, title: "个人中心", description: "查看学习进度与作品集", x: "10%", y: "50%", color: "bg-stone-gray", link: "/profile" },
  ], []);

  const progress = useMemo<ProgressData>(() => ({
    completedLessons: 3,
    totalLessons: 8,
    createdWorks: 5,
    learningTime: "12小时",
  }), []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-ink-light/90 via-mineral-green/10 to-mineral-blue/5">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <PageTransition>
          <div className="text-center mb-12 animate-fade-in">
            <div className="relative inline-block">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-4 text-gradient brush-stroke" data-text="时空对话者">
                时空对话者
              </h1>
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-vermilion to-mineral-green rounded-full"></div>
            </div>
            <p className="text-lg md:text-xl text-ink/70 max-w-2xl mx-auto mt-6 animate-slide-up">
              穿越时空，与黄公望对话，学习中国传统山水画，创作属于你的水墨作品
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <InteractiveFeedback feedback="both">
                <button className="px-8 py-3 bg-gradient-to-r from-ink-dark to-vermilion text-white rounded-full font-medium hover:shadow-lg transition-shadow focus-visible-ring">
                  开始探索
                </button>
              </InteractiveFeedback>
              <Tooltip text="查看完整学习流程">
                <InteractiveFeedback feedback="both">
                  <button className="px-8 py-3 border border-ink/20 rounded-full font-medium hover:bg-ink/5 transition-colors focus-visible-ring">
                    学习指南
                  </button>
                </InteractiveFeedback>
              </Tooltip>
            </div>
          </div>
        </PageTransition>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧进度面板 */}
          <div className="lg:col-span-1">
            <div className="bg-ink-light/30 backdrop-blur-sm rounded-2xl border border-mineral-green/20 p-6 shadow-lg">
              <h2 className="text-2xl font-serif font-semibold text-ink-dark mb-6">学习进度</h2>
              <ProgressDisplay progress={progress} />

              <div className="mt-8">
                <h3 className="text-xl font-semibold text-ink-dark mb-4">近期成就</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-vermilion/10 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-vermilion flex items-center justify-center text-white">🎨</div>
                    <div>
                      <p className="font-medium">完成山水画基础课程</p>
                      <p className="text-sm text-ink/60">2天前</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-mineral-green/10 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-mineral-green flex items-center justify-center text-white">🖌️</div>
                    <div>
                      <p className="font-medium">创作第一幅水墨作品</p>
                      <p className="text-sm text-ink/60">1周前</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 中间地图区域 */}
          <div className="lg:col-span-2">
            <div className="relative bg-[url('/textures/paper-texture.svg')] bg-cover rounded-2xl border-2 border-mineral-green/30 p-8 min-h-[500px] shadow-xl">
              {/* 地图轮廓 */}
              <div className="absolute inset-4 border border-ink/30 rounded-lg"></div>

              {/* 地标点 */}
              {landmarks.map((landmark) => (
                <MapLandmark key={landmark.id} landmark={landmark} />
              ))}

              {/* 地图标题 */}
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                <div className="bg-ink-light/40 backdrop-blur-sm px-6 py-2 rounded-full border border-mineral-green/30">
                  <h3 className="text-xl font-serif font-bold text-ink-dark">中国传统艺术时空地图</h3>
                </div>
              </div>

              {/* 地图图例 */}
              <div className="absolute bottom-4 right-4 bg-ink-light/40 backdrop-blur-sm p-4 rounded-lg border border-mineral-green/30">
                <h4 className="font-semibold text-ink-dark mb-2">图例</h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-vermilion"></div>
                    <span className="text-sm">对话学习</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-mineral-green"></div>
                    <span className="text-sm">创作体验</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-mineral-blue"></div>
                    <span className="text-sm">文化探索</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 快速指引 */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-ink-light/30 p-5 rounded-xl border border-mineral-green/20 text-center">
                <div className="text-3xl mb-3">🗺️</div>
                <h4 className="font-semibold text-ink-dark mb-2">探索地图</h4>
                <p className="text-sm text-ink/60">点击地标开始学习旅程</p>
              </div>
              <div className="bg-ink-light/30 p-5 rounded-xl border border-mineral-green/20 text-center">
                <div className="text-3xl mb-3">💬</div>
                <h4 className="font-semibold text-ink-dark mb-2">对话学习</h4>
                <p className="text-sm text-ink/60">与历史艺术家深度对话</p>
              </div>
              <div className="bg-ink-light/30 p-5 rounded-xl border border-mineral-green/20 text-center">
                <div className="text-3xl mb-3">🎨</div>
                <h4 className="font-semibold text-ink-dark mb-2">创作表达</h4>
                <p className="text-sm text-ink/60">用现代工具创作传统艺术</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
