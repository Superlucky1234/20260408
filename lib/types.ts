// 时空对话者 - 共享类型定义
// 统一项目中所有类型定义，避免重复和冲突

// ==================== 核心数据接口 ====================

export interface Artwork {
  id: string;
  title: string;
  description: string;
  inkDensity: number;  // 墨色浓度 25-100%
  brushSize: number;   // 笔触大小 1-3
  composition: CompositionType;
  strokeStyle: StrokeStyle;
  createdAt: string;
}

export interface DialogueMessage {
  id: string;
  sender: 'user' | 'huang';
  content: string;
  timestamp: string;
}

export interface UserProgress {
  completedLessons: number;
  totalLessons: number;
  createdWorks: number;
  learningTime: string;  // 格式: "X小时"
  badges: string[];
}

// ==================== 枚举和常量类型 ====================

export const COMPOSITION_TYPES = {
  FLAT: '平远',
  HIGH: '高远',
  DEEP: '深远',
  MIXED: '综合'
} as const;

export type CompositionType = typeof COMPOSITION_TYPES[keyof typeof COMPOSITION_TYPES];

export const STROKE_STYLES = {
  DOT: '点法',
  TEXTURE: '皴法',
  WASH: '染法',
  DRY_BRUSH: '擦法'
} as const;

export type StrokeStyle = typeof STROKE_STYLES[keyof typeof STROKE_STYLES];

export const DIALOGUE_TOPICS = {
  PHILOSOPHY: '山水画哲学',
  COMPOSITION: '构图三远',
  TECHNIQUE: '笔墨技法',
  COLOR: '色彩运用',
  MOOD: '意境营造'
} as const;

export type DialogueTopic = typeof DIALOGUE_TOPICS[keyof typeof DIALOGUE_TOPICS];

export const BRUSH_SIZES = {
  SMALL: 1,
  MEDIUM: 2,
  LARGE: 3
} as const;

export type BrushSize = typeof BRUSH_SIZES[keyof typeof BRUSH_SIZES];

// 墨水浓度范围
export const INK_DENSITY = {
  MIN: 25,
  MAX: 100,
  DEFAULT: 50
} as const;

// ==================== 组件属性类型 ====================

export interface LandmarkData {
  id: number;
  title: string;
  description: string;
  x: string;  // CSS百分比位置
  y: string;  // CSS百分比位置
  color: string;  // Tailwind CSS类名
  link: string;   // 导航链接
}

export interface ProgressData {
  completedLessons: number;
  totalLessons: number;
  createdWorks: number;
  learningTime: string;
}

// ==================== 本地存储数据类型 ====================

export interface ExportData {
  artworks: Artwork[];
  dialogueHistory: DialogueMessage[];
  progress: UserProgress;
  exportedAt: string;
}

// ==================== 工具类型 ====================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// ==================== 事件类型 ====================

export interface ArtworkCreateEvent {
  artwork: Omit<Artwork, 'id' | 'createdAt'>;
}

export interface DialogueSendEvent {
  message: Omit<DialogueMessage, 'id' | 'timestamp'>;
}

export interface ProgressUpdateEvent {
  updates: Partial<UserProgress>;
}

// ==================== 配置类型 ====================

export interface AppConfig {
  maxDialogueHistory: number;
  defaultLessons: number;
  minInkDensity: number;
  maxInkDensity: number;
  supportedBrowsers: string[];
}

// ==================== Annotated Portfolio 类型 ====================

// 用户创作会话（透明记录用户创作过程）
export interface CreationSession {
  id: string;
  userId: string; // 匿名用户ID
  startTime: string;
  endTime?: string;
  duration?: number; // 秒
  parameters: {
    inkDensity: number;
    brushSize: number;
    composition: CompositionType;
    strokeStyle: StrokeStyle;
    videoStyle?: string; // 视频风格参数
    duration?: number; // 视频时长
    motionStrength?: number; // 运动强度
  };
  interactions: UserInteraction[];
  finalArtwork?: Artwork; // 最终创作的作品
  videoResult?: VideoGenerationResult;
  annotations: Annotation[];
}

