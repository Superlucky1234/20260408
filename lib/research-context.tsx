/**
 * 研究模式上下文
 * 提供双模式切换功能：普通用户模式 + 密码保护的研究者模式
 */

'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 模式类型
export type ResearchMode = 'user' | 'researcher';

// 上下文类型
interface ResearchContextType {
  mode: ResearchMode;
  isResearcherMode: boolean;
  enterResearcherMode: (password: string) => boolean;
  exitResearcherMode: () => void;
  toggleMode: () => void;
  lastModeSwitch: Date | null;
}

// 创建上下文
const ResearchContext = createContext<ResearchContextType | undefined>(undefined);

// 提供者属性
interface ResearchProviderProps {
  children: ReactNode;
  defaultMode?: ResearchMode;
  researcherPassword?: string;
  sessionTimeoutMinutes?: number;
}

/**
 * 研究模式提供者组件
 * 管理双模式切换和密码验证
 */
export function ResearchProvider({
  children,
  defaultMode = 'user',
  researcherPassword = process.env.NEXT_PUBLIC_RESEARCHER_PASSWORD || '论文演示专用密码',
  sessionTimeoutMinutes = 30,
}: ResearchProviderProps) {
  const [mode, setMode] = useState<ResearchMode>(defaultMode);
  const [lastModeSwitch, setLastModeSwitch] = useState<Date | null>(null);

  // 检查会话是否过期
  useEffect(() => {
    if (mode === 'researcher' && lastModeSwitch) {
      const checkSessionExpiry = () => {
        const now = new Date();
        const expiryTime = new Date(lastModeSwitch.getTime() + sessionTimeoutMinutes * 60000);

        if (now > expiryTime) {
          // 会话过期，自动退出研究者模式
          setMode('user');
          setLastModeSwitch(null);
          console.log('研究者模式会话已过期');
        }
      };

      // 每分钟检查一次
      const intervalId = setInterval(checkSessionExpiry, 60000);
      return () => clearInterval(intervalId);
    }
  }, [mode, lastModeSwitch, sessionTimeoutMinutes]);

  // 进入研究者模式（需要密码验证）
  const enterResearcherMode = (password: string): boolean => {
    if (password === researcherPassword) {
      setMode('researcher');
      setLastModeSwitch(new Date());

      // 保存到localStorage（可选，用于页面刷新后保持状态）
      if (typeof window !== 'undefined') {
        localStorage.setItem('research_mode_active', 'true');
        localStorage.setItem('research_mode_entered', new Date().toISOString());
      }

      console.log('成功进入研究者模式');
      return true;
    }
    return false;
  };

  // 退出研究者模式
  const exitResearcherMode = () => {
    setMode('user');
    setLastModeSwitch(null);

    // 清除localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('research_mode_active');
      localStorage.removeItem('research_mode_entered');
    }

    console.log('已退出研究者模式');
  };

  // 切换模式（仅在研究者模式下可以切换到用户模式）
  const toggleMode = () => {
    if (mode === 'user') {
      // 需要密码才能切换到研究者模式，所以这里只处理退出研究者模式
      return;
    }
    exitResearcherMode();
  };

  // 初始化：检查localStorage中是否有活动的研究者会话
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isActive = localStorage.getItem('research_mode_active') === 'true';
      const enteredTimeStr = localStorage.getItem('research_mode_entered');

      if (isActive && enteredTimeStr) {
        const enteredTime = new Date(enteredTimeStr);
        const now = new Date();
        const expiryTime = new Date(enteredTime.getTime() + sessionTimeoutMinutes * 60000);

        if (now <= expiryTime) {
          // 会话仍然有效
          setMode('researcher');
          setLastModeSwitch(enteredTime);
        } else {
          // 会话已过期，清除localStorage
          localStorage.removeItem('research_mode_active');
          localStorage.removeItem('research_mode_entered');
        }
      }
    }
  }, [sessionTimeoutMinutes]);

  const contextValue: ResearchContextType = {
    mode,
    isResearcherMode: mode === 'researcher',
    enterResearcherMode,
    exitResearcherMode,
    toggleMode,
    lastModeSwitch,
  };

  return (
    <ResearchContext.Provider value={contextValue}>
      {children}
    </ResearchContext.Provider>
  );
}

/**
 * 使用研究模式的钩子
 */
export function useResearch() {
  const context = useContext(ResearchContext);

  if (context === undefined) {
    throw new Error('useResearch必须在ResearchProvider内使用');
  }

  return context;
}

/**
 * 保护组件：仅在研究者模式下显示
 */
export function ResearcherOnly({ children }: { children: ReactNode }) {
  const { isResearcherMode } = useResearch();

  if (!isResearcherMode) {
    return null;
  }

  return <>{children}</>;
}

/**
 * 用户模式组件：仅在用户模式下显示
 */
export function UserOnly({ children }: { children: ReactNode }) {
  const { isResearcherMode } = useResearch();

  if (isResearcherMode) {
    return null;
  }

  return <>{children}</>;
}

/**
 * 密码验证组件
 */
export function PasswordVerification({
  onSuccess,
  onCancel,
}: {
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { enterResearcherMode } = useResearch();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (enterResearcherMode(password)) {
      setPassword('');
      onSuccess?.();
    } else {
      setError('密码错误');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in slide-in-from-bottom-4">
        <h2 className="text-2xl font-serif font-bold text-ink-dark mb-2">
          研究者模式验证
        </h2>
        <p className="text-ink/60 mb-6">
          请输入研究密码以访问研究者功能
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-medium text-ink-dark mb-2">
              研究密码
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-ink/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-mineral-green focus:border-transparent"
              placeholder="输入研究密码"
              autoComplete="off"
              autoFocus
            />
            {error && (
              <p className="mt-2 text-sm text-red-500">{error}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-gradient-to-r from-ink-dark to-vermilion text-white rounded-lg font-medium hover:shadow-lg transition-shadow focus-visible-ring"
            >
              验证进入
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 border border-ink/20 rounded-lg font-medium hover:bg-ink/5 transition-colors focus-visible-ring"
            >
              取消
            </button>
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-ink/10 text-sm text-ink/50">
          <p>• 研究者模式提供研究数据收集和分析功能</p>
          <p>• 会话将在30分钟后自动过期</p>
          <p>• 请勿在演示中泄露研究密码</p>
        </div>
      </div>
    </div>
  );
}