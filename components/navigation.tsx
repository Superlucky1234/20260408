"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useResearch, PasswordVerification } from '@/lib/research-context';
import { useLocalStorage } from '@/lib/local-storage';

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);

  const { mode, isResearcherMode, exitResearcherMode } = useResearch();
  const storage = useLocalStorage();

  const navItems = [
    { name: '时空地图', href: '/' },
    { name: '黄公望对话', href: '/dialogue' },
    { name: '水墨创作', href: '/creation' },
    { name: '个人中心', href: '/profile' },
  ];

  // 长按logo开始计时
  const handleLogoPressStart = () => {
    const timer = setTimeout(() => {
      // 长按5秒后显示密码输入模态框
      setShowPasswordModal(true);
    }, 5000); // 5秒长按

    setLongPressTimer(timer);
  };

  // 松开logo取消计时
  const handleLogoPressEnd = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  };

  // 处理密码验证成功
  const handlePasswordSuccess = () => {
    setShowPasswordModal(false);
    // 触发研究者模式解锁成就事件
    storage.triggerEvent('researcher_mode_activated');
  };

  // 处理密码验证取消
  const handlePasswordCancel = () => {
    setShowPasswordModal(false);
  };

  // 退出研究者模式
  const handleExitResearcherMode = () => {
    if (confirm('确定要退出研究者模式吗？')) {
      exitResearcherMode();
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b border-ink/10 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo - 隐藏入口 */}
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-dark text-white cursor-pointer relative group"
                onMouseDown={handleLogoPressStart}
                onMouseUp={handleLogoPressEnd}
                onMouseLeave={handleLogoPressEnd}
                onTouchStart={handleLogoPressStart}
                onTouchEnd={handleLogoPressEnd}
                title={isResearcherMode ? '研究者模式已激活' : '长按5秒进入研究者模式'}
              >
                <span className="text-xl font-serif">时</span>

                {/* 长按提示 */}
                {!isResearcherMode && (
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-ink-dark text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    长按5秒进入研究者模式
                  </div>
                )}

                {/* 研究者模式指示器 */}
                {isResearcherMode && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-vermilion rounded-full border-2 border-white"></div>
                )}
              </div>
              <div>
                <h1 className="text-xl font-serif font-bold text-ink-dark">
                  时空对话者
                  {isResearcherMode && (
                    <span className="ml-2 text-xs bg-vermilion/20 text-vermilion px-2 py-0.5 rounded-full">
                      研究者模式
                    </span>
                  )}
                </h1>
                <p className="text-xs text-ink/60">Traditional Art Dialogue Platform</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-sm font-medium text-ink/70 hover:text-vermilion transition-colors relative group"
                >
                  {item.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-vermilion group-hover:w-full transition-all duration-300"></span>
                </Link>
              ))}

              {/* 研究者模式控制 */}
              {isResearcherMode ? (
                <>
                  <button
                    className="px-4 py-2 bg-mineral-green text-white rounded-full text-sm font-medium hover:bg-mineral-green/80 transition-colors"
                    onClick={() => window.open('/researcher', '_blank')}
                  >
                    研究者面板
                  </button>
                  <button
                    className="px-4 py-2 border border-ink/20 rounded-full text-sm font-medium hover:bg-ink/5 transition-colors"
                    onClick={handleExitResearcherMode}
                  >
                    退出研究者模式
                  </button>
                </>
              ) : (
                <button className="px-4 py-2 bg-ink-dark text-white rounded-full text-sm font-medium hover:bg-ink transition-colors">
                  开始学习
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden flex flex-col gap-1.5"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span className={`w-6 h-0.5 bg-ink-dark transition-all ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-ink-dark transition-all ${isMenuOpen ? 'opacity-0' : 'opacity-100'}`}></span>
              <span className={`w-6 h-0.5 bg-ink-dark transition-all ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden border-t border-ink/10 py-4 animate-slide-up">
              <div className="flex flex-col gap-3">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="py-2 px-4 text-ink/70 hover:text-vermilion hover:bg-ink/5 rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}

                {/* 移动端研究者模式控制 */}
                {isResearcherMode ? (
                  <>
                    <button
                      className="py-2 px-4 bg-mineral-green text-white rounded-lg text-sm font-medium hover:bg-mineral-green/80 transition-colors"
                      onClick={() => {
                        window.open('/researcher', '_blank');
                        setIsMenuOpen(false);
                      }}
                    >
                      研究者面板
                    </button>
                    <button
                      className="py-2 px-4 border border-ink/20 rounded-lg text-sm font-medium hover:bg-ink/5 transition-colors"
                      onClick={() => {
                        handleExitResearcherMode();
                        setIsMenuOpen(false);
                      }}
                    >
                      退出研究者模式
                    </button>
                  </>
                ) : (
                  <button className="py-2 px-4 bg-ink-dark text-white rounded-lg text-sm font-medium hover:bg-ink transition-colors">
                    开始学习
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* 密码验证模态框 */}
      {showPasswordModal && (
        <PasswordVerification
          onSuccess={handlePasswordSuccess}
          onCancel={handlePasswordCancel}
        />
      )}
    </>
  );
}