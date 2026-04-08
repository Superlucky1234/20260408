import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // 克隆响应以便修改头
  const response = NextResponse.next();

  // 安全头配置
  const securityHeaders = {
    // 内容安全策略 (CSP) - 根据实际需求调整
    'Content-Security-Policy':
      process.env.NODE_ENV === 'production'
        ? "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://im.liblib.tv;"
        : "", // 开发环境不启用严格CSP

    // XSS保护
    'X-XSS-Protection': '1; mode=block',

    // 防止MIME类型嗅探
    'X-Content-Type-Options': 'nosniff',

    // 防止点击劫持
    'X-Frame-Options': 'DENY',

    // Referrer策略
    'Referrer-Policy': 'strict-origin-when-cross-origin',

    // 权限策略
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',

    // 严格传输安全 - 在生产环境启用
    'Strict-Transport-Security':
      process.env.NODE_ENV === 'production'
        ? 'max-age=31536000; includeSubDomains; preload'
        : '',

    // 缓存控制 - 静态资源
    'Cache-Control':
      request.nextUrl.pathname.startsWith('/_next/static') ||
      request.nextUrl.pathname.startsWith('/api/static')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=0, must-revalidate',
  };

  // 应用安全头
  Object.entries(securityHeaders).forEach(([key, value]) => {
    if (value) {
      response.headers.set(key, value);
    }
  });

  // 为API路由添加额外的头
  if (request.nextUrl.pathname.startsWith('/api/')) {
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  return response;
}

// 配置中间件匹配路径
export const config = {
  matcher: [
    /*
     * 匹配所有路径除了:
     * 1. /api/auth/callback (NextAuth.js的回调)
     * 2. /_next/static (静态文件)
     * 3. /_next/image (Next.js图片优化)
     * 4. /favicon.ico
     * 5. /public文件夹
     */
    '/((?!api/auth/callback|_next/static|_next/image|favicon.ico|public).*)',
  ],
};