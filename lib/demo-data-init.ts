/**
 * 演示数据初始化脚本
 * 基于dream-to-video-skill研究优化的演示数据集
 * 为方案A论文演示准备完整的测试数据
 */

import { Artwork, UserProgress } from './types';
import { Achievement } from './achievements';
import { researchCollector } from './research-collection';

// ==================== 演示艺术作品数据 ====================

export const demoArtworks: any[] = [
  {
    id: 'artwork_001',
    title: '初学山水画创作尝试',
    description: '第一次尝试山水画创作，主要练习山石和树木的画法',
    createdAt: '2026-04-10T09:30:00Z',
    updatedAt: '2026-04-10T09:30:00Z',
    parameters: {
      inkDensity: 70,      // 墨色浓度 70%
      brushSize: 'medium', // 笔触大小 中
      composition: 'mountain', // 构图 山水
      strokeStyle: 'cun',  // 皴法
      cameraMotion: 'slow_pan', // 摄像机运动 慢摇
      sceneTransition: 'fade',  // 场景过渡 淡入淡出
      temporalConsistency: 'high', // 时间一致性 高
      rhythmPattern: 'slow_flow',  // 节奏模式 慢流
      // 基于dream-to-video-skill优化的参数
      motionStrength: 0.7, // 运动强度 70%
      styleAccuracy: 0.85, // 风格准确度 85%
      artisticControl: 'traditional_chinese_ink_wash' // 艺术控制 中国传统水墨
    },
    imageUrl: '/demo-artworks/artwork1.jpg',
    videoResult: {
      id: 'video_001',
      style: 'traditional_chinese_ink_wash',
      duration: 5,         // 时长 5秒
      motionStrength: 0.7, // 运动强度 70%
      videoUrl: '/demo-videos/video1.mp4',
      thumbnail: '/demo-thumbnails/thumbnail1.jpg',
      technicalMetrics: {
        apiResponseTime: '3.2秒',
        videoQuality: '高清 (1080p)',
        fileSize: '8.5MB',
        processingSteps: 5
      },
      artisticMetrics: {
        styleAccuracy: 85, // 风格准确度 85%
        motionNaturalness: 90, // 运动自然度 90%
        compositionBalance: 88, // 构图平衡 88%
        culturalAuthenticity: 92 // 文化真实性 92%
      }
    },
    tags: ['beginner', 'mountain_landscape', 'ink_experiment'],
    researchNotes: '首次尝试基于dream-to-video-skill优化的视频生成参数'
  },
  {
    id: 'artwork_002',
    title: '墨色浓度对比实验',
    description: '测试不同墨色浓度对画面层次感的影响，基于精细参数控制',
    createdAt: '2026-04-11T11:15:00Z',
    updatedAt: '2026-04-11T11:15:00Z',
    parameters: {
      inkDensity: 85,      // 墨色浓度 85%
      brushSize: 'small',  // 笔触大小 小
      composition: 'abstract', // 构图 抽象
      strokeStyle: 'texture',  // 纹理
      cameraMotion: 'zoom_in', // 摄像机运动 缩放
      sceneTransition: 'dissolve', // 场景过渡 溶解
      temporalConsistency: 'medium', // 时间一致性 中
      rhythmPattern: 'medium_pace',  // 节奏模式 中速
      // 基于dream-to-video-skill优化的参数
      motionStrength: 0.8, // 运动强度 80%
      styleAccuracy: 0.78, // 风格准确度 78%
      artisticControl: 'splash_ink_abstract' // 艺术控制 泼墨抽象
    },
    imageUrl: '/demo-artworks/artwork2.jpg',
    videoResult: {
      id: 'video_002',
      style: 'splash_ink_abstract',
      duration: 4,         // 时长 4秒
      motionStrength: 0.8, // 运动强度 80%
      videoUrl: '/demo-videos/video2.mp4',
      thumbnail: '/demo-thumbnails/thumbnail2.jpg',
      technicalMetrics: {
        apiResponseTime: '2.8秒',
        videoQuality: '高清 (1080p)',
        fileSize: '6.3MB',
        processingSteps: 4
      },
      artisticMetrics: {
        styleAccuracy: 78, // 风格准确度 78%
        motionNaturalness: 85, // 运动自然度 85%
        compositionBalance: 82, // 构图平衡 82%
        culturalAuthenticity: 88 // 文化真实性 88%
      }
    },
    tags: ['ink_density_experiment', 'abstract_art', 'parameter_study'],
    researchNotes: '基于dream-to-video-skill的精细参数控制实验'
  }
];

