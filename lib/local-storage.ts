// 本地存储模拟库
// 为技术小白设计的简单数据持久化方案

import {
  Artwork,
  DialogueMessage,
  UserProgress,
  DEFAULT_PROGRESS,
  DEFAULT_CONFIG,
  ExportData
} from './types';
import { createStorageCache, batchReadStorage, getCurrentTimestamp } from './utils';
import { AchievementDetector, getAchievementName } from './achievements';

class LocalStorageService {
  private readonly ARTWORKS_KEY = 'temporal-dialogue-artworks';
  private readonly DIALOGUE_KEY = 'temporal-dialogue-history';
  private readonly PROGRESS_KEY = 'temporal-dialogue-progress';

  // 缓存实例
  private artworksCache = createStorageCache<Artwork[]>(this.ARTWORKS_KEY, []);
  private dialogueCache = createStorageCache<DialogueMessage[]>(this.DIALOGUE_KEY, []);
  private progressCache = createStorageCache<UserProgress>(this.PROGRESS_KEY, DEFAULT_PROGRESS);

  // 艺术作品管理
  saveArtwork(artwork: Omit<Artwork, 'id' | 'createdAt'>): Artwork {
    const artworks = this.getArtworks();
    const newArtwork: Artwork = {
      ...artwork,
      id: Date.now().toString(),
      createdAt: getCurrentTimestamp(),
    };

    const updatedArtworks = [...artworks, newArtwork];
    this.artworksCache.set(updatedArtworks);
    return newArtwork;
  }

  getArtworks(): Artwork[] {
    return this.artworksCache.get();
  }

  deleteArtwork(id: string): boolean {
    const artworks = this.getArtworks().filter(art => art.id !== id);
    this.artworksCache.set(artworks);
    return true;
  }

  // 对话历史管理
  saveDialogueMessage(message: Omit<DialogueMessage, 'id' | 'timestamp'>): DialogueMessage {
    const messages = this.getDialogueHistory();
    const newMessage: DialogueMessage = {
      ...message,
      id: Date.now().toString(),
      timestamp: getCurrentTimestamp(),
    };

    // 只保留最近的N条消息，使用配置值
    const updatedMessages = [...messages, newMessage];
    const recentMessages = updatedMessages.slice(-DEFAULT_CONFIG.maxDialogueHistory);

    this.dialogueCache.set(recentMessages);
    return newMessage;
  }

  getDialogueHistory(): DialogueMessage[] {
    return this.dialogueCache.get();
  }

  clearDialogueHistory(): void {
    this.dialogueCache.set([]);
    localStorage.removeItem(this.DIALOGUE_KEY);
  }

  // 学习进度管理
  getProgress(): UserProgress {
    return this.progressCache.get();
  }

  updateProgress(updates: Partial<UserProgress>): UserProgress {
    const current = this.getProgress();
    const updated = { ...current, ...updates };

    // 检查是否有实际变化，避免不必要的更新
    if (JSON.stringify(current) !== JSON.stringify(updated)) {
      this.progressCache.set(updated);
    }

    return updated;
  }

  completeLesson(): UserProgress {
    const progress = this.getProgress();
    const newProgress = this.updateProgress({
      completedLessons: Math.min(progress.completedLessons + 1, progress.totalLessons),
    });

    // 完成课程后检查成就
    const newAchievementIds = this.checkAchievements();
    newAchievementIds.forEach(achievementId => {
      const achievementName = getAchievementName(achievementId);
      if (achievementName && !newProgress.badges.includes(achievementName)) {
        this.updateProgress({
          badges: [...newProgress.badges, achievementName],
        });
      }
    });

    return newProgress;
  }

  addCreatedWork(): UserProgress {
    const progress = this.getProgress();
    const newProgress = this.updateProgress({
      createdWorks: progress.createdWorks + 1,
    });

    // 创建作品后检查成就
    const newAchievementIds = this.checkAchievements();
    newAchievementIds.forEach(achievementId => {
      const achievementName = getAchievementName(achievementId);
      if (achievementName && !newProgress.badges.includes(achievementName)) {
        this.updateProgress({
          badges: [...newProgress.badges, achievementName],
        });
      }
    });

    return newProgress;
  }

  addBadge(badgeName: string): UserProgress {
    const progress = this.getProgress();
    if (!progress.badges.includes(badgeName)) {
      const newProgress = this.updateProgress({
        badges: [...progress.badges, badgeName],
      });

      // 添加徽章后检查其他成就
      const newAchievementIds = this.checkAchievements();
      newAchievementIds.forEach(achievementId => {
        const achievementName = getAchievementName(achievementId);
        if (achievementName && !newProgress.badges.includes(achievementName)) {
          this.updateProgress({
            badges: [...newProgress.badges, achievementName],
          });
        }
      });

      return newProgress;
    }
    return progress;
  }

