'use client';

import { ReactNode, useEffect, useState } from 'react';

// PageTransition - 页面过渡动画
export function PageTransition({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className={`transition-all duration-700 ${
        mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      {children}
    </div>
  );
}

// GradientBorderCard - 渐变边框卡片
export function GradientBorderCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative p-px rounded-2xl bg-gradient-to-r from-vermilion via-mineral-green to-mineral-blue ${className}`}>
      <div className="relative bg-white rounded-2xl p-6">
        {children}
      </div>
    </div>
  );
}

// HoverCard - 悬浮卡片效果
export function HoverCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`relative transition-all duration-300 ${
        isHovered ? 'scale-[1.02] shadow-2xl' : 'scale-100 shadow-lg'
      } ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      {isHovered && (
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-vermilion/10 to-mineral-green/10 -z-10" />
      )}
    </div>
  );
}

// EnhancedProgressBar - 增强进度条
export function EnhancedProgressBar({
  value,
  max = 100,
  showLabel = true,
  label,
  color = 'gradient'
}: {
  value: number;
  max?: number;
  showLabel?: boolean;
  label?: string;
  color?: 'gradient' | 'vermilion' | 'mineral-green' | 'mineral-blue';
}) {
  const percentage = (value / max) * 100;
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValue(percentage);
    }, 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  const colorClasses = {
    gradient: 'bg-gradient-to-r from-vermilion to-mineral-green',
    vermilion: 'bg-vermilion',
    'mineral-green': 'bg-mineral-green',
    'mineral-blue': 'bg-mineral-blue',
  };

  return (
    <div className="space-y-2">
      {showLabel && (
        <div className="flex justify-between">
          <span className="text-sm font-medium text-ink-dark">{label || '进度'}</span>
          <span className="text-sm font-bold text-vermilion">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className="h-3 bg-ink/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${colorClasses[color]}`}
          style={{ width: `${animatedValue}%` }}
        />
      </div>
    </div>
  );
}

// InteractiveFeedback - 交互反馈组件
export function InteractiveFeedback({
  children,
  feedback = 'scale',
  className = ''
}: {
  children: ReactNode;
  feedback?: 'scale' | 'glow' | 'both';
  className?: string;
}) {
  const [isActive, setIsActive] = useState(false);

  const feedbackClasses = {
    scale: 'active:scale-95',
    glow: 'active:shadow-[0_0_20px_rgba(230,57,70,0.3)]',
    both: 'active:scale-95 active:shadow-[0_0_20px_rgba(230,57,70,0.3)]',
  };

  return (
    <div
      className={`transition-transform duration-200 ${feedbackClasses[feedback]} ${className}`}
      onMouseDown={() => setIsActive(true)}
      onMouseUp={() => setIsActive(false)}
      onMouseLeave={() => setIsActive(false)}
    >
      {children}
    </div>
  );
}

// Tooltip - 工具提示
export function Tooltip({
  text,
  children,
  position = 'top'
}: {
  text: string;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}) {
  const [visible, setVisible] = useState(false);

  const positionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
  };

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
      >
        {children}
      </div>
      {visible && (
        <div
          className={`absolute z-50 px-3 py-2 text-sm text-white bg-ink-dark rounded-lg shadow-xl whitespace-nowrap ${positionClasses[position]}`}
        >
          {text}
          <div className={`absolute w-2 h-2 bg-ink-dark transform rotate-45 ${
            position === 'top' ? 'top-full -translate-x-1/2 left-1/2 -mt-1' :
            position === 'bottom' ? 'bottom-full -translate-x-1/2 left-1/2 -mb-1' :
            position === 'left' ? 'left-full -translate-y-1/2 top-1/2 -mr-1' :
            'right-full -translate-y-1/2 top-1/2 -ml-1'
          }`} />
        </div>
      )}
    </div>
  );
}

// InkSpreadAnimation - 水墨扩散动画
export function InkSpreadAnimation({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimate(true);
    }, delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div className={`transition-all duration-1000 ${animate ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
      {children}
    </div>
  );
}