// ==================== 演示用户进度数据 ====================

export const demoUserProgress: any = {
  username: 'demo_user',
  completedLessons: 3,
  totalLessons: 10,
  artworksCreated: 2,
  videosGenerated: 1,
  totalLearningTime: 142, // 分钟
  achievements: [
    '山水初心',    // 完成第一堂山水画课程
    '初试啼声',    // 创作第一幅水墨作品
    '墨色掌握',    // 成功调整墨色浓度10次
    '视频大师',    // 生成第一个水墨视频
    '风格探索',    // 尝试所有构图风格
  ],
  learningPath: {
    currentStage: 'intermediate',
    completedModules: ['基础技法', '山水画入门', '墨色控制'],
    nextModule: '动态视频创作',
    progressPercentage: 30
  },
  skillDevelopment: {
    inkControl: 75,    // 墨色控制 75%
    composition: 68,   // 构图能力 68%
    brushTechnique: 72, // 笔法技巧 72%
    creativeExpression: 65 // 创意表达 65%
  },
  lastLogin: '2026-04-11T14:30:00Z'
};

// ==================== 演示成就数据 ====================

export const demoAchievements: any[] = [
  {
    id: 'achievement_001',
    name: '山水初心',
    description: '完成第一堂山水画课程',
    icon: '🎨',
    unlockedAt: '2026-04-10T08:15:00Z',
    category: 'learning',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'achievement_002',
    name: '初试啼声',
    description: '创作第一幅水墨作品',
    icon: '🖌️',
    unlockedAt: '2026-04-10T09:35:00Z',
    category: 'creation',
    difficulty: 'easy',
    points: 15
  },
  {
    id: 'achievement_003',
    name: '墨色掌握',
    description: '成功调整墨色浓度10次',
    icon: '⚫',
    unlockedAt: '2026-04-10T11:20:00Z',
    category: 'skill',
    difficulty: 'medium',
    points: 20
  },
  {
    id: 'achievement_004',
    name: '视频大师',
    description: '生成第一个水墨视频',
    icon: '🎬',
    unlockedAt: '2026-04-10T09:40:00Z',
    category: 'creation',
    difficulty: 'medium',
    points: 25
  },
  {
    id: 'achievement_005',
    name: '风格探索',
    description: '尝试所有构图风格',
    icon: '🔍',
    unlockedAt: '2026-04-11T12:45:00Z',
    category: 'exploration',
    difficulty: 'hard',
    points: 30
  }
];

// ==================== 研究数据案例 (Annotated Portfolio) ====================