  // 批量读取所有数据（优化性能）
  batchGetData(): { artworks: Artwork[]; dialogueHistory: DialogueMessage[]; progress: UserProgress } {
    const data = batchReadStorage([this.ARTWORKS_KEY, this.DIALOGUE_KEY, this.PROGRESS_KEY]);

    return {
      artworks: data[this.ARTWORKS_KEY] || [],
      dialogueHistory: data[this.DIALOGUE_KEY] || [],
      progress: data[this.PROGRESS_KEY] || DEFAULT_PROGRESS,
    };
  }

  // 导出数据
  exportData(): string {
    const data: ExportData = {
      artworks: this.getArtworks(),
      dialogueHistory: this.getDialogueHistory(),
      progress: this.getProgress(),
      exportedAt: getCurrentTimestamp(),
    };
    return JSON.stringify(data, null, 2);
  }

  // 导入数据
  importData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString) as ExportData;

      if (data.artworks && Array.isArray(data.artworks)) {
        this.artworksCache.set(data.artworks);
      }

      if (data.dialogueHistory && Array.isArray(data.dialogueHistory)) {
        this.dialogueCache.set(data.dialogueHistory);
      }

      if (data.progress && typeof data.progress === 'object') {
        this.progressCache.set(data.progress);
      }

      return true;
    } catch {
      return false;
    }
  }

  // 清除所有数据（用于测试）
  clearAllData(): void {
    this.artworksCache.set([]);
    this.dialogueCache.set([]);
    this.progressCache.set(DEFAULT_PROGRESS);

    // 同时清理localStorage
    localStorage.removeItem(this.ARTWORKS_KEY);
    localStorage.removeItem(this.DIALOGUE_KEY);
    localStorage.removeItem(this.PROGRESS_KEY);
  }

  // 清理缓存（用于调试或内存管理）
  clearCaches(): void {
    this.artworksCache.clearCache();
    this.dialogueCache.clearCache();
    this.progressCache.clearCache();
  }

  // 私有方法：检查并添加成就徽章
  private checkAchievements(eventType?: string): string[] {
    const progress = this.getProgress();
    const artworks = this.getArtworks();
    const dialogueHistory = this.getDialogueHistory();

    const detector = new AchievementDetector(progress, artworks, dialogueHistory);

    // 如果是事件触发，检查事件成就
    if (eventType) {
      const eventAchievementId = AchievementDetector.checkEventAchievement(eventType, progress.badges);
      if (eventAchievementId) {
        return [eventAchievementId];
      }
    }

    // 检查所有成就条件
    const newAchievementIds = detector.checkAllAchievements(progress.badges);
    return newAchievementIds;
  }

  // 触发事件并检查相关成就
  triggerEvent(eventType: string): UserProgress | null {
    const progress = this.getProgress();
    const newAchievementIds = this.checkAchievements(eventType);

    if (newAchievementIds.length > 0) {
      let currentProgress = progress;

      newAchievementIds.forEach(achievementId => {
        const achievementName = getAchievementName(achievementId);
        if (achievementName && !currentProgress.badges.includes(achievementName)) {
          currentProgress = this.updateProgress({
            badges: [...currentProgress.badges, achievementName],
          });
        }
      });

      return currentProgress;
    }

    return null;
  }

  // 添加徽章并检查成就
  addBadgeWithCheck(badgeName: string): UserProgress {
    return this.addBadge(badgeName);
  }
}

// 导出单例实例
export const storageService = new LocalStorageService();

// React Hook（在客户端组件中使用）
export function useLocalStorage() {
  return {
    // 艺术作品
    saveArtwork: storageService.saveArtwork.bind(storageService),
    getArtworks: storageService.getArtworks.bind(storageService),
    deleteArtwork: storageService.deleteArtwork.bind(storageService),

    // 对话历史
    saveDialogueMessage: storageService.saveDialogueMessage.bind(storageService),
    getDialogueHistory: storageService.getDialogueHistory.bind(storageService),
    clearDialogueHistory: storageService.clearDialogueHistory.bind(storageService),

    // 学习进度
    getProgress: storageService.getProgress.bind(storageService),
    updateProgress: storageService.updateProgress.bind(storageService),
    completeLesson: storageService.completeLesson.bind(storageService),
    addCreatedWork: storageService.addCreatedWork.bind(storageService),
    addBadge: storageService.addBadge.bind(storageService),
    triggerEvent: storageService.triggerEvent.bind(storageService),

    // 批量操作（性能优化）
    batchGetData: storageService.batchGetData.bind(storageService),

    // 数据管理
    exportData: storageService.exportData.bind(storageService),
    importData: storageService.importData.bind(storageService),
    clearAllData: storageService.clearAllData.bind(storageService),

    // 缓存管理（高级功能）
    clearCaches: storageService.clearCaches.bind(storageService),
  };
}