// 研究数据类型 - Annotated Portfolio支持
// 用于收集详细的用户交互和学习过程数据

// ==================== 研究事件类型 ====================

export type ResearchEventType =
  | 'artwork_created'          // 作品创建
  | 'video_generated'          // 视频生成
  | 'dialogue_message'         // 对话消息
  | 'lesson_completed'         // 课程完成
  | 'parameter_adjusted'       // 参数调整
  | 'achievement_unlocked'     // 成就解锁
  | 'researcher_mode_entered'  // 研究者模式进入
  | 'data_exported'            // 数据导出
  | 'page_visited'             // 页面访问
  | 'error_occurred'           // 错误发生

export interface ResearchEvent {
  id: string;
  type: ResearchEventType;
  timestamp: string;
  userId?: string;  // 未来可支持多用户
  sessionId: string;

  // 事件数据
  data: Record<string, any>;

  // 上下文信息
  context: {
    page: string;
    userAgent?: string;
    screenResolution?: string;
    timezone?: string;
  };

  // 元数据
  metadata?: {
    version: string;
    source: 'web' | 'mobile';
    researchMode: boolean;
  };
}

// ==================== 创作过程数据类型 ====================

export interface CreationProcess {
  id: string;
  artworkId: string;
  startTime: string;
  endTime: string;
  duration: number; // 毫秒

  // 参数调整历史
  parameterChanges: ParameterChange[];

  // 用户操作序列
  actions: UserAction[];

  // 生成结果
  result: {
    artwork: any; // 关联艺术作品
    videoResult?: any; // 视频生成结果
    achievementUnlocked?: string[]; // 解锁的成就
  };
}

export interface ParameterChange {
  timestamp: string;
  parameter: 'inkDensity' | 'brushSize' | 'composition' | 'strokeStyle' | 'videoStyle' | 'duration' | 'motionStrength';
  oldValue: any;
  newValue: any;
  reason?: 'user_adjustment' | 'template_load' | 'reset';
}

export interface UserAction {
  timestamp: string;
  type: 'click' | 'drag' | 'input' | 'generate' | 'save' | 'export' | 'reset';
  target: string; // 元素ID或描述
  details?: Record<string, any>;
}

// ==================== 学习分析数据类型 ====================

export interface LearningSession {
  id: string;
  startTime: string;
  endTime: string;
  duration: number;

  // 活动统计
  activities: {
    artworksCreated: number;
    videosGenerated: number;
    dialogueMessages: number;
    lessonsCompleted: number;
    achievementsUnlocked: number;
  };

  // 学习路径
  learningPath: {
    pagesVisited: string[];
    sequence: string[]; // 活动序列
    transitions: string[]; // 页面切换
  };

  // 参与度指标
  engagement: {
    activeTime: number;
    interactionCount: number;
    focusAreas: string[]; // 用户关注的区域
  };
}

// ==================== Annotated Portfolio案例类型 ====================

export interface PortfolioCase {
  id: string;
  title: string;
  description: string;
  createdAt: string;

  // 核心数据
  artwork: any;
  creationProcess: CreationProcess;
  dialogueContext?: any; // 相关对话

  // 注释和反思
  annotations: Annotation[];
  reflections: Reflection[];

  // 研究标签
  tags: string[];
  themes: string[]; // 识别出的主题

  // 元数据
  metadata: {
    caseNumber: number;
    exportable: boolean;
    anonymized: boolean;
  };
}

export interface Annotation {
  id: string;
  timestamp: string;
  type: 'technical' | 'artistic' | 'cultural' | 'pedagogical';
  content: string;
  author: 'system' | 'user' | 'researcher';
  highlightedText?: string; // 高亮文本
  contextData?: any; // 相关上下文数据
}

export interface Reflection {
  id: string;
  timestamp: string;
  prompt: string; // 反思提示
  response: string; // 用户回应
  insights: string[]; // 关键洞察
  learningOutcomes: string[]; // 学习成果
}

// ==================== 导出数据类型 ====================

export interface ResearchExportData {
  version: string;
  exportedAt: string;

  // 原始数据
  events: ResearchEvent[];
  creationProcesses: CreationProcess[];
  learningSessions: LearningSession[];
  portfolioCases: PortfolioCase[];

  // 聚合数据
  statistics: {
    totalEvents: number;
    totalArtworks: number;
    totalVideos: number;
    totalDialogueMessages: number;
    totalLearningTime: number;
    averageCreationTime: number;
    userEngagementScore: number;
  };

  // 分析结果
  analysis: {
    commonPatterns: string[];
    learningTrajectories: string[];
    artisticDevelopment: string[];
    technicalChallenges: string[];
  };
}

// ==================== 工具函数 ====================

// 生成会话ID
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 生成事件ID
export function generateEventId(): string {
  return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 默认值
export const DEFAULT_RESEARCH_CONTEXT = {
  page: typeof window !== 'undefined' ? window?.location?.pathname || 'unknown' : 'unknown',
  userAgent: typeof window !== 'undefined' ? window?.navigator?.userAgent : undefined,
  screenResolution: typeof window !== 'undefined' && window?.screen ? `${window.screen.width}x${window.screen.height}` : undefined,
  timezone: typeof Intl !== 'undefined' ? Intl?.DateTimeFormat()?.resolvedOptions()?.timeZone : undefined,
};

export const DEFAULT_METADATA = {
  version: '1.0.0',
  source: 'web',
  researchMode: false,
};