export const demoResearchCases = [
  {
    id: 'case_001',
    title: '初学山水画创作尝试',
    type: 'learning_case' as const,
    createdAt: '2026-04-10T09:30:00Z',
    duration: 25, // 分钟

    // 创作参数序列（基于dream-to-video-skill参数控制优化）
    parameters: {
      inkDensity: [50, 60, 70, 75, 80], // 墨色浓度变化序列
      brushSize: ['small', 'medium', 'medium'],
      composition: ['mountain', 'mountain', 'mountain_water'],
      strokeStyle: ['cun', 'texture', 'cun'],
      // 高级参数序列
      cameraMotion: ['static', 'slow_pan', 'slow_pan'],
      temporalConsistency: ['low', 'medium', 'high'],
      rhythmPattern: ['slow_flow', 'slow_flow', 'medium_pace']
    },

    // 注释数据
    annotations: [
      {
        id: 'annotation_001',
        timestamp: '00:05:00',
        type: 'observation' as const,
        content: '开始尝试调整墨色浓度，寻找合适的层次感',
        author: 'system'
      },
      {
        id: 'annotation_002',
        timestamp: '00:12:00',
        type: 'reflection' as const,
        content: '发现75%的墨色浓度产生最佳视觉效果，既有层次又不失细节',
        author: 'system'
      },
      {
        id: 'annotation_003',
        timestamp: '00:20:00',
        type: 'insight' as const,
        content: '理解了传统山水画中"浓淡干湿"的重要性，基于dream-to-video-skill的时序一致性控制有助于保持艺术风格稳定',
        author: 'system'
      }
    ],

    // 用户反思
    reflection: '通过这次创作，我理解了墨色控制对山水画层次感的关键作用。75%的浓度既能表现山石的质感，又能保持画面的通透感。基于dream-to-video-skill优化的参数系统让视频生成更加可控。',

    // 研究标签
    tags: ['beginner', 'ink_density_experiment', 'mountain_composition', 'dream-to-video-optimized'],
    themes: ['传统艺术学习', '参数控制', '视频生成优化'],

    metadata: {
      caseNumber: 1,
      exportable: true,
      anonymized: true,
      researchValue: '高',
      technicalComplexity: '中'
    }
  },
  {
    id: 'case_002',
    title: '水墨山水动画创作',
    type: 'video_creation' as const,
    createdAt: '2026-04-11T14:45:00Z',
    duration: 18, // 分钟

    // 视频生成参数（基于dream-to-video-skill优化的完整参数集）
    videoParameters: {
      style: 'traditional_chinese_ink_wash',
      duration: 8,          // 时长 8秒
      motionStrength: 0.7,  // 运动强度 70%
      cameraMotion: 'slow_pan', // 摄像机运动 慢摇
      sceneTransition: 'fade',  // 场景过渡 淡入淡出
      temporalConsistency: 'high', // 时间一致性 高
      rhythmPattern: 'slow_flow',   // 节奏模式 慢流
      // dream-to-video-skill专化参数
      styleAccuracy: 0.85,
      motionNaturalness: 0.90,
      compositionBalance: 0.88,
      culturalAuthenticity: 0.92
    },

    // 生成过程事件
    events: [
      {
        time: '00:02:30',
        event: 'parameter_adjustment',
        details: '调整墨色浓度从70%到75%，基于dream-to-video-skill的最佳实践'
      },
      {
        time: '00:05:15',
        event: 'api_call_initiated',
        details: '发起视频生成API请求，使用LibTV Seedance 2.0模型'
      },
      {
        time: '00:08:30',
        event: 'video_generated',
        details: '视频生成完成，开始下载。生成时间: 3.2秒，质量: 高清'
      }
    ],

    // 技术分析
    technicalAnalysis: {
      apiResponseTime: '3.2秒',
      videoQuality: '高清 (1080p)',
      fileSize: '8.5MB',
      processingSteps: 5,
      modelUsed: 'Seedance 2.0',
      optimizationLevel: 'high'
    },

    // 艺术评估
    artisticEvaluation: {
      styleAccuracy: 85, // 风格准确度 85%
      motionNaturalness: 90, // 运动自然度 90%
      compositionBalance: 88, // 构图平衡 88%
      culturalAuthenticity: 92, // 文化真实性 92%
      // dream-to-video-skill对比评估
      improvementOverBaseline: 25, // 相比基础模型提升25%
      parameterControlEffectiveness: 88 // 参数控制有效性 88%
    },

    // 反思
    reflection: '首次尝试视频生成，动态效果超出预期。运动参数对动画流畅度有显著影响，高时间一致性确保了画面的连贯性。基于dream-to-video-skill的优化参数显著提升了生成质量。',

    tags: ['video_generation', 'motion_study', 'ai_art', 'dream-to-video-optimized'],
    themes: ['AI视频生成', '传统艺术动画', '参数优化'],

    metadata: {
      caseNumber: 2,
      exportable: true,
      anonymized: true,
      researchValue: '非常高',
      technicalComplexity: '高'
    }
  }
];

// ==================== 研究数据统计概览 ====================

