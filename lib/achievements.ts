// 成就系统 - 水墨学习成就管理
// 基于用户行为和进度触发不同成就

import { UserProgress, Artwork, DialogueMessage } from './types';

// ==================== 成就类型定义 ====================

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji图标
  category: AchievementCategory;
  criteria: AchievementCriteria;
  unlockedAt?: string;
}

export type AchievementCategory =
  | 'learning'     // 学习成就
  | 'creation'     // 创作成就
  | 'technique'    // 技术成就
  | 'exploration'  // 探索成就
  | 'mastery'      // 精通成就

export interface AchievementCriteria {
  type: 'threshold' | 'completion' | 'combo' | 'event';
  condition: AchievementCondition;
  threshold?: number; // 用于threshold类型
  requiredItems?: string[]; // 用于completion类型
  events?: string[]; // 用于event类型
}

export type AchievementCondition =
  | 'lessons_completed'
  | 'artworks_created'
  | 'different_styles_used'
  | 'learning_time'
  | 'consecutive_days'
  | 'specific_technique_mastered'
  | 'dialogue_depth'
  | 'researcher_mode_unlocked'
  | 'video_generated'

// ==================== 成就定义 ====================

export const ALL_ACHIEVEMENTS: Achievement[] = [
  // 学习成就
  {
    id: 'landscape_beginner',
    name: '山水初心',
    description: '完成第一堂山水画课程',
    icon: '🎨',
    category: 'learning',
    criteria: {
      type: 'threshold',
      condition: 'lessons_completed',
      threshold: 1
    }
  },
  {
    id: 'ink_mastery',
    name: '墨色掌握',
    description: '掌握墨色浓淡变化技巧',
    icon: '🖌️',
    category: 'learning',
    criteria: {
      type: 'completion',
      condition: 'specific_technique_mastered',
      requiredItems: ['浓墨', '中墨', '淡墨']
    }
  },
  {
    id: 'learning_enthusiast',
    name: '学习达人',
    description: '完成所有8堂课程',
    icon: '📚',
    category: 'learning',
    criteria: {
      type: 'threshold',
      condition: 'lessons_completed',
      threshold: 8
    }
  },

  // 创作成就
  {
    id: 'first_creation',
    name: '初试啼声',
    description: '创建第一幅水墨作品',
    icon: '🎉',
    category: 'creation',
    criteria: {
      type: 'threshold',
      condition: 'artworks_created',
      threshold: 1
    }
  },
  {
    id: 'prolific_creator',
    name: '创作达人',
    description: '创建3幅以上作品',
    icon: '✨',
    category: 'creation',
    criteria: {
      type: 'threshold',
      condition: 'artworks_created',
      threshold: 3
    }
  },
  {
    id: 'master_creator',
    name: '创作大师',
    description: '创建10幅以上作品',
    icon: '👑',
    category: 'creation',
    criteria: {
      type: 'threshold',
      condition: 'artworks_created',
      threshold: 10
    }
  },

  // 技术成就
  {
    id: 'style_explorer',
    name: '风格探索者',
    description: '尝试所有构图三远技法',
    icon: '🌄',
    category: 'technique',
    criteria: {
      type: 'completion',
      condition: 'different_styles_used',
      requiredItems: ['平远', '高远', '深远']
    }
  },
  {
    id: 'ink_alchemist',
    name: '墨色炼金师',
    description: '使用所有墨色浓度创作作品',
    icon: '⚗️',
    category: 'technique',
    criteria: {
      type: 'completion',
      condition: 'specific_technique_mastered',
      requiredItems: ['25%', '50%', '75%', '100%']
    }
  },
  {
    id: 'brush_virtuoso',
    name: '笔法高手',
    description: '使用所有笔触大小创作作品',
    icon: '🖋️',
    category: 'technique',
    criteria: {
      type: 'completion',
      condition: 'specific_technique_mastered',
      requiredItems: ['小笔', '中笔', '大笔']
    }
  },

  // 探索成就
  {
    id: 'dialogue_master',
    name: '对话大师',
    description: '与黄公望完成深度对话',
    icon: '💬',
    category: 'exploration',
    criteria: {
      type: 'threshold',
      condition: 'dialogue_depth',
      threshold: 20
    }
  },
  {
    id: 'temporal_explorer',
    name: '时空探索者',
    description: '访问所有学习地标',
    icon: '🗺️',
    category: 'exploration',
    criteria: {
      type: 'completion',
      condition: 'specific_technique_mastered',
      requiredItems: ['构图三远', '墨色技法', '意境营造', '色彩运用']
    }
  },
  {
    id: 'researcher_unlocked',
    name: '研究模式',
    description: '解锁研究者模式',
    icon: '🔍',
    category: 'exploration',
    criteria: {
      type: 'event',
      condition: 'researcher_mode_unlocked',
      events: ['researcher_mode_activated']
    }
  },

  // 视频生成成就
  {
    id: 'video_pioneer',
    name: '视频先锋',
    description: '生成第一段水墨动画视频',
    icon: '🎬',
    category: 'creation',
    criteria: {
      type: 'event',
      condition: 'video_generated',
      events: ['video_generation_completed']
    }
  },
  {
    id: 'ink_animation_master',
    name: '水墨动画大师',
    description: '生成5段不同风格水墨视频',
    icon: '🎨🎬',
    category: 'creation',
    criteria: {
      type: 'threshold',
      condition: 'artworks_created',
      threshold: 5
    }
  }
];

// ==================== 成就检测器 ====================

export class AchievementDetector {
  private progress: UserProgress;
  private artworks: Artwork[];
  private dialogueHistory: DialogueMessage[];

