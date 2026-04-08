/**
 * 研究数据收集服务 - Annotated Portfolio 核心
 * 透明记录用户创作过程，支持设计案例分析和模式识别
 */

import {
  ResearchEvent,
  ResearchEventType,
  CreationProcess,
  ParameterChange,
  UserAction,
  LearningSession,
  PortfolioCase,
  Annotation,
  Reflection,
  ResearchExportData,
  generateSessionId,
  generateEventId,
  DEFAULT_RESEARCH_CONTEXT,
  DEFAULT_METADATA
} from './research-types';
import { Artwork, DialogueMessage, UserProgress } from './types';
import { getCurrentTimestamp } from './utils';

// 研究数据收集器类
class ResearchDataCollector {
  private static instance: ResearchDataCollector;
  private currentSessionId: string;
  private currentProcessId: string | null = null;
  private currentCaseId: string | null = null;

  // 数据存储键名
  private readonly RESEARCH_EVENTS_KEY = 'temporal-research-events';
  private readonly CREATION_PROCESSES_KEY = 'temporal-creation-processes';
  private readonly LEARNING_SESSIONS_KEY = 'temporal-learning-sessions';
  private readonly PORTFOLIO_CASES_KEY = 'temporal-portfolio-cases';

  // 缓存
  private eventsCache: ResearchEvent[] = [];
  private processesCache: CreationProcess[] = [];
  private sessionsCache: LearningSession[] = [];
  private casesCache: PortfolioCase[] = [];

  private constructor() {
    this.currentSessionId = generateSessionId();
    this.loadCachedData();
  }

  static getInstance(): ResearchDataCollector {
    if (!ResearchDataCollector.instance) {
      ResearchDataCollector.instance = new ResearchDataCollector();
    }
    return ResearchDataCollector.instance;
  }

  // 加载缓存数据
  private loadCachedData(): void {
    try {
      if (typeof window !== 'undefined') {
        const eventsStr = localStorage.getItem(this.RESEARCH_EVENTS_KEY);
        const processesStr = localStorage.getItem(this.CREATION_PROCESSES_KEY);
        const sessionsStr = localStorage.getItem(this.LEARNING_SESSIONS_KEY);
        const casesStr = localStorage.getItem(this.PORTFOLIO_CASES_KEY);

        this.eventsCache = eventsStr ? JSON.parse(eventsStr) : [];
        this.processesCache = processesStr ? JSON.parse(processesStr) : [];
        this.sessionsCache = sessionsStr ? JSON.parse(sessionsStr) : [];
        this.casesCache = casesStr ? JSON.parse(casesStr) : [];
      }
    } catch (error) {
      console.warn('Failed to load research data:', error);
      this.clearAllData();
    }
  }

