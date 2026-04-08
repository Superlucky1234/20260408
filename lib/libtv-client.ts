/**
 * LibTV Seedance 2.0 统一API客户端
 * 支持真实API和模拟API切换
 * 提供水墨风格视频生成功能
 */

import { mockLibTVAPI } from './mock-libtv-api';

// API模式类型
export type ApiMode = 'real' | 'mock';

// 视频生成参数 - 基于dream-to-video-skill优化
export interface VideoGenerationParams {
  prompt: string;
  style?: 'traditional_chinese_ink_wash' | 'flower_bird_ink_wash' | 'splash_ink_abstract' | 'custom';
  duration?: number; // 秒 (3-15)
  motionStrength?: number; // 0-1，运动强度
  inkDensity?: number; // 0-1，墨色浓度

  // 基于dream-to-video-skill分析新增的精细控制参数
  cameraMotion?: 'static' | 'slow_pan' | 'zoom_in' | 'zoom_out' | 'rotating'; // 摄像机运动
  sceneTransition?: 'fade' | 'cut' | 'dissolve' | 'wipe'; // 场景过渡效果
  artisticStyle?: 'classical' | 'modern' | 'abstract' | 'realistic'; // 艺术风格
  colorTemperature?: 'warm' | 'cool' | 'neutral'; // 色温
  brushStrokeIntensity?: number; // 0-1，笔触强度
  compositionalBalance?: 'symmetrical' | 'asymmetrical' | 'rule_of_thirds'; // 构图平衡

  // 时序注意力参数（针对长视频一致性）
  keyframeInterval?: number; // 关键帧间隔（秒）
  temporalConsistency?: 'low' | 'medium' | 'high'; // 时间一致性
  rhythmPattern?: 'slow_flow' | 'medium_pace' | 'fast_cuts'; // 节奏模式

  // 高级艺术控制
  textureDetail?: 'low' | 'medium' | 'high'; // 纹理细节
  inkDiffusion?: number; // 0-1，墨迹扩散效果
  negativeSpace?: number; // 0-1，留白比例
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  errorType?: ErrorType;
  timestamp: string;
}

// 错误类型分类
export type ErrorType =
  | 'network_error'           // 网络连接错误
  | 'authentication_error'    // 认证失败
  | 'rate_limit_error'       // 频率限制
  | 'quota_exceeded_error'   // 配额用尽
  | 'api_error'              // API服务器错误
  | 'timeout_error'          // 请求超时
  | 'validation_error'       // 参数验证错误
  | 'unknown_error';         // 未知错误

// 重试配置
export interface RetryConfig {
  maxRetries: number;
  initialDelay: number; // 毫秒
  maxDelay: number; // 毫秒
  backoffFactor: number;
}

// 默认重试配置
export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2,
};

// 会话状态
export interface SessionStatus {
  sessionId: string;
  projectUuid: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
  }>;
  videoResult?: {
    id: string;
    title: string;
    description: string;
    videoUrl: string;
    thumbnail: string;
    duration: number;
    style: string;
  };
}

// 真实API客户端类（需要实现）
class RealLibTVClient {
  private apiBase: string;
  private accessKey: string;

  constructor(apiBase: string, accessKey: string) {
    this.apiBase = apiBase;
    this.accessKey = accessKey;
  }

