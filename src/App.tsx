import { useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { AnalysisResult } from './types';
import { Loader2, MessageSquare, Wand2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [image, setImage] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [specifiedIp, setSpecifiedIp] = useState('');
  const [selectedModel, setSelectedModel] = useState<'3.7' | '3.1'>('3.7');
  const [useCustomLength, setUseCustomLength] = useState(false);
  const [targetLength, setTargetLength] = useState(300);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!image) {
      setError('请先上传一张参考图片');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Convert image to base64 and get mime type
      const reader = new FileReader();
      const imageDataPromise = new Promise<{ data: string; mimeType: string }>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          const mimeType = result.split(',')[0].split(':')[1].split(';')[0];
          const data = result.split(',')[1];
          resolve({ data, mimeType });
        };
        reader.onerror = reject;
      });
      reader.readAsDataURL(image);
      const { data: imageData, mimeType } = await imageDataPromise;

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: imageData,
          mimeType,
          description,
          specifiedIp,
          model: selectedModel,
          targetLength: useCustomLength ? targetLength : undefined
        }),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        if (text.includes("Cookie check") || text.includes("Action required")) {
          throw new Error("认证已过期。请尝试刷新页面或点击右上角『在预览中打开』。");
        }
        throw new Error(`分析失败：服务器未返回有效数据。请检查图片大小或刷新重试。`);
      }

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.details 
          ? `${errorData.error}: ${errorData.details}` 
          : (errorData.error || '分析失败');
        throw new Error(errorMessage);
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
        setError('网络连接失败或服务器无响应。这通常是由于图片过大或分析内容超长导致请求超时。请尝试减小分析篇幅或刷新重试。');
      } else {
        setError(err.message);
      }
      console.error("Fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfd] text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-200">
              <Wand2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              ArtStyle AI
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm font-medium text-gray-500">
            <span>风格识别</span>
            <div className="w-1 h-1 rounded-full bg-gray-300" />
            <span>技巧分析</span>
            <div className="w-1 h-1 rounded-full bg-gray-300" />
            <span>提示词生成</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-4 mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black tracking-tight text-gray-900"
          >
            解构艺术，生成无限
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed"
          >
            上传参考图并描述场景，AI 将为您精准识别画风并生成精细的绘图提示词，助您还原目标艺术设定。
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Input Section */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-500 uppercase tracking-widest">
                    <Sparkles className="w-4 h-4" />
                    免费双模型已就绪
                  </div>
                  <span className="text-xs text-gray-400">自动配置免 Key</span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 p-1 bg-gray-100 rounded-2xl">
                  <button
                    onClick={() => setSelectedModel('3.7')}
                    className={`py-2 px-4 rounded-xl text-sm font-bold transition-all ${
                      selectedModel === '3.7' 
                        ? 'bg-white text-blue-600 shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Gemini 3.7
                  </button>
                  <button
                    onClick={() => setSelectedModel('3.1')}
                    className={`py-2 px-4 rounded-xl text-sm font-bold transition-all ${
                      selectedModel === '3.1' 
                        ? 'bg-white text-blue-600 shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Gemini 3.1
                  </button>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-[10px] text-emerald-700 leading-relaxed italic">
                  提示：若 3.7 额度耗尽，可切换至 3.1 Pro 作为备选。
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-400 uppercase tracking-widest">
                    <span className="bg-gray-100 px-2 py-1 rounded">Length</span>
                    篇幅控制
                  </div>
                  <button 
                    onClick={() => setUseCustomLength(!useCustomLength)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${useCustomLength ? 'bg-blue-600' : 'bg-gray-200'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${useCustomLength ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
                
                <AnimatePresence>
                  {useCustomLength && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-2xl">
                        {[300, 500, 800, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000].map((len) => (
                          <button
                            key={len}
                            onClick={() => setTargetLength(len)}
                            className={`py-2 px-1 rounded-xl text-[10px] font-bold transition-all ${
                              targetLength === len 
                                ? 'bg-white text-blue-600 shadow-sm' 
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                          >
                            {len}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400 uppercase tracking-widest">
                  <span className="bg-gray-100 px-2 py-1 rounded">Step 2</span>
                  参考图上传
                </div>
                <div className="text-xs text-gray-400 mb-2 italic">支持点击上传、拖拽或直接按 Ctrl+V 粘贴图片</div>
                <ImageUploader onImageSelect={setImage} />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400 uppercase tracking-widest">
                  <span className="bg-gray-100 px-2 py-1 rounded">Step 3</span>
                  指定 IP/作品 (可选)
                </div>
                <input
                  type="text"
                  value={specifiedIp}
                  onChange={(e) => setSpecifiedIp(e.target.value)}
                  placeholder="例如：兰斯10, 赛博朋克 2077..."
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none text-gray-700"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400 uppercase tracking-widest">
                  <span className="bg-gray-100 px-2 py-1 rounded">Step 4</span>
                  场景描述 (可选)
                </div>
                <div className="relative group">
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="例如：森林、城堡、清晨的阳光..."
                    className="w-full min-h-[120px] p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none resize-none text-gray-700 leading-relaxed"
                  />
                  <div className="absolute bottom-3 right-3 text-gray-300">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                </div>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={isLoading || !image}
                className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl
                  ${isLoading || !image 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'}`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    正在深度分析中...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-6 h-6" />
                    开始分析并生成
                  </>
                )}
              </button>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl font-medium"
                >
                  {error}
                </motion.div>
              )}
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {result ? (
                <AnalysisDisplay 
                  result={result} 
                  key="results" 
                />
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full min-h-[500px] bg-white/50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center text-center p-12 space-y-4"
                >
                  <div className="bg-gray-100 p-6 rounded-full">
                    <Sparkles className="w-12 h-12 text-gray-300" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-gray-400">待分析</h3>
                    <p className="text-gray-400 max-w-xs text-sm">
                      请在左侧上传图片并填写描述，点击按钮开始分析艺术风格并生成精细提示词。
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100 text-center">
        <p className="text-gray-400 text-sm">
          &copy; 2024 ArtStyle AI · Powered by Gemini 3.7 Flash
        </p>
      </footer>
    </div>
  );
}
