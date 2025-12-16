import React, { useState } from 'react';
import { AppMode, FileData, GeneratedContent, VeoConfig } from './types';
import { FileUpload } from './components/FileUpload';
import { Loader } from './components/Loader';
import { editImageWithGemini, generateVideoWithVeo } from './services/aiService';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.EDIT_IMAGE);
  const [file, setFile] = useState<FileData | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Veo Config State
  const [veoAspectRatio, setVeoAspectRatio] = useState<VeoConfig['aspectRatio']>('16:9');

  const handleModeChange = (newMode: AppMode) => {
    setMode(newMode);
    setResult(null);
    setError(null);
    // Keep file if valid, otherwise clear it? Let's keep it for convenience.
  };

  const handleGenerate = async () => {
    if (!file) return;

    setIsGenerating(true);
    setError(null);
    setResult(null);

    try {
      if (mode === AppMode.EDIT_IMAGE) {
        if (!prompt.trim()) {
            // For image editing, prompt is usually required to know what to do
            // But we can default if empty? No, better to ask user.
            // Let's assume prompt is needed for "Edit".
            if (!prompt) {
                throw new Error("请描述您想如何编辑这张图片。");
            }
        }
        
        const imageUrl = await editImageWithGemini(file, prompt);
        setResult({ type: 'image', url: imageUrl });
      } else {
        // Video
        const videoUrl = await generateVideoWithVeo(file, prompt, {
            aspectRatio: veoAspectRatio,
            resolution: '720p' // Defaulting to 720p for speed/consistency in preview
        });
        setResult({ type: 'video', url: videoUrl });
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "发生意外错误。");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-800">创意工坊</h1>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => handleModeChange(AppMode.EDIT_IMAGE)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                mode === AppMode.EDIT_IMAGE
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              图片编辑
            </button>
            <button
              onClick={() => handleModeChange(AppMode.ANIMATE_VIDEO)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                mode === AppMode.ANIMATE_VIDEO
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              视频生成 (Veo)
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
          {/* Left Column: Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                {mode === AppMode.EDIT_IMAGE ? (
                    <>
                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                        魔法编辑器
                    </>
                ) : (
                    <>
                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        Veo 动画师
                    </>
                )}
              </h2>
              
              <FileUpload 
                onFileSelect={setFile} 
                selectedFile={file} 
                label={mode === AppMode.EDIT_IMAGE ? "上传要编辑的图片" : "上传要生成动画的图片"}
              />

              <div className="mt-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                    {mode === AppMode.EDIT_IMAGE ? "编辑指令" : "动画提示词 (可选)"}
                </label>
                <textarea
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none h-28"
                  placeholder={mode === AppMode.EDIT_IMAGE 
                    ? "例如：添加复古滤镜，移除背景，变成雪景..." 
                    : "例如：电影般的运镜，风吹过头发..."}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

              {mode === AppMode.ANIMATE_VIDEO && (
                 <div className="mt-6">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        画面比例
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <button 
                            onClick={() => setVeoAspectRatio('16:9')}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${veoAspectRatio === '16:9' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                        >
                            <div className="w-8 h-5 border-2 border-current rounded-sm mb-2 opacity-50"></div>
                            <span className="text-xs font-medium">横屏 (16:9)</span>
                        </button>
                        <button 
                            onClick={() => setVeoAspectRatio('9:16')}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${veoAspectRatio === '9:16' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                        >
                            <div className="h-8 w-5 border-2 border-current rounded-sm mb-2 opacity-50"></div>
                            <span className="text-xs font-medium">竖屏 (9:16)</span>
                        </button>
                    </div>
                 </div>
              )}

              <div className="mt-8">
                <button
                  onClick={handleGenerate}
                  disabled={!file || isGenerating || (mode === AppMode.EDIT_IMAGE && !prompt)}
                  className={`w-full py-3.5 px-4 rounded-xl text-white font-semibold shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2
                    ${(!file || isGenerating || (mode === AppMode.EDIT_IMAGE && !prompt)) 
                        ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                        : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0'}`}
                >
                   {isGenerating ? (
                       <span className="flex items-center gap-2">处理中...</span>
                   ) : (
                       <>
                        <span className="text-lg">✨</span>
                        {mode === AppMode.EDIT_IMAGE ? '生成编辑' : '生成视频'}
                       </>
                   )}
                </button>
                {mode === AppMode.ANIMATE_VIDEO && (
                    <p className="text-xs text-center text-slate-400 mt-3">
                        Veo 生成功能需要付费 API 密钥。
                    </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-full min-h-[500px] flex flex-col">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">生成结果</h2>
                    {result && (
                        <a 
                            href={result.url} 
                            download={result.type === 'video' ? 'generated-video.mp4' : 'generated-image.png'}
                            className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center gap-1"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            下载
                        </a>
                    )}
                </div>

                <div className="flex-1 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative">
                    {isGenerating && (
                        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex items-center justify-center">
                            <Loader mode={mode === AppMode.EDIT_IMAGE ? 'image' : 'video'} />
                        </div>
                    )}

                    {error && (
                        <div className="p-6 text-center max-w-md">
                            <div className="w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <h3 className="text-slate-800 font-medium mb-1">出错了</h3>
                            <p className="text-slate-500 text-sm">{error}</p>
                            <button onClick={() => setError(null)} className="mt-4 text-indigo-600 font-medium text-sm hover:underline">重试</button>
                        </div>
                    )}

                    {!isGenerating && !result && !error && (
                        <div className="text-center p-8">
                             <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-3xl">🎨</span>
                             </div>
                             <p className="text-slate-500 font-medium">您的创意作品将显示在这里</p>
                             <p className="text-slate-400 text-sm mt-1">上传图片并点击生成即可开始</p>
                        </div>
                    )}

                    {result && !isGenerating && (
                        <div className="w-full h-full flex items-center justify-center bg-black/5 p-4">
                            {result.type === 'image' ? (
                                <img 
                                    src={result.url} 
                                    alt="Generated Result" 
                                    className="max-w-full max-h-full rounded-lg shadow-lg object-contain"
                                />
                            ) : (
                                <video 
                                    src={result.url} 
                                    controls 
                                    autoPlay 
                                    loop 
                                    className="max-w-full max-h-full rounded-lg shadow-lg"
                                />
                            )}
                        </div>
                    )}
                </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;