// 用户交互记录
export interface UserInteraction {
  id: string;
  type: 'parameter_change' | 'reset' | 'save' | 'generate_video' | 'view_result';
  timestamp: string;
  details: any; // 交互详情
  context?: string; // 上下文信息
}

// 视频生成结果
export interface VideoGenerationResult {
  sessionId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  prompt: string;
  style?: string;
  duration?: number;
  motionStrength?: number;
  inkDensity?: number;
  resultUrl?: string;
  thumbnailUrl?: string;
  createdAt: string;
  completedAt?: string;
}

// 研究注释
export interface Annotation {
  id: string;
  type: 'design_insight' | 'user_pattern' | 'technical_note' | 'research_question';
  content: string;
  timestamp: string;
  createdBy: 'system' | 'researcher';
  caseId: string; // 关联的案例ID
  tags: string[];
}

// Annotated Portfolio 案例（完整的学习体验记录）
export interface AnnotatedCase {
  id: string;
  title: string;
  description: string;
  userId: string; // 匿名用户ID
  creationSessions: CreationSession[];
  learningProgress: UserProgress;
  achievements: string[]; // 成就徽章列表
  createdAt: string;
  updatedAt: string;
  tags: string[];
  researchNotes?: string;
  exportable: boolean;
}

// 研究数据导出格式
export interface ResearchExportData {
  cases: AnnotatedCase[];
  statistics: {
    totalCases: number;
    totalInteractions: number;
    averageSessionDuration: number;
    mostCommonParameters: any;
    videoGenerationStats: {
      total: number;
      successRate: number;
      averageDuration: number;
    };
  };
  exportedAt: string;
  researchVersion: string;
}

// ==================== 响应类型 ====================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// ==================== 默认值 ====================

export const DEFAULT_PROGRESS: UserProgress = {
  completedLessons: 3,
  totalLessons: 8,
  createdWorks: 0,
  learningTime: '0小时',
  badges: ['山水初心', '墨色掌握']
};

export const DEFAULT_ARTWORK: Omit<Artwork, 'id' | 'createdAt'> = {
  title: '未命名作品',
  description: '水墨创作',
  inkDensity: INK_DENSITY.DEFAULT,
  brushSize: BRUSH_SIZES.MEDIUM,
  composition: COMPOSITION_TYPES.FLAT,
  strokeStyle: STROKE_STYLES.DOT
};

export const DEFAULT_CONFIG: AppConfig = {
  maxDialogueHistory: 50,
  defaultLessons: 8,
  minInkDensity: INK_DENSITY.MIN,
  maxInkDensity: INK_DENSITY.MAX,
  supportedBrowsers: ['chrome', 'firefox', 'safari', 'edge']
};

// ==================== Annotated Portfolio 默认值 ====================

// 默认创作会话
export const DEFAULT_CREATION_SESSION: Omit<CreationSession, 'id' | 'userId' | 'startTime'> = {
  parameters: {
    inkDensity: INK_DENSITY.DEFAULT,
    brushSize: BRUSH_SIZES.MEDIUM,
    composition: COMPOSITION_TYPES.FLAT,
    strokeStyle: STROKE_STYLES.DOT,
  },
  interactions: [],
  annotations: []
};

// 默认研究案例
export const DEFAULT_CASE: Omit<AnnotatedCase, 'id' | 'userId' | 'createdAt' | 'updatedAt'> = {
  title: '未命名案例',
  description: '用户创作过程记录',
  creationSessions: [],
  learningProgress: DEFAULT_PROGRESS,
  achievements: [],
  tags: ['水墨创作', '学习体验'],
  exportable: true
};

// 默认视频生成结果
export const DEFAULT_VIDEO_RESULT: Omit<VideoGenerationResult, 'sessionId' | 'prompt' | 'createdAt'> = {
  status: 'pending',
  progress: 0,
  style: 'traditional_chinese_ink_wash',
  duration: 8,
  motionStrength: 0.7,
  inkDensity: 0.8
};