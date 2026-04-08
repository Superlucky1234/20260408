'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Landmark {
  id: number;
  title: string;
  description: string;
  x: string;
  y: string;
  color: string;
  link: string;
}

interface MapLandmarkProps {
  landmark: Landmark;
}

export default function MapLandmark({ landmark }: MapLandmarkProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300"
      style={{ left: landmark.x, top: landmark.y }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={landmark.link}>
        <div className="relative">
          {/* 脉动光环效果 */}
          {isHovered && (
            <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-vermilion/20 to-mineral-green/20 animate-pulse" />
          )}

          {/* 地标点 */}
          <div
            className={`relative flex h-16 w-16 items-center justify-center rounded-full ${landmark.color} text-white shadow-lg transition-transform duration-300 hover:scale-110`}
          >
            <div className="absolute -inset-2 rounded-full border-2 border-white/30" />
            <span className="text-2xl">
              {landmark.id === 1 && '🏔️'}
              {landmark.id === 2 && '🖌️'}
              {landmark.id === 3 && '📜'}
              {landmark.id === 4 && '🖋️'}
              {landmark.id === 5 && '👤'}
            </span>

            {/* 内圈高光 */}
            <div className="absolute inset-2 rounded-full bg-white/10" />
          </div>

          {/* 连接线 */}
          <div className="absolute top-1/2 left-full h-0.5 w-8 bg-gradient-to-r from-ink/20 to-transparent" />

          {/* 悬浮标签 */}
          <div
            className={`absolute left-full top-1/2 ml-10 w-48 -translate-y-1/2 rounded-lg bg-white/90 backdrop-blur-sm p-4 shadow-xl border border-ink/10 transition-all duration-300 ${
              isHovered
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 translate-x-4 pointer-events-none'
            }`}
          >
            <h4 className="font-serif font-bold text-lg text-ink-dark mb-1">
              {landmark.title}
            </h4>
            <p className="text-sm text-ink/60 mb-3">{landmark.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-xs px-2 py-1 rounded-full bg-ink/5 text-ink/70">
                点击探索
              </span>
              <span className="text-vermilion text-sm font-medium">→</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}