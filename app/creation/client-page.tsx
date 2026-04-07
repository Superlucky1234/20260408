"use client";

import Navigation from "@/components/navigation";
import { useState } from 'react';
import { useLocalStorage } from "@/lib/local-storage";

export default function CreationClientPage() {
  const storage = useLocalStorage();
  const [inkDensity, setInkDensity] = useState(50);
  const [brushSize, setBrushSize] = useState(2);
  const [composition, setComposition] = useState('mountain');
  const [strokeStyle, setStrokeStyle] = useState('cun');
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedArtworks, setSavedArtworks] = useState(storage.getArtworks());

  const inkDensities = [
    { name: '淡墨', value: 25, color: 'bg-gradient-to-r from-ink/30 to-ink/50' },
    { name: '中墨', value: 50, color: 'bg-gradient-to-r from-ink/50 to-ink/70' },
    { name: '浓墨', value: 75, color: 'bg-gradient-to-r from-ink/70 to-ink/90' },
    { name: '焦墨', value: 100, color: 'bg-gradient-to-r from-ink to-ink-dark' },
  ];

  const brushSizes = [
    { name: '小', value: 1, desc: '细致勾勒' },
    { name: '中', value: 2, desc: '一般描绘' },
    { name: '大', value: 3, desc: '泼墨渲染' },
  ];

  const compositions = [
    { id: 'mountain', name: '山景', desc: '以山为主体的构图' },
    { id: 'water', name: '水景', desc: '以水为主体的构图' },
    { id: 'tree', name: '林木', desc: '以树木为主体的构图' },
    { id: 'cloud', name: '云山', desc: '云雾缭绕的意境' },
  ];

  const strokeStyles = [
    { id: 'cun', name: '皴法', desc: '表现山石纹理' },
    { id: 'dian', name: '点法', desc: '表现树叶苔点' },
    { id: 'ran', name: '染法', desc: '色彩渲染过渡' },
    { id: 'ca', name: '擦法', desc: '干笔擦出质感' },
  ];

  const handleGenerate = () => {
    setIsGenerating(true);

    // 模拟生成过程
    setTimeout(() => {
      // 保存作品
      const artwork = {
        title: `${composition === 'mountain' ? '山景' :
                composition === 'water' ? '水景' :
                composition === 'tree' ? '林木' : '云山'}作品`,
        description: `墨色浓度: ${inkDensity}%, 笔触: ${brushSizes.find(b => b.value === brushSize)?.name}, 构图: ${compositions.find(c => c.id === composition)?.name}, 笔法: ${strokeStyles.find(s => s.id === strokeStyle)?.name}`,
        inkDensity,
        brushSize,
        composition,
        strokeStyle,
      };

      const savedArtwork = storage.saveArtwork(artwork);

      // 更新作品列表
      setSavedArtworks([...savedArtworks, savedArtwork]);

      // 更新进度
      storage.addCreatedWork();

      // 如果创作足够多的作品，获得徽章
      if (savedArtworks.length + 1 >= 3) {
        storage.addBadge('创作达人');
      }

      setIsGenerating(false);

      // 显示成功消息
      alert(`作品"${savedArtwork.title}"生成成功！已保存到个人中心。`);
    }, 2000);
  };

  const handleSaveAsTemplate = () => {
    const template = {
      inkDensity,
      brushSize,
      composition,
      strokeStyle,
    };

    localStorage.setItem('temporal-dialogue-template', JSON.stringify(template));
    alert('已保存为模板！下次创作时可加载此模板。');
  };

  const handleLoadTemplate = () => {
    const template = localStorage.getItem('temporal-dialogue-template');
    if (template) {
      try {
        const parsed = JSON.parse(template);
        setInkDensity(parsed.inkDensity || 50);
        setBrushSize(parsed.brushSize || 2);
        setComposition(parsed.composition || 'mountain');
        setStrokeStyle(parsed.strokeStyle || 'cun');
        alert('模板加载成功！');
      } catch {
        alert('模板加载失败');
      }
    } else {
      alert('未找到保存的模板');
    }
  };

  const handleReset = () => {
    setInkDensity(50);
    setBrushSize(2);
    setComposition('mountain');
    setStrokeStyle('cun');
  };

  const handleExportArtworks = () => {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `时空对话者作品集_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ink-light via-white to-mineral-green/5">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-serif font-bold text-ink-dark">水墨画创作工作室</h1>
          <p className="text-lg text-ink/70 mt-2">调节参数，创作属于你的数字水墨作品</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：参数控制面板 */}
          <div className="lg:col-span-1 space-y-8">
            {/* 墨色浓度 */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
              <h3 className="text-xl font-semibold text-ink-dark mb-4">墨色浓度</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-ink/70">当前浓度</span>
                  <span className="font-semibold">{inkDensity}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={inkDensity}
                  onChange={(e) => setInkDensity(parseInt(e.target.value))}
                  className="w-full h-2 bg-ink/20 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ink-dark"
                />
                <div className="grid grid-cols-4 gap-2">
                  {inkDensities.map((ink) => (
                    <button
                      key={ink.name}
                      className={`p-3 rounded-lg text-center ${ink.value === inkDensity ? 'border-2 border-ink-dark' : 'border border-ink/10'}`}
                      onClick={() => setInkDensity(ink.value)}
                    >
                      <div className={`w-full h-2 rounded-full ${ink.color} mb-2`}></div>
                      <div className="text-sm font-medium">{ink.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 笔触大小 */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
              <h3 className="text-xl font-semibold text-ink-dark mb-4">笔触大小</h3>
              <div className="grid grid-cols-3 gap-3">
                {brushSizes.map((brush) => (
                  <button
                    key={brush.name}
                    className={`p-4 rounded-xl text-center ${brush.value === brushSize ? 'bg-ink-dark text-white' : 'bg-ink/5 hover:bg-ink/10'}`}
                    onClick={() => setBrushSize(brush.value)}
                  >
                    <div className="text-2xl mb-2">
                      {brush.value === 1 ? '•' : brush.value === 2 ? '••' : '•••'}
                    </div>
                    <div className="font-medium">{brush.name}</div>
                    <div className="text-xs opacity-70">{brush.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 构图选择 */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
              <h3 className="text-xl font-semibold text-ink-dark mb-4">构图选择</h3>
              <div className="grid grid-cols-2 gap-3">
                {compositions.map((comp) => (
                  <button
                    key={comp.id}
                    className={`p-4 rounded-xl text-center ${composition === comp.id ? 'border-2 border-vermilion' : 'border border-ink/10'}`}
                    onClick={() => setComposition(comp.id)}
                  >
                    <div className="text-2xl mb-2">
                      {comp.id === 'mountain' ? '⛰️' :
                       comp.id === 'water' ? '💧' :
                       comp.id === 'tree' ? '🌲' : '☁️'}
                    </div>
                    <div className="font-medium">{comp.name}</div>
                    <div className="text-xs opacity-70">{comp.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 数据管理 */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
              <h3 className="text-xl font-semibold text-ink-dark mb-4">数据管理</h3>
              <div className="space-y-3">
                <button
                  onClick={handleSaveAsTemplate}
                  className="w-full py-3 border border-ink/20 rounded-xl font-medium hover:bg-ink/5 transition-colors"
                >
                  保存为模板
                </button>
                <button
                  onClick={handleLoadTemplate}
                  className="w-full py-3 border border-ink/20 rounded-xl font-medium hover:bg-ink/5 transition-colors"
                >
                  加载模板
                </button>
                <button
                  onClick={handleExportArtworks}
                  className="w-full py-3 border border-ink/20 rounded-xl font-medium hover:bg-ink/5 transition-colors"
                >
                  导出作品集
                </button>
                <div className="text-xs text-ink/50 text-center mt-2">
                  已保存 {savedArtworks.length} 幅作品
                </div>
              </div>
            </div>
          </div>

          {/* 中间：预览区域 */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6 h-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-serif font-bold text-ink-dark">作品预览</h2>
                <div className="text-sm text-ink/60">
                  实时参数调整预览
                </div>
              </div>

              {/* 画布区域 */}
              <div className="relative bg-[url('/textures/paper-texture.svg')] bg-cover rounded-xl border-2 border-ink/20 min-h-[400px] flex items-center justify-center overflow-hidden">
                {/* 动态水墨效果 */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    {/* 根据构图显示不同预览 */}
                    {composition === 'mountain' && (
                      <div className="text-6xl opacity-30">⛰️</div>
                    )}
                    {composition === 'water' && (
                      <div className="text-6xl opacity-30">💧</div>
                    )}
                    {composition === 'tree' && (
                      <div className="text-6xl opacity-30">🌲</div>
                    )}
                    {composition === 'cloud' && (
                      <div className="text-6xl opacity-30">☁️</div>
                    )}

                    {/* 墨色效果层 */}
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: `radial-gradient(circle, rgba(0,0,0,${inkDensity/100}) 0%, transparent 70%)`,
                        transform: `scale(${brushSize/2})`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* 生成状态 */}
                {isGenerating && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
                    <div className="text-center">
                      <div className="w-16 h-16 border-4 border-ink/20 border-t-ink-dark rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-lg font-medium text-ink-dark">正在生成水墨作品...</p>
                      <p className="text-sm text-ink/60 mt-2">AI正在根据您的参数创作</p>
                    </div>
                  </div>
                )}

                {/* 画布标签 */}
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full border border-ink/20">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-ink"></div>
                      <span className="text-sm">墨色: {inkDensity}%</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-vermilion"></div>
                      <span className="text-sm">笔触: {brushSizes.find(b => b.value === brushSize)?.name}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 笔法选择 */}
              <div className="mt-8">
                <h3 className="text-xl font-semibold text-ink-dark mb-4">笔法风格</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {strokeStyles.map((stroke) => (
                    <button
                      key={stroke.id}
                      className={`p-4 rounded-xl text-center ${strokeStyle === stroke.id ? 'bg-ink-dark text-white' : 'bg-ink/5 hover:bg-ink/10'}`}
                      onClick={() => setStrokeStyle(stroke.id)}
                    >
                      <div className="text-2xl mb-2">
                        {stroke.id === 'cun' ? '🗿' :
                         stroke.id === 'dian' ? '🔘' :
                         stroke.id === 'ran' ? '🎨' : '🖌️'}
                      </div>
                      <div className="font-medium">{stroke.name}</div>
                      <div className="text-xs opacity-70">{stroke.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <button
                  className="flex-1 py-4 bg-gradient-to-r from-ink-dark to-mineral-green text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-3"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      生成中...
                    </>
                  ) : (
                    <>
                      <span className="text-xl">🎨</span>
                      生成水墨作品
                    </>
                  )}
                </button>
                <button
                  className="flex-1 py-4 border border-ink/20 rounded-xl font-medium hover:bg-ink/5 transition-colors"
                  onClick={handleSaveAsTemplate}
                >
                  保存为模板
                </button>
                <button
                  className="flex-1 py-4 border border-ink/20 rounded-xl font-medium hover:bg-ink/5 transition-colors"
                  onClick={handleReset}
                >
                  重置参数
                </button>
              </div>

              {/* 提示信息 */}
              <div className="mt-6 p-4 bg-vermilion/5 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">💡</div>
                  <div>
                    <h4 className="font-semibold text-ink-dark">创作提示</h4>
                    <p className="text-sm text-ink/70 mt-1">
                      尝试不同的墨色浓度与笔触组合，感受水墨画的"干湿浓淡"变化。传统水墨讲究"意在笔先"，先构思意境再下笔。
                    </p>
                  </div>
                </div>
              </div>

              {/* 最近作品预览 */}
              {savedArtworks.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-semibold text-ink-dark mb-4">最近作品</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedArtworks.slice(-3).reverse().map((artwork) => (
                      <div key={artwork.id} className="bg-ink/5 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium truncate">{artwork.title}</h4>
                          <span className="text-xs text-ink/60">
                            {new Date(artwork.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-ink/60 truncate">{artwork.description}</p>
                        <div className="flex items-center gap-2 mt-3">
                          <span className="text-xs px-2 py-1 bg-ink/10 rounded">
                            墨色: {artwork.inkDensity}%
                          </span>
                          <span className="text-xs px-2 py-1 bg-ink/10 rounded">
                            笔触: {artwork.brushSize}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-center mt-4">
                    <button
                      onClick={() => window.location.href = '/profile'}
                      className="text-sm text-vermilion hover:underline"
                    >
                      查看全部作品 →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}