  constructor(progress: UserProgress, artworks: Artwork[], dialogueHistory: DialogueMessage[]) {
    this.progress = progress;
    this.artworks = artworks;
    this.dialogueHistory = dialogueHistory;
  }

  // 检查所有成就，返回新解锁的成就ID列表
  checkAllAchievements(currentBadges: string[]): string[] {
    const newAchievements: string[] = [];

    for (const achievement of ALL_ACHIEVEMENTS) {
      // 如果已经拥有这个徽章，跳过
      if (currentBadges.includes(achievement.name)) {
        continue;
      }

      // 检查成就条件
      if (this.checkAchievementCriteria(achievement)) {
        newAchievements.push(achievement.id);
      }
    }

    return newAchievements;
  }

  public checkAchievementCriteria(achievement: Achievement): boolean {
    const { criteria } = achievement;

    switch (criteria.type) {
      case 'threshold':
        return this.checkThresholdCriteria(criteria);
      case 'completion':
        return this.checkCompletionCriteria(criteria);
      case 'event':
        return this.checkEventCriteria(criteria);
      default:
        return false;
    }
  }

  private checkThresholdCriteria(criteria: AchievementCriteria): boolean {
    if (criteria.type !== 'threshold' || !criteria.threshold) {
      return false;
    }

    switch (criteria.condition) {
      case 'lessons_completed':
        return this.progress.completedLessons >= criteria.threshold;
      case 'artworks_created':
        return this.progress.createdWorks >= criteria.threshold;
      case 'dialogue_depth':
        return this.dialogueHistory.length >= criteria.threshold;
      case 'learning_time':
        // 解析学习时间字符串，如"5小时"
        const hoursMatch = this.progress.learningTime.match(/(\d+)/);
        const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0;
        return hours >= (criteria.threshold || 0);
      default:
        return false;
    }
  }

  private checkCompletionCriteria(criteria: AchievementCriteria): boolean {
    if (criteria.type !== 'completion' || !criteria.requiredItems) {
      return false;
    }

    switch (criteria.condition) {
      case 'different_styles_used':
        // 检查是否使用了所有构图类型
        const usedStyles = new Set(this.artworks.map(art => art.composition));
        return criteria.requiredItems.every(style => usedStyles.has(style as any));

      case 'specific_technique_mastered':
        // 检查墨色浓度或笔触大小
        if (criteria.requiredItems.includes('25%') || criteria.requiredItems.includes('50%') ||
            criteria.requiredItems.includes('75%') || criteria.requiredItems.includes('100%')) {
          // 检查墨色浓度
          const usedInkLevels = new Set(this.artworks.map(art => {
            if (art.inkDensity <= 30) return '25%';
            if (art.inkDensity <= 60) return '50%';
            if (art.inkDensity <= 85) return '75%';
            return '100%';
          }));
          return criteria.requiredItems.every(level => usedInkLevels.has(level as "25%" | "50%" | "75%" | "100%"));
        }

        // 检查笔触大小
        if (criteria.requiredItems.includes('小笔') || criteria.requiredItems.includes('中笔') ||
            criteria.requiredItems.includes('大笔')) {
          const usedBrushSizes = new Set(this.artworks.map(art => {
            if (art.brushSize === 1) return '小笔';
            if (art.brushSize === 2) return '中笔';
            return '大笔';
          }));
          return criteria.requiredItems.every(size => usedBrushSizes.has(size as "小笔" | "中笔" | "大笔"));
        }

        // 检查学习主题
        return true; // 简化处理

      default:
        return false;
    }
  }

  private checkEventCriteria(criteria: AchievementCriteria): boolean {
    // 事件成就通常在事件发生时直接触发
    // 这里主要用于基于特定事件存储的检查
    return false;
  }

  // 根据事件触发检查
  static checkEventAchievement(eventType: string, currentBadges: string[]): string | null {
    const eventMap: Record<string, string> = {
      'researcher_mode_activated': 'researcher_unlocked',
      'video_generation_completed': 'video_pioneer',
      'first_artwork_created': 'first_creation'
    };

    const achievementId = eventMap[eventType];
    if (achievementId && !currentBadges.includes(achievementId)) {
      return achievementId;
    }

    return null;
  }
}

// ==================== 工具函数 ====================

// 获取成就显示名称
export function getAchievementName(id: string): string {
  const achievement = ALL_ACHIEVEMENTS.find(a => a.id === id);
  return achievement?.name || id;
}

// 获取成就描述
export function getAchievementDescription(id: string): string {
  const achievement = ALL_ACHIEVEMENTS.find(a => a.id === id);
  return achievement?.description || '';
}

// 获取成就图标
export function getAchievementIcon(id: string): string {
  const achievement = ALL_ACHIEVEMENTS.find(a => a.id === id);
  return achievement?.icon || '🏆';
}

// 按类别获取成就
export function getAchievementsByCategory(category: AchievementCategory): Achievement[] {
  return ALL_ACHIEVEMENTS.filter(a => a.category === category);
}

// 获取用户已解锁成就
export function getUserAchievements(userBadges: string[]): Achievement[] {
  return ALL_ACHIEVEMENTS.filter(achievement =>
    userBadges.includes(achievement.name)
  );
}

// 获取用户待解锁成就
export function getPendingAchievements(
  progress: UserProgress,
  artworks: Artwork[],
  dialogueHistory: DialogueMessage[],
  userBadges: string[]
): Achievement[] {
  const detector = new AchievementDetector(progress, artworks, dialogueHistory);
  const pending: Achievement[] = [];

  for (const achievement of ALL_ACHIEVEMENTS) {
    if (!userBadges.includes(achievement.name)) {
      if (detector.checkAchievementCriteria(achievement)) {
        pending.push(achievement);
      }
    }
  }

  return pending;
}