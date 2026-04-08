"use client";

import Navigation from "@/components/navigation";
import { useState, useEffect } from 'react';
import { useLocalStorage } from "@/lib/local-storage";
import { mapCompositionIdToType, mapStrokeStyleIdToType } from "@/lib/utils";
import { libtvClientHelper as libtvClient, VideoGenerationParams, ErrorType } from "@/lib/libtv-client";
import { useResearchCollection } from "@/lib/research-collection";

export default function CreationClientPage() {
  const storage = useLocalStorage();
  const research = useResearchCollection();
  const [inkDensity, setInkDensity] = useState(50);
  const [brushSize, setBrushSize] = useState(2);
  const [composition, setComposition] = useState('mountain');
  const [strokeStyle, setStrokeStyle] = useState('cun');
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedArtworks, setSavedArtworks] = useState(storage.getArtworks());
  const [creationProcessId, setCreationProcessId] = useState<string | null>(null);

  // 初始化创作过程跟踪
  useEffect(() => {
    const processId = research.startCreationProcess(
      `artwork_${Date.now()}`,
      {
        inkDensity,
        brushSize,
        composition,
        strokeStyle,
        videoStyle,
        duration,
        motionStrength
      }
    );
    setCreationProcessId(processId);

    // 记录页面访问事件
    research.recordEvent('page_visited', {
      page: '/creation',
      action: 'enter_creation_page'
    });

    return () => {
      // 页面卸载时完成创作过程（如果还没完成）
      if (creationProcessId) {
        research.completeCreationProcess({ completed: false, reason: 'page_unload' });
      }
    };
  }, []);

  // 参数变化处理函数（记录研究数据）
  const handleInkDensityChange = (newValue: number) => {
    const oldValue = inkDensity;
    setInkDensity(newValue);
    research.addParameterChange('inkDensity', oldValue, newValue, 'user_adjustment');
  };

  const handleBrushSizeChange = (newValue: number) => {
    const oldValue = brushSize;
    setBrushSize(newValue);
    research.addParameterChange('brushSize', oldValue, newValue, 'user_adjustment');
  };

  const handleCompositionChange = (newValue: string) => {
    const oldValue = composition;
    setComposition(newValue);
    research.addParameterChange('composition', oldValue, newValue, 'user_adjustment');
  };

  const handleStrokeStyleChange = (newValue: string) => {
    const oldValue = strokeStyle;
    setStrokeStyle(newValue);
    research.addParameterChange('strokeStyle', oldValue, newValue, 'user_adjustment');
  };

  const handleVideoStyleChange = (newValue: typeof videoStyle) => {
    const oldValue = videoStyle;
    setVideoStyle(newValue);
    research.addParameterChange('videoStyle', oldValue, newValue, 'user_adjustment');
  };

  const handleDurationChange = (newValue: number) => {
    const oldValue = duration;
    setDuration(newValue);
    research.addParameterChange('duration', oldValue, newValue, 'user_adjustment');
  };

  const handleMotionStrengthChange = (newValue: number) => {
    const oldValue = motionStrength;
    setMotionStrength(newValue);
    research.addParameterChange('motionStrength', oldValue, newValue, 'user_adjustment');
  };
  // 视频生成状态
  const [videoStyle, setVideoStyle] = useState<'traditional_chinese_ink_wash' | 'flower_bird_ink_wash' | 'splash_ink_abstract'>('traditional_chinese_ink_wash');
  const [duration, setDuration] = useState(8);
  const [motionStrength, setMotionStrength] = useState(0.7);
  const [videoSessionId, setVideoSessionId] = useState<string | null>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoResult, setVideoResult] = useState<any>(null);
  const [videoError, setVideoError] = useState<{
    message: string;
    type?: ErrorType;
    isFallback?: boolean;
    originalError?: string;
    retryable?: boolean;
  } | null>(null);

  const inkDensities = [
    { name: '淡墨', value: 25, color: 'bg-gradient-to-r from-ink/30 to-ink/50' },
    { name: '中墨', value: 50, color: 'bg-gradient-to-r from-ink/50 to-ink/70' },
    { name: '浓墨', value: 75, color: 'bg-gradient-to-r from-ink/70 to-ink/90' },
    { name: '焦墨', value: 100, color: 'bg-gradient-to-r from-ink to-ink-dark' },
  ];

  // 视频风格选项
  const videoStyles = [
    { id: 'traditional_chinese_ink_wash' as const, name: '传统水墨', desc: '经典山水水墨风格' },
    { id: 'flower_bird_ink_wash' as const, name: '花鸟水墨', desc: '细腻花鸟画风格' },
    { id: 'splash_ink_abstract' as const, name: '泼墨抽象', desc: '现代泼墨艺术风格' },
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

  const handleGenerate = async () => {
    setIsGenerating(true);
    setVideoError(null);
    setVideoProgress(0);
    setVideoResult(null);

    // 记录视频生成开始事件
    research.addUserAction('generate', 'video_generation', {
      prompt: `生成${compositions.find(c => c.id === composition)?.name || '山水'}风格的水墨动画`,
      parameters: { inkDensity, brushSize, composition, strokeStyle, videoStyle, duration, motionStrength }
    });

    // 构建视频生成提示词
    const compositionName = compositions.find(c => c.id === composition)?.name || '山水';
    const brushName = brushSizes.find(b => b.value === brushSize)?.name || '中';
    const strokeName = strokeStyles.find(s => s.id === strokeStyle)?.name || '皴法';
    const styleName = videoStyles.find(s => s.id === videoStyle)?.name || '传统水墨';

    const prompt = `生成${compositionName}风格的水墨动画，墨色浓度${inkDensity}%，笔触${brushName}，笔法${strokeName}，风格${styleName}，运动强度${motionStrength}，时长${duration}秒`;

    // 构建视频生成参数
    const params: VideoGenerationParams = {
      prompt,
      style: videoStyle,
      duration,
      motionStrength,
      inkDensity: inkDensity / 100, // 转换为0-1范围
    };

    try {
      // 创建视频生成会话
      const result = await libtvClient.createVideoSession(params);

      if (!result.success) {
        throw new Error(result.error || '视频生成会话创建失败');
      }

      const sessionId = result.data?.sessionId;
      if (!sessionId) {
        throw new Error('未获取到会话ID');
      }

      setVideoSessionId(sessionId);
      console.log(`视频生成会话创建成功: ${sessionId}`);

      // 开始轮询进度
      const pollInterval = setInterval(async () => {
        try {
          const statusResult = await libtvClient.querySessionStatus(sessionId);

          if (statusResult.success && statusResult.data) {
            const status = statusResult.data;
            setVideoProgress(status.progress);

            if (status.status === 'completed' && status.videoResult) {
              clearInterval(pollInterval);
              setVideoResult(status.videoResult);
              setIsGenerating(false);

              // 保存作品记录
              const artwork = {
                title: `${compositionName}水墨动画`,
                description: `视频生成: ${prompt}`,
                inkDensity,
                brushSize,
                composition: mapCompositionIdToType(composition),
                strokeStyle: mapStrokeStyleIdToType(strokeStyle),
              };

              const savedArtwork = storage.saveArtwork(artwork);
              setSavedArtworks([...savedArtworks, savedArtwork]);
              storage.addCreatedWork();

              // 研究数据记录
              research.recordVideoGenerated(status.videoResult, sessionId);
              research.recordArtworkCreated(savedArtwork, creationProcessId || undefined);
              research.completeCreationProcess({
                success: true,
                artwork: savedArtwork,
                videoResult: status.videoResult,
                sessionId
              });

              // 徽章检查
              if (savedArtworks.length + 1 >= 3) {
                storage.addBadge('创作达人');
              }

              // 触发视频生成成就事件
              storage.triggerEvent('video_generation_completed');
            } else if (status.status === 'failed') {
              clearInterval(pollInterval);
              setVideoError({
                message: '视频生成失败，请重试',
                type: 'api_error',
                retryable: true,
              });
              setIsGenerating(false);
              // 记录视频生成失败事件
              research.completeCreationProcess({
                success: false,
                error: '视频生成失败',
                sessionId
              });
              research.recordEvent('error_occurred', {
                errorType: 'video_generation_failed',
                sessionId,
                status: 'failed'
              });
            }
          } else {
            clearInterval(pollInterval);
            setVideoError({
              message: ('error' in statusResult ? statusResult.error : undefined) || '查询会话状态失败',
              type: ('errorType' in statusResult ? statusResult.errorType : undefined) || 'api_error',
              retryable: true,
            });
            setIsGenerating(false);
          }
        } catch (error) {
          clearInterval(pollInterval);
          setVideoError({
            message: error instanceof Error ? error.message : '轮询过程中发生错误',
            type: 'unknown_error',
            retryable: true,
          });
          setIsGenerating(false);
        }
      }, 2000); // 每2秒轮询一次

      // 5分钟后超时
      setTimeout(() => {
        clearInterval(pollInterval);
        if (isGenerating) {
          setVideoError({
            message: '视频生成超时，请检查网络或重试',
            type: 'timeout_error',
            retryable: true,
          });
          setIsGenerating(false);
        }
      }, 5 * 60 * 1000);

    } catch (error) {
      setVideoError({
        message: error instanceof Error ? error.message : '未知错误',
        type: 'unknown_error',
        retryable: true,
      });
      setIsGenerating(false);
    }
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
    // 记录参数重置事件
    research.addUserAction('reset', 'all_parameters', { reason: 'manual_reset' });

    // 重置参数并记录变化
    handleInkDensityChange(50);
    handleBrushSizeChange(2);
    handleCompositionChange('mountain');
    handleStrokeStyleChange('cun');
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
                  onChange={(e) => handleInkDensityChange(parseInt(e.target.value))}
                  className="w-full h-2 bg-ink/20 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ink-dark"
                />
                <div className="grid grid-cols-4 gap-2">
                  {inkDensities.map((ink) => (
                    <button
                      key={ink.name}
                      className={`p-3 rounded-lg text-center ${ink.value === inkDensity ? 'border-2 border-ink-dark' : 'border border-ink/10'}`}
                      onClick={() => handleInkDensityChange(ink.value)}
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
                    onClick={() => handleBrushSizeChange(brush.value)}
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
                    onClick={() => handleCompositionChange(comp.id)}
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

            {/* 视频生成参数 */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
              <h3 className="text-xl font-semibold text-ink-dark mb-4">视频生成参数</h3>
              <div className="space-y-6">
                {/* 视频风格选择 */}
                <div>
                  <h4 className="text-sm font-medium text-ink-dark mb-3">视频风格</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {videoStyles.map((style) => (
                      <button
                        key={style.id}
                        className={`p-3 rounded-lg text-center ${videoStyle === style.id ? 'border-2 border-vermilion bg-vermilion/5' : 'border border-ink/10'}`}
                        onClick={() => handleVideoStyleChange(style.id)}
                      >
                        <div className="text-lg mb-1">
                          {style.id === 'traditional_chinese_ink_wash' ? '🏔️' :
                           style.id === 'flower_bird_ink_wash' ? '🌸' : '🎨'}
                        </div>
                        <div className="text-sm font-medium">{style.name}</div>
                        <div className="text-xs opacity-70 mt-1">{style.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 视频时长 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-ink-dark">视频时长</h4>
                    <span className="text-sm font-semibold">{duration}秒</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="15"
                    step="1"
                    value={duration}
                    onChange={(e) => handleDurationChange(parseInt(e.target.value))}
                    className="w-full h-2 bg-ink/20 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-vermilion"
                  />
                  <div className="flex justify-between text-xs text-ink/50 mt-1">
                    <span>3秒</span>
                    <span>15秒</span>
                  </div>
                </div>

                {/* 运动强度 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-ink-dark">运动强度</h4>
                    <span className="text-sm font-semibold">{Math.round(motionStrength * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={motionStrength}
                    onChange={(e) => handleMotionStrengthChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-ink/20 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-mineral-green"
                  />
                  <div className="flex justify-between text-xs text-ink/50 mt-1">
                    <span>柔和</span>
                    <span>强烈</span>
                  </div>
                </div>

                {/* 当前API模式 */}
                <div className="pt-4 border-t border-ink/10">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-ink/70">API模式</span>
                    <span className={`text-sm font-medium px-2 py-1 rounded ${libtvClient.getCurrentMode() === 'real' ? 'bg-mineral-green/20 text-mineral-green' : 'bg-ink/10 text-ink/70'}`}>
                      {libtvClient.getCurrentMode() === 'real' ? '真实API' : '模拟API'}
                    </span>
                  </div>
                </div>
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
                    <div className="text-center max-w-md">
                      <div className="relative w-32 h-32 mx-auto mb-6">
                        {/* 进度圆环 */}
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="45" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                          <circle
                            cx="50"
                            cy="50"
                            r="45"
                            stroke="#991b1b"
                            strokeWidth="8"
                            fill="none"
                            strokeLinecap="round"
                            strokeDasharray={`${videoProgress * 2.83} 283`}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-2xl font-bold text-vermilion">{videoProgress}%</span>
                        </div>
                      </div>
                      <p className="text-lg font-medium text-ink-dark">正在生成水墨动画视频...</p>
                      <p className="text-sm text-ink/60 mt-2">
                        {videoSessionId ? `会话ID: ${videoSessionId}` : '正在启动视频生成...'}
                      </p>
                      {videoError && (
                        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex items-start">
                            <div className="flex-shrink-0 text-red-500 mr-3 mt-0.5">⚠️</div>
                            <div className="flex-1">
                              <h4 className="font-medium text-red-800">生成过程中遇到问题</h4>
                              <p className="text-sm text-red-700 mt-1">{videoError.message}</p>

                              {videoError.type && (
                                <div className="mt-2 flex items-center text-xs">
                                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded">
                                    错误类型: {videoError.type}
                                  </span>
                                  {videoError.isFallback && (
                                    <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded">
                                      已自动降级到模拟模式
                                    </span>
                                  )}
                                </div>
                              )}

                              <div className="mt-3 flex flex-wrap gap-2">
                                {videoError.retryable && (
                                  <button
                                    onClick={handleGenerate}
                                    className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                                  >
                                    重试生成
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setVideoError(null);
                                    setIsGenerating(false);
                                  }}
                                  className="px-4 py-2 border border-red-300 text-red-700 text-sm rounded-lg hover:bg-red-50 transition-colors"
                                >
                                  取消
                                </button>
                                {libtvClient.getCurrentMode() === 'real' && (
                                  <button
                                    onClick={() => {
                                      libtvClient.setMode('mock');
                                      handleGenerate();
                                    }}
                                    className="px-4 py-2 border border-ink/20 text-ink/70 text-sm rounded-lg hover:bg-ink/5 transition-colors"
                                  >
                                    切换到模拟模式重试
                                  </button>
                                )}
                              </div>

                              {videoError.type === 'network_error' && (
                                <p className="text-xs text-red-600 mt-2">
                                  建议：检查网络连接，或稍后重试
                                </p>
                              )}
                              {videoError.type === 'authentication_error' && (
                                <p className="text-xs text-red-600 mt-2">
                                  建议：检查API密钥配置是否正确
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="mt-4 text-xs text-ink/50">
                        <p>使用{libtvClient.getCurrentMode() === 'real' ? '真实LibTV API' : '模拟API'}生成</p>
                      </div>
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

                {/* 视频结果展示 */}
                {videoResult && !isGenerating && (
                  <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-10">
                    <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-ink-dark">🎨 水墨动画生成完成！</h3>
                        <button
                          onClick={() => setVideoResult(null)}
                          className="text-ink/60 hover:text-ink"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4">
                        {/* 视频播放器 */}
                        {videoResult.videoUrl ? (
                          <div className="relative w-full h-full">
                            <video
                              className="w-full h-full object-cover"
                              controls
                              poster={videoResult.thumbnail}
                              preload="metadata"
                            >
                              <source src={videoResult.videoUrl} type="video/mp4" />
                              您的浏览器不支持视频播放
                            </video>
                            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-2 rounded-lg">
                              <p className="text-white text-sm font-medium">{videoResult.title}</p>
                              <p className="text-white/70 text-xs">时长: {videoResult.duration}秒 | 风格: {videoResult.style}</p>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-ink-dark to-vermilion/30">
                            <div className="text-center">
                              <div className="text-6xl mb-4">🎬</div>
                              <p className="text-white font-medium">{videoResult.title}</p>
                              <p className="text-white/70 text-sm mt-1">{videoResult.description}</p>
                              <p className="text-white/50 text-xs mt-2">时长: {videoResult.duration}秒 | 风格: {videoResult.style}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <button
                          className="py-3 bg-vermilion text-white rounded-lg font-medium hover:bg-vermilion/80 transition-colors"
                          onClick={() => {
                            if (videoResult.videoUrl) {
                              window.open(videoResult.videoUrl, '_blank');
                            } else {
                              alert(`视频URL不可用: ${videoResult.title}`);
                            }
                          }}
                        >
                          ▶️ 在新窗口播放
                        </button>
                        <button
                          className="py-3 border border-ink/20 rounded-lg font-medium hover:bg-ink/5 transition-colors"
                          onClick={() => {
                            if (videoResult.videoUrl) {
                              const a = document.createElement('a');
                              a.href = videoResult.videoUrl;
                              a.download = `${videoResult.title}.mp4`;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                            } else {
                              alert(`视频URL不可用，无法下载: ${videoResult.title}`);
                            }
                          }}
                        >
                          ⬇️ 下载视频
                        </button>
                      </div>

                      <div className="mt-4 text-sm text-ink/60">
                        <p>💡 提示: 视频已生成完毕，您可以在个人中心查看历史作品。</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 笔法选择 */}
              <div className="mt-8">
                <h3 className="text-xl font-semibold text-ink-dark mb-4">笔法风格</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {strokeStyles.map((stroke) => (
                    <button
                      key={stroke.id}
                      className={`p-4 rounded-xl text-center ${strokeStyle === stroke.id ? 'bg-ink-dark text-white' : 'bg-ink/5 hover:bg-ink/10'}`}
                      onClick={() => handleStrokeStyleChange(stroke.id)}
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
                      视频生成中...
                    </>
                  ) : (
                    <>
                      <span className="text-xl">🎬</span>
                      生成水墨动画视频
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
                    <h4 className="font-semibold text-ink-dark">视频生成提示</h4>
                    <p className="text-sm text-ink/70 mt-1">
                      尝试不同的水墨风格和运动强度，创作动态水墨动画。传统水墨讲究"意在笔先"，先构思意境再生成视频。
                      {libtvClient.getCurrentMode() === 'mock' && ' (当前使用模拟API进行演示)'}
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