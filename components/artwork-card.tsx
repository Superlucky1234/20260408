"use client";

interface Artwork {
  id: number;
  title: string;
  date: string;
  likes: number;
  preview: string;
}

interface ArtworkCardProps {
  artwork: Artwork;
}

export default function ArtworkCard({ artwork }: ArtworkCardProps) {
  return (
    <div className="group bg-white rounded-xl border border-ink/10 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      {/* 作品预览 */}
      <div className="h-48 bg-gradient-to-br from-ink/5 to-mineral-green/10 flex items-center justify-center relative">
        <div className="text-6xl opacity-70">{artwork.preview}</div>

        {/* 悬停遮罩 */}
        <div className="absolute inset-0 bg-ink-dark/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button className="px-4 py-2 bg-white text-ink-dark rounded-full font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            查看详情
          </button>
        </div>
      </div>

      {/* 作品信息 */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-ink-dark">{artwork.title}</h3>
          <div className="flex items-center gap-1 text-ink/60">
            <span className="text-sm">❤️</span>
            <span className="text-xs">{artwork.likes}</span>
          </div>
        </div>
        <p className="text-sm text-ink/60 mb-4">创作于 {artwork.date}</p>

        {/* 操作按钮 */}
        <div className="flex gap-2">
          <button className="flex-1 py-2 text-xs border border-ink/20 rounded-lg hover:bg-ink/5 transition-colors">
            分享
          </button>
          <button className="flex-1 py-2 text-xs border border-ink/20 rounded-lg hover:bg-ink/5 transition-colors">
            编辑
          </button>
          <button className="flex-1 py-2 text-xs border border-ink/20 rounded-lg hover:bg-ink/5 transition-colors">
            下载
          </button>
        </div>
      </div>
    </div>
  );
}