  // 带重试的fetch请求
  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    retryConfig: RetryConfig = DEFAULT_RETRY_CONFIG
  ): Promise<Response> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= retryConfig.maxRetries; attempt++) {
      try {
        const response = await fetch(url, options);

        // 如果是5xx服务器错误，可能需要重试
        if (response.status >= 500 && response.status < 600 && attempt < retryConfig.maxRetries) {
          const delay = Math.min(
            retryConfig.initialDelay * Math.pow(retryConfig.backoffFactor, attempt),
            retryConfig.maxDelay
          );
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }

        return response;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // 如果是网络错误，重试
        if (attempt < retryConfig.maxRetries) {
          const delay = Math.min(
            retryConfig.initialDelay * Math.pow(retryConfig.backoffFactor, attempt),
            retryConfig.maxDelay
          );
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }
    }

    throw lastError || new Error('请求失败，达到最大重试次数');
  }

  // 错误分类函数
  private classifyError(statusCode: number, errorMessage: string): ErrorType {
    if (statusCode === 401 || statusCode === 403) {
      return 'authentication_error';
    } else if (statusCode === 429) {
      return 'rate_limit_error';
    } else if (statusCode === 402 || errorMessage.includes('quota') || errorMessage.includes('额度')) {
      return 'quota_exceeded_error';
    } else if (statusCode >= 500 && statusCode < 600) {
      return 'api_error';
    } else if (statusCode === 408 || errorMessage.includes('timeout') || errorMessage.includes('超时')) {
      return 'timeout_error';
    } else if (statusCode === 400 || errorMessage.includes('invalid') || errorMessage.includes('验证')) {
      return 'validation_error';
    } else if (errorMessage.includes('network') || errorMessage.includes('Network')) {
      return 'network_error';
    } else {
      return 'unknown_error';
    }
  }

  // 构建错误响应
  private buildErrorResponse(error: Error, statusCode?: number): ApiResponse {
    const errorMessage = error.message;
    const errorType = this.classifyError(statusCode || 0, errorMessage);

    let userFriendlyMessage = '视频生成服务暂时不可用，请稍后重试';

    switch (errorType) {
      case 'authentication_error':
        userFriendlyMessage = 'API认证失败，请检查API密钥配置';
        break;
      case 'rate_limit_error':
        userFriendlyMessage = '请求频率过高，请稍后重试';
        break;
      case 'quota_exceeded_error':
        userFriendlyMessage = 'API额度已用尽，请升级套餐或联系管理员';
        break;
      case 'network_error':
        userFriendlyMessage = '网络连接失败，请检查网络设置';
        break;
      case 'timeout_error':
        userFriendlyMessage = '请求超时，请检查网络连接或稍后重试';
        break;
      case 'validation_error':
        userFriendlyMessage = '参数验证失败，请检查输入参数';
        break;
    }

    return {
      success: false,
      error: userFriendlyMessage,
      errorType,
      timestamp: new Date().toISOString(),
    };
  }

  // 创建会话 - 基于dream-to-video-skill优化
  async createSession(params: VideoGenerationParams): Promise<ApiResponse<{ sessionId: string; projectUuid: string }>> {
    try {
      // 构建API请求体，包含水墨风格参数和新增的精细控制参数
      const requestBody: any = {
        message: params.prompt,
        style: params.style || 'traditional_chinese_ink_wash',
        duration: params.duration || 8,
        motion_strength: params.motionStrength || 0.7,
        ink_density: params.inkDensity || 0.8,
        // 其他可能的LibTV API参数
        model: 'seedance_2.0',
        aspect_ratio: '16:9',
        quality: 'high'
      };

      // 添加基于dream-to-video-skill的精细控制参数
      if (params.cameraMotion) requestBody.camera_motion = params.cameraMotion;
      if (params.sceneTransition) requestBody.scene_transition = params.sceneTransition;
      if (params.artisticStyle) requestBody.artistic_style = params.artisticStyle;
      if (params.colorTemperature) requestBody.color_temperature = params.colorTemperature;
      if (params.brushStrokeIntensity !== undefined) requestBody.brush_stroke_intensity = params.brushStrokeIntensity;
      if (params.compositionalBalance) requestBody.compositional_balance = params.compositionalBalance;

      // 时序注意力参数
      if (params.keyframeInterval) requestBody.keyframe_interval = params.keyframeInterval;
      if (params.temporalConsistency) requestBody.temporal_consistency = params.temporalConsistency;
      if (params.rhythmPattern) requestBody.rhythm_pattern = params.rhythmPattern;

      // 高级艺术控制
      if (params.textureDetail) requestBody.texture_detail = params.textureDetail;
      if (params.inkDiffusion !== undefined) requestBody.ink_diffusion = params.inkDiffusion;
      if (params.negativeSpace !== undefined) requestBody.negative_space = params.negativeSpace;

      // 添加dream-to-video-skill风格的控制标签
      requestBody.control_tags = [
        'chinese_ink_wash',
        'artistic_video',
        'parameter_controlled',
        params.temporalConsistency ? `temporal_${params.temporalConsistency}` : 'temporal_medium',
        params.artisticStyle ? `style_${params.artisticStyle}` : 'style_classical'
      ].filter(Boolean);

      const response = await this.fetchWithRetry(`${this.apiBase}/openapi/session`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        const error = new Error(`API请求失败: ${response.status} - ${errorText}`);
        return this.buildErrorResponse(error, response.status);
      }

      const data = await response.json();
      return {
        success: true,
        data: data.data,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return this.buildErrorResponse(
        error instanceof Error ? error : new Error(String(error))
      );
    }
  }

  // 查询会话状态
  async querySession(sessionId: string): Promise<ApiResponse<SessionStatus>> {
    try {
      const response = await this.fetchWithRetry(`${this.apiBase}/openapi/session/${sessionId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.accessKey}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        const error = new Error(`API查询失败: ${response.status} - ${errorText}`);
        return this.buildErrorResponse(error, response.status);
      }

      const data = await response.json();

      // 转换API响应到统一格式
      const sessionData = data.data || {};
      const messages = sessionData.messages || [];

      // 尝试解析进度状态
      let status: SessionStatus['status'] = 'pending';
      let progress = 0;

      if (messages.length > 0) {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage.content.includes('完成') || lastMessage.content.includes('成功')) {
          status = 'completed';
          progress = 100;
        } else if (messages.length > 2) {
          status = 'processing';
          progress = 50;
        }
      }

      return {
        success: true,
        data: {
          sessionId,
          projectUuid: sessionData.projectUuid || '',
          status,
          progress,
          messages: messages.map((msg: any) => ({
            role: msg.role || 'assistant',
            content: msg.content || '',
            timestamp: msg.timestamp || new Date().toISOString(),
          })),
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return this.buildErrorResponse(
        error instanceof Error ? error : new Error(String(error))
      );
    }
  }
}

// 模拟API客户端类
class MockLibTVClient {
  // 创建会话
  async createSession(params: VideoGenerationParams): Promise<ApiResponse<{ sessionId: string; projectUuid: string }>> {
    try {
      const result = mockLibTVAPI.createSession(params.prompt, params);

      return {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // 查询会话状态
  async querySession(sessionId: string): Promise<ApiResponse<SessionStatus>> {
    try {
      const session = mockLibTVAPI.querySession(sessionId);

      if (!session) {
        return {
          success: false,
          error: '会话不存在或已过期',
          timestamp: new Date().toISOString(),
        };
      }

      return {
        success: true,
        data: {
          sessionId: session.sessionId,
          projectUuid: session.projectUuid,
          status: session.status,
          progress: session.progress,
          messages: session.messages,
          videoResult: session.videoResult,
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // 获取演示视频列表
  async getDemoVideos() {
    return {
      success: true,
      data: mockLibTVAPI.getDemoVideos(),
      timestamp: new Date().toISOString(),
    };
  }
}

// 统一API客户端工厂
class LibTVClientFactory {
  private static instance: RealLibTVClient | MockLibTVClient | null = null;
  private static currentMode: ApiMode = 'mock';

  static getClient(mode?: ApiMode): RealLibTVClient | MockLibTVClient {
    const targetMode = mode || process.env.NEXT_PUBLIC_API_MODE as ApiMode || 'mock';

    // 如果模式改变或实例不存在，创建新实例
    if (!this.instance || this.currentMode !== targetMode) {
      this.currentMode = targetMode;

      if (targetMode === 'real') {
        const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://im.liblib.tv';
        const accessKey = process.env.NEXT_PUBLIC_ACCESS_KEY || '';

        if (!accessKey) {
          console.warn('真实API模式需要设置NEXT_PUBLIC_ACCESS_KEY环境变量');
          // 回退到模拟模式
          this.currentMode = 'mock';
          this.instance = new MockLibTVClient();
        } else {
          this.instance = new RealLibTVClient(apiBase, accessKey);
        }
      } else {
        this.instance = new MockLibTVClient();
      }
    }

    return this.instance;
  }

  // 获取当前模式
  static getCurrentMode(): ApiMode {
    return this.currentMode;
  }

  // 切换模式
  static setMode(mode: ApiMode): void {
    this.currentMode = mode;
    this.instance = null; // 强制下次获取时重新创建实例
  }
}

// 导出便捷函数
export const libtvClientHelper = {
  // 判断是否应该降级到模拟模式
  shouldFallbackToMock(errorType: ErrorType): boolean {
    // 以下错误类型触发自动降级
    const fallbackErrorTypes: ErrorType[] = [
      'network_error',
      'authentication_error',
      'rate_limit_error',
      'quota_exceeded_error',
      'api_error',
      'timeout_error',
    ];
    return fallbackErrorTypes.includes(errorType);
  },

  // 创建视频生成会话（带自动降级）
  async createVideoSession(params: VideoGenerationParams) {
    const client = LibTVClientFactory.getClient();
    const result = await client.createSession(params);

    // 如果当前是真实API模式且失败，尝试自动降级到模拟模式
    if (
      !result.success &&
      LibTVClientFactory.getCurrentMode() === 'real' &&
      result.errorType &&
      this.shouldFallbackToMock(result.errorType)
    ) {
      console.warn(`真实API失败 (${result.errorType})，自动降级到模拟模式`);

      // 切换到模拟模式
      LibTVClientFactory.setMode('mock');
      const mockClient = LibTVClientFactory.getClient();

      // 使用模拟模式重试
      const fallbackResult = await mockClient.createSession(params);

      // 在结果中添加降级标记
      if (fallbackResult.success) {
        return {
          ...fallbackResult,
          data: {
            ...fallbackResult.data,
            _fallback: true, // 标记为降级结果
            _originalError: result.error,
            _originalErrorType: result.errorType,
          },
        };
      }

      return fallbackResult;
    }

    return result;
  },

  // 查询会话状态（带自动降级）
  async querySessionStatus(sessionId: string) {
    const client = LibTVClientFactory.getClient();
    const result = await client.querySession(sessionId);

    // 如果当前是真实API模式且失败，尝试自动降级到模拟模式
    if (
      !result.success &&
      LibTVClientFactory.getCurrentMode() === 'real' &&
      result.errorType &&
      this.shouldFallbackToMock(result.errorType)
    ) {
      console.warn(`真实API查询失败 (${result.errorType})，自动降级到模拟模式`);

      // 切换到模拟模式
      LibTVClientFactory.setMode('mock');

      // 对于查询会话，模拟模式可能没有相同的sessionId
      // 返回一个模拟的会话状态，标记为降级
      return {
        success: true,
        data: {
          sessionId,
          projectUuid: `mock_fallback_${Date.now()}`,
          status: 'processing' as const,
          progress: 50,
          messages: [
            {
              role: 'assistant' as const,
              content: '由于真实API暂时不可用，已切换到模拟模式继续演示。',
              timestamp: new Date().toISOString(),
            },
          ],
          _fallback: true,
          _originalError: result.error,
          _originalErrorType: result.errorType,
        },
        timestamp: new Date().toISOString(),
      };
    }

    return result;
  },

  // 获取演示视频列表（模拟模式专用）
  async getDemoVideos() {
    const client = LibTVClientFactory.getClient();
    if (client instanceof MockLibTVClient) {
      return client.getDemoVideos();
    }
    return {
      success: true,
      data: [],
      timestamp: new Date().toISOString(),
    };
  },

  // 获取当前API模式
  getCurrentMode(): ApiMode {
    return LibTVClientFactory.getCurrentMode();
  },

  // 切换API模式
  setMode(mode: ApiMode): void {
    LibTVClientFactory.setMode(mode);
  },

  // 测试API连接
  async testConnection(): Promise<ApiResponse<{ mode: ApiMode; connected: boolean }>> {
    try {
      const mode = this.getCurrentMode();

      if (mode === 'real') {
        // 测试真实API连接
        const result = await this.createVideoSession({
          prompt: '测试连接',
        });

        return {
          success: result.success,
          data: {
            mode: 'real',
            connected: result.success,
          },
          error: result.error,
          timestamp: new Date().toISOString(),
        };
      } else {
        // 模拟模式总是连接的
        return {
          success: true,
          data: {
            mode: 'mock',
            connected: true,
          },
          timestamp: new Date().toISOString(),
        };
      }
    } catch (error) {
      return {
        success: false,
        data: {
          mode: this.getCurrentMode(),
          connected: false,
        },
        error: error instanceof Error ? error.message : '未知错误',
        timestamp: new Date().toISOString(),
      };
    }
  },
};

// 命名导出
// export { libtvClientHelper }; // 已经在上面导出
// 类型已经在上面导出了
// export type { VideoGenerationParams, ApiResponse, SessionStatus, ApiMode };

// 默认导出
export default libtvClientHelper;