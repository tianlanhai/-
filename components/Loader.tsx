import React, { useEffect, useState } from 'react';

interface LoaderProps {
  mode: 'image' | 'video';
}

const VIDEO_MESSAGES = [
  "正在初始化 Veo 生成模型...",
  "正在分析图片构图...",
  "正在合成运动矢量...",
  "正在渲染视频帧...",
  "正在添加电影质感...",
  "即将完成，正在最终输出..."
];

const IMAGE_MESSAGES = [
  "正在分析您的请求...",
  "正在应用创意编辑...",
  "正在渲染新图片...",
  "正在完善细节..."
];

export const Loader: React.FC<LoaderProps> = ({ mode }) => {
  const [messageIndex, setMessageIndex] = useState(0);
  const messages = mode === 'video' ? VIDEO_MESSAGES : IMAGE_MESSAGES;

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4 animate-in fade-in duration-500">
      <div className="relative w-16 h-16">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-200 rounded-full opacity-25"></div>
        <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
      </div>
      <p className="text-slate-600 font-medium text-center animate-pulse">
        {messages[messageIndex]}
      </p>
      {mode === 'video' && (
        <p className="text-xs text-slate-400 max-w-xs text-center">
          视频生成可能需要一两分钟，请保持在当前页面。
        </p>
      )}
    </div>
  );
};