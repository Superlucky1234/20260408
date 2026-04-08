"use client";

import { useState } from 'react';
import { useLocalStorage } from '@/lib/local-storage';
import {
  Achievement,
  getUserAchievements,
  getPendingAchievements,
  getAchievementsByCategory,
  ALL_ACHIEVEMENTS
} from '@/lib/achievements';

type AchievementCategory = 'learning' | 'creation' | 'technique' | 'exploration' | 'mastery';

interface AchievementsDisplayProps {
  showAll?: boolean;
  categoryFilter?: AchievementCategory;
  maxDisplay?: number;
}

export default function AchievementsDisplay({
  showAll = false,
  categoryFilter,
  maxDisplay = 6
}: AchievementsDisplayProps) {
  const storage = useLocalStorage();
  const [activeCategory, setActiveCategory] = useState<AchievementCategory | 'all'>(
    categoryFilter || 'all'
  );

  // 获取用户数据
  const progress = storage.getProgress();
  const artworks = storage.getArtworks();
  const dialogueHistory = storage.getDialogueHistory();

  // 获取成就数据
  const userBadges = progress.badges;
  const unlockedAchievements = getUserAchievements(userBadges);
  const pendingAchievements = getPendingAchievements(progress, artworks, dialogueHistory, userBadges);

  // 根据类别筛选成就
  const filteredUnlocked = activeCategory === 'all'
    ? unlockedAchievements
    : unlockedAchievements.filter(a => a.category === activeCategory);

  const filteredPending = activeCategory === 'all'
    ? pendingAchievements
    : pendingAchievements.filter(a => a.category === activeCategory);

  // 计算各类别进度
  const categoryStats = {
    learning: {
      total: ALL_ACHIEVEMENTS.filter(a => a.category === 'learning').length,
      unlocked: unlockedAchievements.filter(a => a.category === 'learning').length
    },
    creation: {
      total: ALL_ACHIEVEMENTS.filter(a => a.category === 'creation').length,
      unlocked: unlockedAchievements.filter(a => a.category === 'creation').length
    },
    technique: {
      total: ALL_ACHIEVEMENTS.filter(a => a.category === 'technique').length,
      unlocked: unlockedAchievements.filter(a => a.category === 'technique').length
    },
    exploration: {
      total: ALL_ACHIEVEMENTS.filter(a => a.category === 'exploration').length,
      unlocked: unlockedAchievements.filter(a => a.category === 'exploration').length
    },
    mastery: {
      total: ALL_ACHIEVEMENTS.filter(a => a.category === 'mastery').length,
      unlocked: unlockedAchievements.filter(a => a.category === 'mastery').length
    }
  };

  // 成就类别配置
  const categories: { id: AchievementCategory | 'all'; name: string; color: string }[] = [
    { id: 'all', name: '全部成就', color: 'bg-gradient-to-r from-ink-dark to-ink' },
    { id: 'learning', name: '学习成就', color: 'bg-gradient-to-r from-mineral-blue to-mineral-green' },
    { id: 'creation', name: '创作成就', color: 'bg-gradient-to-r from-vermilion to-mineral-yellow' },
    { id: 'technique', name: '技术成就', color: 'bg-gradient-to-r from-mineral-green to-mineral-blue' },
    { id: 'exploration', name: '探索成就', color: 'bg-gradient-to-r from-mineral-yellow to-vermilion' },
    { id: 'mastery', name: '精通成就', color: 'bg-gradient-to-r from-vermilion to-mineral-blue' }
  ];

  // 显示限制
  const displayUnlocked = showAll ? filteredUnlocked : filteredUnlocked.slice(0, maxDisplay);
  const displayPending = showAll ? filteredPending : filteredPending.slice(0, maxDisplay);

  return (
    <div className="space-y-8">
      {/* 成就概览 */}
      <div className="bg-gradient-to-br from-white to-ink/5 rounded-2xl border border-ink/10 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-serif font-bold text-ink-dark">成就系统</h2>
            <p className="text-ink/60 mt-1">记录你的水墨学习之旅</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-vermilion">{unlockedAchievements.length}</div>
            <div className="text-sm text-ink/70">已解锁成就</div>
          </div>
        </div>

        {/* 类别进度 */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {Object.entries(categoryStats).map(([category, stats]) => {
            const percentage = stats.total > 0 ? (stats.unlocked / stats.total) * 100 : 0;
            const categoryName = categories.find(c => c.id === category)?.name || category;

            return (
              <div key={category} className="bg-white/50 p-4 rounded-xl">
                <div className="text-xs font-medium text-ink/70 mb-2">{categoryName}</div>
                <div className="flex items-end gap-1">
                  <div className="text-xl font-bold text-ink-dark">{stats.unlocked}</div>
                  <div className="text-sm text-ink/40">/{stats.total}</div>
                </div>
                <div className="h-1.5 bg-ink/10 rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-vermilion to-mineral-green rounded-full"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* 类别筛选 */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeCategory === category.id
                  ? `${category.color} text-white shadow-md`
                  : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
                }`}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* 已解锁成就 */}
      {displayUnlocked.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
          <h3 className="text-xl font-semibold text-ink-dark mb-4">已解锁成就 ({displayUnlocked.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayUnlocked.map((achievement) => (
              <div
                key={achievement.id}
                className="bg-gradient-to-br from-white to-mineral-green/5 border border-mineral-green/20 rounded-xl p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-vermilion to-mineral-yellow flex items-center justify-center text-white text-xl">
                    {achievement.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-ink-dark">{achievement.name}</h4>
                    <p className="text-sm text-ink/60 mt-1">{achievement.description}</p>
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 text-xs bg-mineral-green/10 text-mineral-green rounded-full">
                        {achievement.category === 'learning' ? '学习' :
                          achievement.category === 'creation' ? '创作' :
                            achievement.category === 'technique' ? '技术' :
                              achievement.category === 'exploration' ? '探索' : '精通'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 待解锁成就 */}
      {displayPending.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
          <h3 className="text-xl font-semibold text-ink-dark mb-4">待解锁成就 ({displayPending.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayPending.map((achievement) => (
              <div
                key={achievement.id}
                className="bg-gradient-to-br from-white to-ink/5 border border-ink/20 rounded-xl p-4 opacity-80"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-ink/10 flex items-center justify-center text-ink/30 text-xl">
                    {achievement.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-ink/60">{achievement.name}</h4>
                    <p className="text-sm text-ink/40 mt-1">{achievement.description}</p>
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 text-xs bg-ink/10 text-ink/40 rounded-full">
                        {achievement.category === 'learning' ? '学习' :
                          achievement.category === 'creation' ? '创作' :
                            achievement.category === 'technique' ? '技术' :
                              achievement.category === 'exploration' ? '探索' : '精通'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 text-xs text-ink/50 text-center">
                  🔒 完成条件即可解锁
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 成就进度提示 */}
      {!showAll && (filteredUnlocked.length > maxDisplay || filteredPending.length > maxDisplay) && (
        <div className="text-center">
          <p className="text-ink/60 text-sm">
            还有 {Math.max(0, filteredUnlocked.length - maxDisplay) + Math.max(0, filteredPending.length - maxDisplay)} 个成就未显示
          </p>
          <button
            className="mt-2 px-4 py-2 border border-ink/20 rounded-full text-sm font-medium hover:bg-ink/5 transition-colors"
            onClick={() => {
              // 在实际应用中，这里可以导航到完整的成就页面
              alert('在实际应用中，这里会导航到完整的成就页面');
            }}
          >
            查看全部成就
          </button>
        </div>
      )}

      {/* 成就解锁统计 */}
      <div className="bg-gradient-to-br from-ink-dark to-ink text-white rounded-2xl p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold">{unlockedAchievements.length}</div>
            <div className="text-sm opacity-80 mt-1">已解锁成就</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{pendingAchievements.length}</div>
            <div className="text-sm opacity-80 mt-1">待解锁成就</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{artworks.length}</div>
            <div className="text-sm opacity-80 mt-1">创作作品</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{progress.completedLessons}</div>
            <div className="text-sm opacity-80 mt-1">完成课程</div>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-white/20 text-center">
          <p className="text-sm opacity-90">
            {unlockedAchievements.length === 0
              ? '开始你的水墨学习之旅，解锁第一个成就吧！'
              : unlockedAchievements.length < 5
                ? '继续努力，还有更多成就等待解锁！'
                : unlockedAchievements.length < 10
                  ? '成就收集进度良好，继续保持！'
                  : '成就大师，你已经解锁了大量成就！'}
          </p>
        </div>
      </div>
    </div>
  );
}