"use client";

import { ReactNode } from 'react';

// 加载状态组件
export function LoadingSpinner({ size = "md", text = "加载中..." }: { size?: "sm" | "md" | "lg"; text?: string }) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8"
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizeClasses[size]} border-2 border-ink/20 border-t-ink-dark rounded-full animate-spin`}></div>
      {text && <p className="text-sm text-ink/60">{text}</p>}
    </div>
  );
}

// 骨架屏组件
export function SkeletonCard({ height = "h-32", width = "w-full", rounded = "rounded-xl" }: {
  height?: string;
  width?: string;
  rounded?: string;
}) {
  return (
    <div className={`${height} ${width} ${rounded} bg-gradient-to-r from-ink/10 via-ink/5 to-ink/10 animate-pulse`}></div>
  );
}

// 徽章动画组件
export function BadgeAnimation({ children, earned = true }: { children: ReactNode; earned?: boolean }) {
  return (
    <div className={`relative ${earned ? 'animate-badge-unlock' : 'opacity-40'}`}>
      {children}
      {earned && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-vermilion/20 to-mineral-green/20 animate-ping opacity-30"></div>
      )}
    </div>
  );
}

// 水墨扩散动画
export function InkSpreadAnimation({ children }: { children: ReactNode }) {
  return (
    <div className="animate-ink-spread">
      {children}
    </div>
  );
}

// 悬停卡片效果
export function HoverCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${className}`}>
      {children}
    </div>
  );
}

// 渐变边框卡片
export function GradientBorderCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative p-0.5 rounded-xl bg-gradient-to-r from-vermilion to-mineral-green ${className}`}>
      <div className="bg-white/95 backdrop-blur-sm rounded-xl p-5 h-full">
        {children}
      </div>
    </div>
  );
}

// 进度条组件（增强版）
export function EnhancedProgressBar({ value, max = 100, label = "", showPercentage = true }: {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
}) {
  const percentage = (value / max) * 100;

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-ink/70">{label}</span>
          {showPercentage && (
            <span className="text-sm font-semibold text-ink-dark">{Math.round(percentage)}%</span>
          )}
        </div>
      )}
      <div className="h-2 bg-ink/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-vermilion via-mineral-yellow to-mineral-green rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}

// 交互反馈组件
export function InteractiveFeedback({
  children,
  feedback = "click",
  className = ""
}: {
  children: ReactNode;
  feedback?: "click" | "hover" | "both";
  className?: string;
}) {
  const feedbackClasses = {
    click: "active:scale-95",
    hover: "hover:scale-105",
    both: "hover:scale-105 active:scale-95"
  };

  return (
    <div className={`transition-transform duration-200 ${feedbackClasses[feedback]} ${className}`}>
      {children}
    </div>
  );
}

// 页面过渡效果
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <div className="animate-fade-in">
      {children}
    </div>
  );
}

// 工具提示组件
export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="relative group">
      {children}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 bg-ink-dark text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
        {text}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-2 h-2 bg-ink-dark rotate-45"></div>
      </div>
    </div>
  );
}