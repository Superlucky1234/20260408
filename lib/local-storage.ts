// 本地存储模拟库
// 为技术小白设计的简单数据持久化方案

export interface Artwork {
  id: string;
  title: string;
  description: string;
  inkDensity: number;
  brushSize: number;
  composition: string;
  strokeStyle: string;
  createdAt: string;
}

export interface DialogueHistory {
  id: string;
  sender: 'user' | 'huang';
  content: string;
  timestamp: string;
}

export interface UserProgress {
  completedLessons: number;
  totalLessons: number;
  createdWorks: number;
  learningTime: string;
  badges: string[];
}

class LocalStorageService {
  private readonly ARTWORKS_KEY = 'temporal-dialogue-artworks';
  private readonly DIALOGUE_KEY = 'temporal-dialogue-history';
  private readonly PROGRESS_KEY = 'temporal-dialogue-progress';

  // 艺术作品管理
  saveArtwork(artwork: Omit<Artwork, 'id' | 'createdAt'>): Artwork {
    const artworks = this.getArtworks();
    const newArtwork: Artwork = {
      ...artwork,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    artworks.push(newArtwork);
    localStorage.setItem(this.ARTWORKS_KEY, JSON.stringify(artworks));
    return newArtwork;
  }

  getArtworks(): Artwork[] {
    try {
      const data = localStorage.getItem(this.ARTWORKS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  deleteArtwork(id: string): boolean {
    const artworks = this.getArtworks().filter(art => art.id !== id);
    localStorage.setItem(this.ARTWORKS_KEY, JSON.stringify(artworks));
    return true;
  }

  // 对话历史管理
  saveDialogueMessage(message: Omit<DialogueHistory, 'id'>): DialogueHistory {
    const messages = this.getDialogueHistory();
    const newMessage: DialogueHistory = {
      ...message,
      id: Date.now().toString(),
    };
    messages.push(newMessage);
    // 只保留最近的50条消息
    const recentMessages = messages.slice(-50);
    localStorage.setItem(this.DIALOGUE_KEY, JSON.stringify(recentMessages));
    return newMessage;
  }

  getDialogueHistory(): DialogueHistory[] {
    try {
      const data = localStorage.getItem(this.DIALOGUE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  clearDialogueHistory(): void {
    localStorage.removeItem(this.DIALOGUE_KEY);
  }

  // 学习进度管理
  getProgress(): UserProgress {
    try {
      const data = localStorage.getItem(this.PROGRESS_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // 使用默认值
    }

    // 默认进度
    return {
      completedLessons: 3,
      totalLessons: 8,
      createdWorks: 0,
      learningTime: '0小时',
      badges: ['山水初心', '墨色掌握'],
    };
  }

  updateProgress(updates: Partial<UserProgress>): UserProgress {
    const current = this.getProgress();
    const updated = { ...current, ...updates };
    localStorage.setItem(this.PROGRESS_KEY, JSON.stringify(updated));
    return updated;
  }

  completeLesson(): UserProgress {
    const progress = this.getProgress();
    return this.updateProgress({
      completedLessons: Math.min(progress.completedLessons + 1, progress.totalLessons),
    });
  }

  addCreatedWork(): UserProgress {
    const progress = this.getProgress();
    return this.updateProgress({
      createdWorks: progress.createdWorks + 1,
    });
  }

  addBadge(badgeName: string): UserProgress {
    const progress = this.getProgress();
    if (!progress.badges.includes(badgeName)) {
      return this.updateProgress({
        badges: [...progress.badges, badgeName],
      });
    }
    return progress;
  }

  // 导出数据
  exportData(): string {
    const data = {
      artworks: this.getArtworks(),
      dialogueHistory: this.getDialogueHistory(),
      progress: this.getProgress(),
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  }

  // 导入数据
  importData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);

      if (data.artworks && Array.isArray(data.artworks)) {
        localStorage.setItem(this.ARTWORKS_KEY, JSON.stringify(data.artworks));
      }

      if (data.dialogueHistory && Array.isArray(data.dialogueHistory)) {
        localStorage.setItem(this.DIALOGUE_KEY, JSON.stringify(data.dialogueHistory));
      }

      if (data.progress && typeof data.progress === 'object') {
        localStorage.setItem(this.PROGRESS_KEY, JSON.stringify(data.progress));
      }

      return true;
    } catch {
      return false;
    }
  }

  // 清除所有数据（用于测试）
  clearAllData(): void {
    localStorage.removeItem(this.ARTWORKS_KEY);
    localStorage.removeItem(this.DIALOGUE_KEY);
    localStorage.removeItem(this.PROGRESS_KEY);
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

    // 数据管理
    exportData: storageService.exportData.bind(storageService),
    importData: storageService.importData.bind(storageService),
    clearAllData: storageService.clearAllData.bind(storageService),
  };
}