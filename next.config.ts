import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* 基本配置选项 */

  /* 安全头配置 - 通过headers选项或中间件实现 */
  // 注意：安全头建议在Vercel项目设置中配置，或使用中间件

  /* 图片优化配置 */
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  /* 性能优化配置 */
  compress: true,

  /* 环境变量配置 */
  env: {
    APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
  },
};

export default nextConfig;
