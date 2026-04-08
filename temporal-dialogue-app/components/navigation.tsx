import Link from 'next/link';

export default function Navigation() {
  const navItems = [
    { name: '时空地图', href: '/', icon: '🗺️' },
    { name: '对话学习', href: '/dialogue', icon: '💬' },
    { name: '水墨创作', href: '/creation', icon: '🎨' },
    { name: '个人中心', href: '/profile', icon: '👤' },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-ink/10 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-ink-dark to-vermilion text-white">
                <span className="text-xl">🎨</span>
              </div>
              <span className="text-xl font-serif font-bold text-ink-dark">
                时空对话者
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="group relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink-dark"
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                  <span className="absolute -bottom-1 left-1/2 h-0.5 w-0 -translate-x-1/2 bg-gradient-to-r from-vermilion to-mineral-green transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="hidden md:flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-sm font-medium text-ink/70 transition-colors hover:border-ink/40 hover:text-ink-dark">
              <span>🌙</span>
              <span>暗色模式</span>
            </button>
            <button className="rounded-full bg-gradient-to-r from-ink-dark to-vermilion px-6 py-2 text-sm font-medium text-white transition-shadow hover:shadow-lg">
              登录
            </button>
          </div>
        </div>

        {/* 移动端导航 */}
        <div className="flex md:hidden items-center justify-around border-t border-ink/10 py-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="flex flex-col items-center gap-1 px-3 py-2 text-xs text-ink/70"
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}