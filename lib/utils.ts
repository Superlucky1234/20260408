// 时空对话者 - 共享工具函数库
// 提供项目中通用的工具函数，减少代码重复

import {
  INK_DENSITY,
  BRUSH_SIZES,
  COMPOSITION_TYPES,
  STROKE_STYLES,
  DEFAULT_PROGRESS,
  DEFAULT_ARTWORK,
  type CompositionType,
  type StrokeStyle
} from './types';

// ==================== 数据处理工具 ====================

/**
 * 生成唯一ID
 */
export function generateId(prefix = ''): string {
  return `${prefix}${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 安全解析JSON，提供默认值
 */
export function safeJsonParse<T>(jsonString: string, defaultValue: T): T {
  try {
    return jsonString ? JSON.parse(jsonString) : defaultValue;
  } catch {
    return defaultValue;
  }
}

/**
 * 深度比较两个对象是否相等
 */
export function deepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true;

  if (typeof obj1 !== 'object' || obj1 === null ||
      typeof obj2 !== 'object' || obj2 === null) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) return false;

  for (const key of keys1) {
    if (!keys2.includes(key) || !deepEqual(obj1[key], obj2[key])) {
      return false;
    }
  }

  return true;
}

/**
 * 获取当前时间戳（ISO格式）
 */
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

/**
 * 格式化学习时间（小时）
 */
export function formatLearningTime(hours: number): string {
  return `${hours}小时`;
}

/**
 * 计算学习进度百分比
 */
export function calculateProgressPercentage(
  completed: number,
  total: number = DEFAULT_PROGRESS.totalLessons
): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

// ==================== 本地存储工具 ====================

/**
 * 缓存包装器：减少重复的localStorage读取
 */
export function createStorageCache<T>(key: string, defaultValue: T) {
  let cachedValue: T | null = null;
  let lastReadTime = 0;
  const CACHE_TTL = 1000; // 1秒缓存

  return {
    get(): T {
      const now = Date.now();

      // 使用缓存（如果在TTL内）
      if (cachedValue !== null && (now - lastReadTime) < CACHE_TTL) {
        return cachedValue as T;
      }

      try {
        const data = localStorage.getItem(key);
        cachedValue = (data ? JSON.parse(data) : defaultValue) as T;
        lastReadTime = now;
        return cachedValue as T;
      } catch {
        cachedValue = defaultValue;
        return cachedValue as T;
      }
    },

    set(value: T): void {
      cachedValue = value;
      localStorage.setItem(key, JSON.stringify(value));
    },

    clearCache(): void {
      cachedValue = null;
      lastReadTime = 0;
    }
  };
}

/**
 * 批量读取本地存储数据
 */
export function batchReadStorage(keys: string[]): Record<string, any> {
  return keys.reduce((acc, key) => {
    try {
      const value = localStorage.getItem(key);
      acc[key] = value ? JSON.parse(value) : null;
    } catch {
      acc[key] = null;
    }
    return acc;
  }, {} as Record<string, any>);
}

// ==================== 艺术创作工具 ====================

/**
 * 验证墨水浓度是否在有效范围内
 */
export function isValidInkDensity(density: number): boolean {
  return density >= INK_DENSITY.MIN && density <= INK_DENSITY.MAX;
}

/**
 * 验证笔触大小是否有效
 */
export function isValidBrushSize(size: number): boolean {
  return Object.values(BRUSH_SIZES).includes(size as any);
}

/**
 * 验证构图类型是否有效
 */
export function isValidComposition(composition: string): boolean {
  return Object.values(COMPOSITION_TYPES).includes(composition as any);
}

/**
 * 验证笔法类型是否有效
 */
export function isValidStrokeStyle(style: string): boolean {
  return Object.values(STROKE_STYLES).includes(style as any);
}

/**
 * 创建默认艺术作品对象
 */
export function createDefaultArtwork(
  overrides: Partial<typeof DEFAULT_ARTWORK> = {}
): typeof DEFAULT_ARTWORK {
  return { ...DEFAULT_ARTWORK, ...overrides };
}

/**
 * 计算艺术作品哈希（用于检测重复）
 */
export function calculateArtworkHash(artwork: typeof DEFAULT_ARTWORK): string {
  const { title, description, inkDensity, brushSize, composition, strokeStyle } = artwork;
  return `${title}|${description}|${inkDensity}|${brushSize}|${composition}|${strokeStyle}`;
}

// ==================== 对话系统工具 ====================

/**
 * 模拟AI回复延迟
 */
export function simulateAIReplyDelay(): Promise<void> {
  const delay = Math.random() * 500 + 300; // 300-800ms随机延迟
  return new Promise(resolve => setTimeout(resolve, delay));
}

/**
 * 从预设对话库获取回复
 */
export function getPresetReply(topic: string, step: number): string | null {
  // 注意：实际预设对话在对话页面中定义
  // 这里只是工具函数框架
  return null;
}

/**
 * 清理对话历史（保留最近N条）
 */
export function trimDialogueHistory<T>(messages: T[], maxCount: number): T[] {
  return messages.slice(-maxCount);
}

// ==================== 类型映射工具 ====================

/**
 * 将创作页面的构图ID映射为标准构图类型
 */
export function mapCompositionIdToType(compositionId: string): CompositionType {
  const mapping: Record<string, CompositionType> = {
    'mountain': COMPOSITION_TYPES.FLAT,
    'water': COMPOSITION_TYPES.DEEP,
    'tree': COMPOSITION_TYPES.HIGH,
    'cloud': COMPOSITION_TYPES.MIXED
  };
  return mapping[compositionId] || COMPOSITION_TYPES.FLAT;
}

/**
 * 将创作页面的笔法ID映射为标准笔法类型
 */
export function mapStrokeStyleIdToType(strokeStyleId: string): StrokeStyle {
  const mapping: Record<string, StrokeStyle> = {
    'cun': STROKE_STYLES.TEXTURE,
    'dian': STROKE_STYLES.DOT,
    'ran': STROKE_STYLES.WASH,
    'ca': STROKE_STYLES.DRY_BRUSH
  };
  return mapping[strokeStyleId] || STROKE_STYLES.DOT;
}

/**
 * 将标准构图类型映射回创作页面ID（反向映射）
 */
export function mapCompositionTypeToId(compositionType: CompositionType): string {
  const mapping: Record<CompositionType, string> = {
    [COMPOSITION_TYPES.FLAT]: 'mountain',
    [COMPOSITION_TYPES.DEEP]: 'water',
    [COMPOSITION_TYPES.HIGH]: 'tree',
    [COMPOSITION_TYPES.MIXED]: 'cloud'
  };
  return mapping[compositionType] || 'mountain';
}

/**
 * 将标准笔法类型映射回创作页面ID（反向映射）
 */
export function mapStrokeStyleTypeToId(strokeStyleType: StrokeStyle): string {
  const mapping: Record<StrokeStyle, string> = {
    [STROKE_STYLES.TEXTURE]: 'cun',
    [STROKE_STYLES.DOT]: 'dian',
    [STROKE_STYLES.WASH]: 'ran',
    [STROKE_STYLES.DRY_BRUSH]: 'ca'
  };
  return mapping[strokeStyleType] || 'dian';
}

// ==================== 性能优化工具 ====================

/**
 * 防抖函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * 节流函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * 测量函数执行时间
 */
export function measurePerformance<T extends (...args: any[]) => any>(
  func: T,
  label: string = 'Function'
): (...args: Parameters<T>) => ReturnType<T> {
  return (...args: Parameters<T>) => {
    const start = performance.now();
    const result = func(...args);
    const end = performance.now();
    console.log(`${label} 执行时间: ${(end - start).toFixed(2)}ms`);
    return result;
  };
}

// ==================== 格式化工具 ====================

/**
 * 格式化日期（中文）
 */
export function formatChineseDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;

  if (isNaN(d.getTime())) {
    return '无效日期';
  }

  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hour = d.getHours();
  const minute = d.getMinutes();

  return `${year}年${month}月${day}日 ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// ==================== 验证工具 ====================

/**
 * 验证邮箱格式
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 验证URL格式
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 清理用户输入（基础XSS防护）
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}