  // 保存数据到缓存
  private saveToCache(): void {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.RESEARCH_EVENTS_KEY, JSON.stringify(this.eventsCache));
        localStorage.setItem(this.CREATION_PROCESSES_KEY, JSON.stringify(this.processesCache));
        localStorage.setItem(this.LEARNING_SESSIONS_KEY, JSON.stringify(this.sessionsCache));
        localStorage.setItem(this.PORTFOLIO_CASES_KEY, JSON.stringify(this.casesCache));
      }
    } catch (error) {
      console.warn('Failed to save research data:', error);
    }
  }

  // ==================== 事件记录 ====================

  recordEvent(type: ResearchEventType, data: Record<string, any>): ResearchEvent {
    const event: ResearchEvent = {
      id: generateEventId(),
      type,
      timestamp: getCurrentTimestamp(),
      sessionId: this.currentSessionId,
      data,
      context: DEFAULT_RESEARCH_CONTEXT,
      metadata: {
        ...DEFAULT_METADATA as { version: string; source: 'web' | 'mobile'; researchMode: boolean },
        researchMode: this.isInResearchMode()
      }
    };

    this.eventsCache.push(event);
    this.saveToCache();

    return event;
  }

  // 记录作品创建事件
  recordArtworkCreated(artwork: Artwork, processId?: string): ResearchEvent {
    return this.recordEvent('artwork_created', {
      artwork,
      processId: processId || this.currentProcessId,
      caseId: this.currentCaseId
    });
  }

  // 记录视频生成事件
  recordVideoGenerated(result: any, sessionId: string): ResearchEvent {
    return this.recordEvent('video_generated', {
      result,
      libtvSessionId: sessionId,
      processId: this.currentProcessId,
      caseId: this.currentCaseId
    });
  }

  // 记录参数调整事件
  recordParameterChange(
    parameter: ParameterChange['parameter'],
    oldValue: any,
    newValue: any,
    reason?: ParameterChange['reason']
  ): ResearchEvent {
    return this.recordEvent('parameter_adjusted', {
      parameter,
      oldValue,
      newValue,
      reason: reason || 'user_adjustment',
      processId: this.currentProcessId,
      caseId: this.currentCaseId
    });
  }

  // 记录成就解锁事件
  recordAchievementUnlocked(achievementName: string): ResearchEvent {
    return this.recordEvent('achievement_unlocked', {
      achievement: achievementName,
      processId: this.currentProcessId,
      caseId: this.currentCaseId
    });
  }

  // ==================== 创作过程跟踪 ====================

  startCreationProcess(artworkId: string, initialParameters: any): string {
    const processId = `process_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const process: CreationProcess = {
      id: processId,
      artworkId,
      startTime: getCurrentTimestamp(),
      endTime: getCurrentTimestamp(), // 初始化为相同时间，结束时更新
      duration: 0,
      parameterChanges: [],
      actions: [],
      result: { artwork: null }
    };

    this.currentProcessId = processId;
    this.processesCache.push(process);
    this.saveToCache();

    // 记录开始事件
    this.recordEvent('page_visited', {
      page: '/creation',
      action: 'start_creation',
      processId,
      initialParameters
    });

    return processId;
  }

  addParameterChange(
    parameter: ParameterChange['parameter'],
    oldValue: any,
    newValue: any,
    reason?: ParameterChange['reason']
  ): void {
    if (!this.currentProcessId) return;

    const change: ParameterChange = {
      timestamp: getCurrentTimestamp(),
      parameter,
      oldValue,
      newValue,
      reason
    };

    // 找到当前创作过程
    const process = this.processesCache.find(p => p.id === this.currentProcessId);
    if (process) {
      process.parameterChanges.push(change);
      this.saveToCache();

      // 同时记录事件
      this.recordParameterChange(parameter, oldValue, newValue, reason);
    }
  }

  addUserAction(type: UserAction['type'], target: string, details?: Record<string, any>): void {
    if (!this.currentProcessId) return;

    const action: UserAction = {
      timestamp: getCurrentTimestamp(),
      type,
      target,
      details
    };

    const process = this.processesCache.find(p => p.id === this.currentProcessId);
    if (process) {
      process.actions.push(action);
      this.saveToCache();
    }
  }

  completeCreationProcess(result: any): void {
    if (!this.currentProcessId) return;

    const process = this.processesCache.find(p => p.id === this.currentProcessId);
    if (process) {
      process.endTime = getCurrentTimestamp();
      process.duration = new Date(process.endTime).getTime() - new Date(process.startTime).getTime();
      process.result = result;
      this.saveToCache();

      // 重置当前过程ID
      this.currentProcessId = null;
    }
  }

  // ==================== Annotated Portfolio 案例管理 ====================

  createPortfolioCase(
    title: string,
    description: string,
    artwork: any,
    creationProcessId: string
  ): string {
    const caseId = `case_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const portfolioCase: PortfolioCase = {
      id: caseId,
      title,
      description,
      createdAt: getCurrentTimestamp(),
      artwork,
      creationProcess: this.processesCache.find(p => p.id === creationProcessId) || {} as CreationProcess,
      annotations: [],
      reflections: [],
      tags: ['水墨创作', '学习体验'],
      themes: [],
      metadata: {
        caseNumber: this.casesCache.length + 1,
        exportable: true,
        anonymized: true
      }
    };

    this.currentCaseId = caseId;
    this.casesCache.push(portfolioCase);
    this.saveToCache();

    return caseId;
  }

  addAnnotation(
    caseId: string,
    type: Annotation['type'],
    content: string,
    author: Annotation['author'] = 'system'
  ): void {
    const annotation: Annotation = {
      id: `annotation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: getCurrentTimestamp(),
      type,
      content,
      author
    };

    const portfolioCase = this.casesCache.find(c => c.id === caseId);
    if (portfolioCase) {
      portfolioCase.annotations.push(annotation);
      this.saveToCache();
    }
  }

  addReflection(
    caseId: string,
    prompt: string,
    response: string,
    insights: string[] = [],
    learningOutcomes: string[] = []
  ): void {
    const reflection: Reflection = {
      id: `reflection_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: getCurrentTimestamp(),
      prompt,
      response,
      insights,
      learningOutcomes
    };

    const portfolioCase = this.casesCache.find(c => c.id === caseId);
    if (portfolioCase) {
      portfolioCase.reflections.push(reflection);
      this.saveToCache();
    }
  }

  // ==================== 学习会话跟踪 ====================

  startLearningSession(): string {
    const sessionId = `learn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const session: LearningSession = {
      id: sessionId,
      startTime: getCurrentTimestamp(),
      endTime: getCurrentTimestamp(),
      duration: 0,
      activities: {
        artworksCreated: 0,
        videosGenerated: 0,
        dialogueMessages: 0,
        lessonsCompleted: 0,
        achievementsUnlocked: 0
      },
      learningPath: {
        pagesVisited: [],
        sequence: [],
        transitions: []
      },
      engagement: {
        activeTime: 0,
        interactionCount: 0,
        focusAreas: []
      }
    };

    this.sessionsCache.push(session);
    this.saveToCache();

    return sessionId;
  }

  updateLearningSession(sessionId: string, updates: Partial<LearningSession>): void {
    const session = this.sessionsCache.find(s => s.id === sessionId);
    if (session) {
      Object.assign(session, updates);
      session.endTime = getCurrentTimestamp();
      session.duration = new Date(session.endTime).getTime() - new Date(session.startTime).getTime();
      this.saveToCache();
    }
  }

  // ==================== 数据查询和导出 ====================

  getAllEvents(): ResearchEvent[] {
    return [...this.eventsCache];
  }

  getAllProcesses(): CreationProcess[] {
    return [...this.processesCache];
  }

  getAllSessions(): LearningSession[] {
    return [...this.sessionsCache];
  }

  getAllCases(): PortfolioCase[] {
    return [...this.casesCache];
  }

  getCaseById(caseId: string): PortfolioCase | null {
    return this.casesCache.find(c => c.id === caseId) || null;
  }

  getEventsByType(type: ResearchEventType): ResearchEvent[] {
    return this.eventsCache.filter(event => event.type === type);
  }

  getProcessesByArtworkId(artworkId: string): CreationProcess[] {
    return this.processesCache.filter(process => process.artworkId === artworkId);
  }

  // 导出研究数据
  exportResearchData(): ResearchExportData {
    // 计算统计信息
    const totalEvents = this.eventsCache.length;
    const totalArtworks = this.processesCache.length;
    const totalVideos = this.eventsCache.filter(e => e.type === 'video_generated').length;
    const totalDialogueMessages = this.eventsCache.filter(e => e.type === 'dialogue_message').length;
    const totalLearningTime = this.sessionsCache.reduce((sum, session) => sum + session.duration, 0);
    const averageCreationTime = this.processesCache.length > 0
      ? this.processesCache.reduce((sum, process) => sum + process.duration, 0) / this.processesCache.length
      : 0;

    // 计算用户参与度分数（简化版）
    const interactionCount = this.eventsCache.length;
    const sessionCount = this.sessionsCache.length;
    const engagementScore = sessionCount > 0 ? interactionCount / sessionCount : 0;

    const exportData: ResearchExportData = {
      version: '1.0.0',
      exportedAt: getCurrentTimestamp(),
      events: this.eventsCache,
      creationProcesses: this.processesCache,
      learningSessions: this.sessionsCache,
      portfolioCases: this.casesCache,
      statistics: {
        totalEvents,
        totalArtworks,
        totalVideos,
        totalDialogueMessages,
        totalLearningTime,
        averageCreationTime,
        userEngagementScore: engagementScore
      },
      analysis: {
        commonPatterns: this.analyzeCommonPatterns(),
        learningTrajectories: this.analyzeLearningTrajectories(),
        artisticDevelopment: this.analyzeArtisticDevelopment(),
        technicalChallenges: this.analyzeTechnicalChallenges()
      }
    };

    return exportData;
  }

  // ==================== 分析工具 ====================

  private analyzeCommonPatterns(): string[] {
    const patterns: string[] = [];

    // 分析参数调整模式
    const inkChanges = this.eventsCache.filter(e =>
      e.type === 'parameter_adjusted' && e.data.parameter === 'inkDensity'
    );
    if (inkChanges.length > 10) {
      patterns.push('用户倾向于频繁调整墨色浓度');
    }

    // 分析创作流程模式
    const creationFlows = this.processesCache.map(process =>
      process.actions.map(action => action.type).join('→')
    );
    const mostCommonFlow = this.findMostCommon(creationFlows);
    if (mostCommonFlow) {
      patterns.push(`最常见的创作流程: ${mostCommonFlow}`);
    }

    return patterns;
  }

  private analyzeLearningTrajectories(): string[] {
    const trajectories: string[] = [];

    // 分析学习路径
    const sessionPaths = this.sessionsCache.map(session =>
      session.learningPath.pagesVisited.join(' → ')
    );

    if (sessionPaths.length > 0) {
      const commonPath = this.findMostCommon(sessionPaths);
      if (commonPath) {
        trajectories.push(`常见学习路径: ${commonPath}`);
      }
    }

    // 分析技能发展
    const inkLevels = this.processesCache.flatMap(process =>
      process.parameterChanges
        .filter(change => change.parameter === 'inkDensity')
        .map(change => change.newValue)
    );

    if (inkLevels.length > 5) {
      const avgInkLevel = inkLevels.reduce((sum, val) => sum + val, 0) / inkLevels.length;
      trajectories.push(`平均墨色浓度: ${avgInkLevel.toFixed(1)}%`);
    }

    return trajectories;
  }

  private analyzeArtisticDevelopment(): string[] {
    const developments: string[] = [];

    // 分析创作主题变化
    const compositionTypes = this.processesCache.flatMap(process =>
      process.parameterChanges
        .filter(change => change.parameter === 'composition')
        .map(change => change.newValue)
    );

    if (compositionTypes.length > 0) {
      const compositionCounts: Record<string, number> = {};
      compositionTypes.forEach(type => {
        compositionCounts[type] = (compositionCounts[type] || 0) + 1;
      });

      const mostCommonComposition = Object.entries(compositionCounts)
        .sort((a, b) => b[1] - a[1])[0];

      if (mostCommonComposition) {
        developments.push(`最常使用的构图: ${mostCommonComposition[0]} (${mostCommonComposition[1]}次)`);
      }
    }

    return developments;
  }

  private analyzeTechnicalChallenges(): string[] {
    const challenges: string[] = [];

    // 分析错误事件
    const errorEvents = this.eventsCache.filter(e => e.type === 'error_occurred');
    if (errorEvents.length > 0) {
      challenges.push(`遇到 ${errorEvents.length} 次技术错误`);

      // 分析最常见的错误类型
      const errorTypes = errorEvents.map(e => e.data.errorType || 'unknown');
      const errorCounts: Record<string, number> = {};
      errorTypes.forEach(type => {
        errorCounts[type] = (errorCounts[type] || 0) + 1;
      });

      const mostCommonError = Object.entries(errorCounts)
        .sort((a, b) => b[1] - a[1])[0];

      if (mostCommonError) {
        challenges.push(`最常见的错误类型: ${mostCommonError[0]} (${mostCommonError[1]}次)`);
      }
    }

    return challenges;
  }

  private findMostCommon<T>(items: T[]): T | null {
    if (items.length === 0) return null;

    const counts = new Map<T, number>();
    let maxCount = 0;
    let mostCommon: T | null = null;

    for (const item of items) {
      const count = (counts.get(item) || 0) + 1;
      counts.set(item, count);

      if (count > maxCount) {
        maxCount = count;
        mostCommon = item;
      }
    }

    return mostCommon;
  }

  // ==================== 数据管理 ====================

  clearAllData(): void {
    this.eventsCache = [];
    this.processesCache = [];
    this.sessionsCache = [];
    this.casesCache = [];
    this.currentProcessId = null;
    this.currentCaseId = null;

    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(this.RESEARCH_EVENTS_KEY);
        localStorage.removeItem(this.CREATION_PROCESSES_KEY);
        localStorage.removeItem(this.LEARNING_SESSIONS_KEY);
        localStorage.removeItem(this.PORTFOLIO_CASES_KEY);
      }
    } catch (error) {
      console.warn('Failed to clear research data:', error);
    }
  }

  // 检查是否在研究模式下
  private isInResearchMode(): boolean {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('research_mode_active') === 'true';
    }
    return false;
  }

  // 获取当前会话ID
  getCurrentSessionId(): string {
    return this.currentSessionId;
  }

  // 获取当前创作过程ID
  getCurrentProcessId(): string | null {
    return this.currentProcessId;
  }

  // 获取当前案例ID
  getCurrentCaseId(): string | null {
    return this.currentCaseId;
  }
}

// 导出单例实例
export const researchCollector = ResearchDataCollector.getInstance();

// React Hook（客户端组件使用）
export function useResearchCollection() {
  return {
    // 事件记录
    recordEvent: researchCollector.recordEvent.bind(researchCollector),
    recordArtworkCreated: researchCollector.recordArtworkCreated.bind(researchCollector),
    recordVideoGenerated: researchCollector.recordVideoGenerated.bind(researchCollector),
    recordParameterChange: researchCollector.recordParameterChange.bind(researchCollector),
    recordAchievementUnlocked: researchCollector.recordAchievementUnlocked.bind(researchCollector),

    // 创作过程跟踪
    startCreationProcess: researchCollector.startCreationProcess.bind(researchCollector),
    addParameterChange: researchCollector.addParameterChange.bind(researchCollector),
    addUserAction: researchCollector.addUserAction.bind(researchCollector),
    completeCreationProcess: researchCollector.completeCreationProcess.bind(researchCollector),

    // 案例管理
    createPortfolioCase: researchCollector.createPortfolioCase.bind(researchCollector),
    addAnnotation: researchCollector.addAnnotation.bind(researchCollector),
    addReflection: researchCollector.addReflection.bind(researchCollector),

    // 学习会话
    startLearningSession: researchCollector.startLearningSession.bind(researchCollector),
    updateLearningSession: researchCollector.updateLearningSession.bind(researchCollector),

    // 数据查询
    getAllEvents: researchCollector.getAllEvents.bind(researchCollector),
    getAllProcesses: researchCollector.getAllProcesses.bind(researchCollector),
    getAllSessions: researchCollector.getAllSessions.bind(researchCollector),
    getAllCases: researchCollector.getAllCases.bind(researchCollector),
    getCaseById: researchCollector.getCaseById.bind(researchCollector),
    getEventsByType: researchCollector.getEventsByType.bind(researchCollector),
    getProcessesByArtworkId: researchCollector.getProcessesByArtworkId.bind(researchCollector),

    // 数据导出
    exportResearchData: researchCollector.exportResearchData.bind(researchCollector),

    // 数据管理
    clearAllData: researchCollector.clearAllData.bind(researchCollector),

    // 状态获取
    getCurrentSessionId: researchCollector.getCurrentSessionId.bind(researchCollector),
    getCurrentProcessId: researchCollector.getCurrentProcessId.bind(researchCollector),
    getCurrentCaseId: researchCollector.getCurrentCaseId.bind(researchCollector)
  };
}