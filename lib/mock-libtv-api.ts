/**
 * LibTV Seedance 2.0 模拟API服务器
 * 用于离线演示和API故障时的优雅降级
 * 模拟真实API的行为和响应格式
 */

// 模拟数据：预生成的水墨风格视频示例
const DEMO_VIDEOS = [
  {
    id: 'demo_1',
    title: '山水水墨动画',
    description: '传统中国山水画风格，动态云雾效果',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    duration: 8,
    style: 'traditional_chinese_ink_wash',
    prompt: '生成一个中国水墨风格的动画视频，山水画风格，带有动态的墨迹效果',
    createdAt: '2026-04-09T10:30:00Z'
  },
  {
    id: 'demo_2',
    title: '花鸟水墨动画',
    description: '花鸟画风格，细腻的笔触和生动的色彩',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    duration: 6,
    style: 'flower_bird_ink_wash',
    prompt: '生成一个花鸟水墨画风格的动画，展现梅兰竹菊四君子',
    createdAt: '2026-04-09T11:15:00Z'
  },
  {
    id: 'demo_3',
    title: '泼墨抽象动画',
    description: '现代泼墨艺术风格，抽象的动态墨迹',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    duration: 10,
    style: 'splash_ink_abstract',
    prompt: '生成一个抽象泼墨风格的动画，墨色浓淡变化丰富',
    createdAt: '2026-04-09T12:45:00Z'
  }
];

// 模拟会话状态存储
interface MockSession {
  sessionId: string;
  projectUuid: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number; // 0-100
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
  }>;
  videoResult?: typeof DEMO_VIDEOS[0];
  createdAt: string;
  params?: any; // 存储生成参数
}

class MockLibTVAPI {
  private sessions: Map<string, MockSession> = new Map();
  private sessionCounter = 0;

  /**
   * 创建新的模拟会话
   */
  createSession(message?: string, params?: any): { sessionId: string; projectUuid: string } {
    this.sessionCounter++;
    const sessionId = `mock_session_${this.sessionCounter}_${Date.now()}`;
    const projectUuid = `mock_project_${this.sessionCounter}_${Date.now()}`;

    const session: MockSession = {
      sessionId,
      projectUuid,
      status: 'pending',
      progress: 0,
      messages: [],
      createdAt: new Date().toISOString(),
      params: params || {}
    };

    // 添加用户消息（如果有）
    if (message) {
      session.messages.push({
        role: 'user',
        content: message,
        timestamp: new Date().toISOString()
      });
    }

    // 添加初始系统消息
    session.messages.push({
      role: 'assistant',
      content: '已收到您的创作请求，正在准备生成水墨风格视频...',
      timestamp: new Date().toISOString()
    });

    this.sessions.set(sessionId, session);

    // 模拟后台处理
    setTimeout(() => this.processSession(sessionId), 1000);

    return { sessionId, projectUuid };
  }

  /**
   * 模拟视频生成处理过程
   */
  private async processSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    // 更新状态为处理中
    session.status = 'processing';
    session.messages.push({
      role: 'assistant',
      content: '正在分析水墨风格参数，准备生成动画...',
      timestamp: new Date().toISOString()
    });

    // 模拟处理进度
    const updateProgress = (progress: number) => {
      if (session) {
        session.progress = progress;

        // 在关键进度点添加消息
        if (progress === 25) {
          session.messages.push({
            role: 'assistant',
            content: '正在生成初始画面构图...',
            timestamp: new Date().toISOString()
          });
        } else if (progress === 50) {
          session.messages.push({
            role: 'assistant',
            content: '正在应用水墨风格渲染...',
            timestamp: new Date().toISOString()
          });
        } else if (progress === 75) {
          session.messages.push({
            role: 'assistant',
            content: '正在添加动态墨迹效果...',
            timestamp: new Date().toISOString()
          });
        }
      }
    };

    // 模拟逐步进度
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 300));
      updateProgress(i);
    }

    // 完成处理
    session.status = 'completed';
    session.progress = 100;

    // 根据风格参数选择演示视频
    let selectedVideo;
    if (session.params && session.params.style) {
      // 根据style筛选匹配的视频
      const matchingVideos = DEMO_VIDEOS.filter(video => video.style === session.params.style);
      selectedVideo = matchingVideos.length > 0
        ? matchingVideos[Math.floor(Math.random() * matchingVideos.length)]
        : DEMO_VIDEOS[Math.floor(Math.random() * DEMO_VIDEOS.length)];
    } else {
      // 没有style参数，随机选择
      selectedVideo = DEMO_VIDEOS[Math.floor(Math.random() * DEMO_VIDEOS.length)];
    }
    session.videoResult = selectedVideo;

    session.messages.push({
      role: 'assistant',
      content: `视频生成完成！作品《${selectedVideo.title}》已准备就绪。`,
      timestamp: new Date().toISOString()
    });

    session.messages.push({
      role: 'assistant',
      content: `您可以访问项目画布查看完整作品：https://www.liblib.tv/canvas?projectId=${session.projectUuid}`,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * 查询会话状态
   */
  querySession(sessionId: string): MockSession | null {
    const session = this.sessions.get(sessionId);
    return session || null;
  }

  /**
   * 获取所有演示视频
   */
  getDemoVideos(): typeof DEMO_VIDEOS {
    return DEMO_VIDEOS;
  }

  /**
   * 获取会话列表（用于研究者模式）
   */
  getAllSessions(): MockSession[] {
    return Array.from(this.sessions.values());
  }

  /**
   * 清除所有会话（用于测试）
   */
  clearAllSessions(): void {
    this.sessions.clear();
    this.sessionCounter = 0;
  }
}

// 导出单例实例
export const mockLibTVAPI = new MockLibTVAPI();

// 导出类型
export type { MockSession };
export { DEMO_VIDEOS };