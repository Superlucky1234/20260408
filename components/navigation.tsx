"use client";

import { useState } from 'react';
import Link from 'next/link';

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: '时空地图', href: '/' },
    { name: '黄公望对话', href: '/dialogue' },
    { name: '水墨创作', href: '/creation' },
    { name: '个人中心', href: '/profile' },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-ink/10 bg-white/80 backdrop-blur-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-dark text-white">
              <span className="text-xl font-serif">时</span>
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold text-ink-dark">时空对话者</h1>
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
            <button className="px-4 py-2 bg-ink-dark text-white rounded-full text-sm font-medium hover:bg-ink transition-colors">
              开始学习
            </button>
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
              <button className="mt-2 px-4 py-2 bg-ink-dark text-white rounded-full text-sm font-medium hover:bg-ink transition-colors">
                开始学习
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}