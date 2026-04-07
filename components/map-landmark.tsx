"use client";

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
      {/* 地标点 */}
      <Link href={landmark.link}>
        <div className="relative">
          {/* 脉动光环 */}
          <div
            className={`absolute inset-0 rounded-full ${landmark.color} opacity-20 animate-ping`}
            style={{ animationDuration: '2s' }}
          ></div>

          {/* 主地标点 */}
          <div
            className={`relative w-12 h-12 rounded-full ${landmark.color} flex items-center justify-center text-white shadow-lg cursor-pointer transform transition-transform duration-300 hover:scale-110`}
          >
            <span className="text-lg">{landmark.id}</span>
          </div>

          {/* 连接线 */}
          <div className="absolute top-1/2 left-1/2 w-24 h-0.5 bg-ink/30 -translate-x-24 -translate-y-1/2"></div>
        </div>
      </Link>

      {/* 悬停提示框 */}
      {isHovered && (
        <div className="absolute left-1/2 top-full mt-4 transform -translate-x-1/2 w-64 animate-slide-up">
          <div className="bg-white/95 backdrop-blur-sm rounded-xl p-4 border border-ink/20 shadow-xl">
            <div className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-full ${landmark.color} flex items-center justify-center text-white flex-shrink-0`}>
                {landmark.id}
              </div>
              <div>
                <h4 className="font-semibold text-ink-dark">{landmark.title}</h4>
                <p className="text-sm text-ink/60 mt-1">{landmark.description}</p>
                <Link
                  href={landmark.link}
                  className="inline-block mt-3 px-4 py-1.5 bg-ink-dark text-white text-xs rounded-full hover:bg-ink transition-colors"
                >
                  开始探索 →
                </Link>
              </div>
            </div>
          </div>
          {/* 提示框箭头 */}
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white/95 backdrop-blur-sm rotate-45 border-l border-t border-ink/20"></div>
        </div>
      )}
    </div>
  );
}