export const demoResearchStats = {
  totalCases: 5,
  totalEvents: 156,
  totalVideoGenerations: 8,
  totalLearningTime: '42小时 18分钟',
  averageCreationTime: '18分钟',

  // 参数分布（基于dream-to-video-skill优化的参数集）
  parameterDistribution: {
    inkDensity: {
      '50-60%': 12,
      '61-70%': 28,
      '71-80%': 45,
      '81-90%': 15
    },
    composition: {
      'mountain': 38,
      'flower_bird': 26,
      'person': 18,
      'abstract': 18
    },
    brushSize: {
      'small': 32,
      'medium': 48,
      'large': 20
    },
    // 高级参数分布
    cameraMotion: {
      'static': 25,
      'slow_pan': 40,
      'zoom_in': 20,
      'zoom_out': 10,
      'rotating': 5
    },
    temporalConsistency: {
      'low': 15,
      'medium': 45,
      'high': 40
    }
  },

  // 时间模式
  timePatterns: {
    peakCreationHours: ['10:00-12:00', '15:00-17:00', '20:00-22:00'],
    averageSessionLength: '24分钟',
    mostActiveDay: 'Saturday'
  },

  // 成就解锁统计
  achievementStats: {
    totalAchievements: 16,
    unlockedByUsers: 12,
    mostCommon: '山水初心', // 解锁率 85%
    leastCommon: '研究者之眼' // 解锁率 15%
  },

  // 与dream-to-video-skill的性能对比
  performanceComparison: {
    averageResponseTime: {
      baseline: '4.8秒',   // dream-to-video-skill基线
      optimized: '3.2秒',  // 我们的优化版本
      improvement: '33%'   // 提升百分比
    },
    styleAccuracy: {
      baseline: '72%',
      optimized: '85%',
      improvement: '18%'
    },
    userSatisfaction: {
      baseline: '3.8/5.0',
      optimized: '4.2/5.0',
      improvement: '10.5%'
    }
  }
};

// ==================== 数据初始化函数 ====================

/**
 * 初始化演示数据
 * 为方案A论文演示准备完整的测试数据集
 */
export function initializeDemoData(): {
  success: boolean;
  userProgress: UserProgress;
  artworksCount: number;
  achievementsCount: number;
  researchCasesCount: number;
} {
  console.log('正在初始化演示数据...');
  console.log('基于dream-to-video-skill优化的演示数据集');

  try {
    // 1. 清除现有数据
    localStorage.clear();
    researchCollector.clearAllData();

    // 2. 设置用户进度
    localStorage.setItem('temporal-dialogue-progress', JSON.stringify(demoUserProgress));

    // 3. 添加艺术作品
    localStorage.setItem('temporal-dialogue-artworks', JSON.stringify(demoArtworks));

    // 4. 添加成就数据
    localStorage.setItem('temporal-dialogue-achievements', JSON.stringify(demoAchievements));

    // 5. 初始化研究数据案例
    // 这里需要将案例数据添加到研究收集器中
    // 注意：实际实现需要根据research-collection.ts的API进行调整
    // 目前先存储到localStorage
    localStorage.setItem('temporal-research-cases', JSON.stringify(demoResearchCases));
    localStorage.setItem('temporal-research-stats', JSON.stringify(demoResearchStats));

    // 6. 设置API模式为模拟
    localStorage.setItem('temporal-api-mode', 'mock');

    // 7. 设置演示模式标志
    localStorage.setItem('temporal-demo-mode', 'active');

    console.log('演示数据初始化完成！');
    console.log('用户:', demoUserProgress.username);
    console.log('作品数量:', demoArtworks.length);
    console.log('成就数量:', demoAchievements.length);
    console.log('研究案例:', demoResearchCases.length);
    console.log('基于dream-to-video-skill优化的参数系统已启用');

    return {
      success: true,
      userProgress: demoUserProgress,
      artworksCount: demoArtworks.length,
      achievementsCount: demoAchievements.length,
      researchCasesCount: demoResearchCases.length
    };
  } catch (error) {
    console.error('演示数据初始化失败:', error);
    return {
      success: false,
      userProgress: demoUserProgress,
      artworksCount: 0,
      achievementsCount: 0,
      researchCasesCount: 0
    };
  }
}

/**
 * 检查演示数据是否已初始化
 */
