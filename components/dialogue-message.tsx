"use client";

interface Message {
  id: number;
  sender: 'huang' | 'user';
  content: string;
  timestamp: string;
}

interface DialogueMessageProps {
  message: Message;
}

export default function DialogueMessage({ message }: DialogueMessageProps) {
  const isHuang = message.sender === 'huang';

  return (
    <div className={`flex gap-4 ${isHuang ? '' : 'flex-row-reverse'}`}>
      {/* 头像 */}
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isHuang ? 'bg-mineral-green/20' : 'bg-vermilion/20'}`}>
        {isHuang ? '👨‍🎨' : '🧑'}
      </div>

      {/* 消息气泡 */}
      <div className={`flex-1 ${isHuang ? '' : 'flex flex-col items-end'}`}>
        <div
          className={`inline-block px-5 py-3 rounded-2xl max-w-[80%] ${isHuang
              ? 'bg-white border border-ink/10 rounded-tl-none'
              : 'bg-vermilion text-white rounded-tr-none'
            }`}
        >
          <p className="text-sm md:text-base">{message.content}</p>
        </div>
        <div className={`text-xs text-ink/40 mt-2 ${isHuang ? '' : 'text-right'}`}>
          {message.timestamp}
        </div>
      </div>
    </div>
  );
}