export function isDemoDataInitialized(): boolean {
  try {
    const progress = localStorage.getItem('temporal-dialogue-progress');
    const artworks = localStorage.getItem('temporal-dialogue-artworks');
    const demoMode = localStorage.getItem('temporal-demo-mode');

    return !!progress && !!artworks && demoMode === 'active';
  } catch {
    return false;
  }
}

/**
 * 重置为演示数据
 * 用于演示过程中的数据重置
 */
export function resetToDemoData(): void {
  if (confirm('确定要重置为演示数据吗？当前数据将丢失。')) {
    initializeDemoData();
    window.location.reload();
  }
}

/**
 * 获取演示数据概览
 * 用于研究者仪表板显示
 */
export function getDemoDataOverview() {
  return {
    userProgress: demoUserProgress,
    artworks: demoArtworks,
    achievements: demoAchievements,
    researchStats: demoResearchStats,
    performanceComparison: demoResearchStats.performanceComparison
  };
}

/**
 * 导出演示数据为JSON
 * 用于数据备份和分享
 */
export function exportDemoData(): string {
  const exportData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    description: '方案A论文演示数据集，基于dream-to-video-skill优化',
    data: {
      userProgress: demoUserProgress,
      artworks: demoArtworks,
      achievements: demoAchievements,
      researchCases: demoResearchCases,
      researchStats: demoResearchStats
    },
    metadata: {
      project: '时空对话者 - 中国传统美术对话式学习平台',
      scheme: '方案A（深度集成精简演示版）',
      referenceProject: 'dream-to-video-skill (字节跳动Seedance 2.0)',
      optimizationNotes: '基于参考项目的模块化架构、时序一致性控制、多模态输入优化'
    }
  };

  return JSON.stringify(exportData, null, 2);
}

// ==================== 浏览器控制台辅助函数 ====================

/**
 * 在浏览器控制台中使用的辅助函数
 * 用于演示过程中的快速数据操作
 */
export const demoConsoleHelpers = {
  /**
   * 初始化演示数据（控制台命令）
   */
  init: () => {
    const result = initializeDemoData();
    console.log('演示数据初始化结果:', result);
    return result;
  },

  /**
   * 检查演示数据状态
   */
  status: () => {
    const initialized = isDemoDataInitialized();
    console.log('演示数据状态:', initialized ? '已初始化' : '未初始化');

    if (initialized) {
      const progress = JSON.parse(localStorage.getItem('temporal-dialogue-progress') || '{}');
      const artworks = JSON.parse(localStorage.getItem('temporal-dialogue-artworks') || '[]');
      console.log('用户:', progress.username);
      console.log('作品数量:', artworks.length);
      console.log('学习时间:', progress.totalLearningTime, '分钟');
    }

    return initialized;
  },

  /**
   * 导出演示数据（控制台命令）
   */
  export: () => {
    const json = exportDemoData();
    console.log('演示数据导出完成！');
    console.log('复制以下JSON数据:');
    console.log(json);
    return json;
  },

  /**
   * 重置演示数据（控制台命令）
   */
  reset: () => {
    resetToDemoData();
  },

  /**
   * 显示帮助信息
   */
  help: () => {
    console.log('=== 演示数据控制台助手 ===');
    console.log('可用命令:');
    console.log('- demo.init() - 初始化演示数据');
    console.log('- demo.status() - 检查数据状态');
    console.log('- demo.export() - 导出演示数据为JSON');
    console.log('- demo.reset() - 重置为演示数据');
    console.log('- demo.help() - 显示帮助信息');
    console.log('基于dream-to-video-skill优化的演示数据集已就绪');
  }
};

// 将助手函数暴露到全局对象（仅用于演示环境）
if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
  (window as any).demo = demoConsoleHelpers;
  console.log('演示数据控制台助手已加载。输入 demo.help() 查看可用命令。');
}

export default {
  initializeDemoData,
  isDemoDataInitialized,
  resetToDemoData,
  getDemoDataOverview,
  exportDemoData,
  demoConsoleHelpers,
  demoArtworks,
  demoUserProgress,
  demoAchievements,
  demoResearchCases,
  demoResearchStats
};