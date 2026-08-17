import React from 'react';
import { AnalysisResult } from '../types';
import { motion } from 'motion/react';
import { Sparkles, Palette, PenTool, BookOpen, Copy, Check, Layout, Brush, Lightbulb, Target, ChevronLeft, ChevronRight, User, Box, Zap, Info, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';

interface AnalysisDisplayProps {
  result: AnalysisResult;
}

export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [currentExtraIndex, setCurrentExtraIndex] = useState(0);
  const [activePromptVariation, setActivePromptVariation] = useState(0);
  const [activeExtraVariation, setActiveExtraVariation] = useState(0);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState(0);
  const [analysisLang, setAnalysisLang] = useState<'en' | 'zh'>('zh');

  const analysisTabs = [
    { key: 'ip', label: '识别结果', icon: <User className="w-4 h-4" /> },
    { key: 'style', label: '画风分析', icon: <Palette className="w-4 h-4" /> },
    { key: 'subject', label: '主体拆解', icon: <Box className="w-4 h-4" /> },
    { key: 'technique', label: '绘画技巧', icon: <Zap className="w-4 h-4" /> },
    { key: 'analysis', label: '核心建议', icon: <Lightbulb className="w-4 h-4" /> },
    { key: 'tips', label: '绘画建议', icon: <Info className="w-4 h-4" /> },
  ];

  // Reset indices when original result or extra prompts change to avoid out-of-bounds
  useEffect(() => {
    setCurrentPromptIndex(0);
  }, [result.prompts]);

  useEffect(() => {
    setCurrentExtraIndex(0);
  }, [result.extraPrompts]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Analysis Tabs Section */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl overflow-hidden mb-8">
        <div className="flex flex-wrap border-b border-gray-100 bg-gray-50/50 p-2 gap-1">
          {analysisTabs.map((tab, index) => (
            <button
              key={tab.key}
              onClick={() => setActiveAnalysisTab(index)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeAnalysisTab === index 
                  ? 'bg-white text-blue-600 shadow-sm border border-blue-50' 
                  : 'text-gray-500 hover:bg-white/50 hover:text-gray-700'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setAnalysisLang('en')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${analysisLang === 'en' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              ENGLISH
            </button>
            <button
              onClick={() => setAnalysisLang('zh')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${analysisLang === 'zh' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              中文译文
            </button>
          </div>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeAnalysisTab}-${analysisLang}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-2xl ${analysisLang === 'en' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {analysisTabs[activeAnalysisTab].icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {analysisLang === 'zh' ? analysisTabs[activeAnalysisTab].label : analysisTabs[activeAnalysisTab].key.toUpperCase()}
                    </h3>
                    <p className="text-xs text-gray-400 font-medium">Artistic Deep Analysis / {analysisLang === 'en' ? 'Original' : 'Translated'}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    const key = analysisTabs[activeAnalysisTab].key as keyof AnalysisResult;
                    const text = (result[key] as any)[analysisLang];
                    copyToClipboard(text, `tab-copy-${activeAnalysisTab}`);
                  }}
                  className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                    copiedId === `tab-copy-${activeAnalysisTab}` 
                      ? 'bg-emerald-100 text-emerald-600' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {copiedId === `tab-copy-${activeAnalysisTab}` ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === `tab-copy-${activeAnalysisTab}` ? '已复制' : `复制${analysisLang === 'en' ? '英文' : '中文'}`}
                </button>
              </div>

              <div className={`leading-relaxed p-8 rounded-3xl border text-base md:text-lg whitespace-pre-wrap font-medium min-h-[300px] ${
                analysisLang === 'en' 
                  ? 'text-gray-800 bg-gray-50/50 border-gray-100 font-serif italic' 
                  : 'text-gray-700 bg-emerald-50/10 border-emerald-100/30'
              }`}>
                {(result[analysisTabs[activeAnalysisTab].key as keyof AnalysisResult] as any)[analysisLang]}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Prompts with Pagination */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-600">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-bold text-lg">精选 AI 提示词 (Prompts)</h3>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
            <div className="flex bg-gray-100 p-1 rounded-lg mr-2">
              {(result.prompts[currentPromptIndex]?.variations || []).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActivePromptVariation(i)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all ${activePromptVariation === i ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {i === 0 ? '版本 A' : i === 1 ? '版本 B' : `版本 ${i + 1}`}
                </button>
              ))}
            </div>
            <button
              onClick={() => setCurrentPromptIndex(prev => Math.max(0, prev - 1))}
              disabled={currentPromptIndex === 0}
              className="p-1.5 rounded-full hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-1.5">
              {result.prompts.map((_, i) => (
                <div 
                  key={i} 
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    i === currentPromptIndex ? 'bg-blue-600 w-4' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => setCurrentPromptIndex(prev => Math.min(result.prompts.length - 1, prev + 1))}
              disabled={currentPromptIndex === result.prompts.length - 1}
              className="p-1.5 rounded-full hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="relative min-h-[220px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPromptIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex flex-col gap-5">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider px-2 py-0.5 bg-blue-50 rounded">English Prompt</span>
                    <button
                      onClick={() => copyToClipboard(result.prompts[currentPromptIndex]?.variations[activePromptVariation]?.en || '', `en-${currentPromptIndex}`)}
                      className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-lg transition-all ${
                        copiedId === `en-${currentPromptIndex}` 
                          ? 'bg-emerald-100 text-emerald-600' 
                          : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'
                      }`}
                    >
                      {copiedId === `en-${currentPromptIndex}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === `en-${currentPromptIndex}` ? '已复制' : '复制'}
                    </button>
                  </div>
                  <p className="text-gray-800 font-medium leading-relaxed bg-gray-50/50 p-4 rounded-xl border border-gray-100 font-mono text-sm">
                    {result.prompts[currentPromptIndex]?.variations[activePromptVariation]?.en}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider px-2 py-0.5 bg-emerald-50 rounded">中文翻译</span>
                    <button
                      onClick={() => copyToClipboard(result.prompts[currentPromptIndex]?.variations[activePromptVariation]?.zh || '', `zh-${currentPromptIndex}`)}
                      className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-lg transition-all ${
                        copiedId === `zh-${currentPromptIndex}` 
                          ? 'bg-emerald-100 text-emerald-600' 
                          : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'
                      }`}
                    >
                      {copiedId === `zh-${currentPromptIndex}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === `zh-${currentPromptIndex}` ? '已复制' : '复制'}
                    </button>
                  </div>
                  <p className="text-gray-600 leading-relaxed bg-emerald-50/20 p-4 rounded-xl border border-emerald-100/30 text-sm">
                    {result.prompts[currentPromptIndex]?.variations[activePromptVariation]?.zh}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Extra Optimization Section */}
      {result.extraPrompts && result.extraPrompts.length > 0 && (
        <div className="pt-8 border-t border-gray-100">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-600">
                <Target className="w-6 h-6" />
                <h3 className="text-xl font-bold">大师级额外优化提示词</h3>
              </div>
              <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
                <div className="flex bg-indigo-50 p-1 rounded-lg mr-2">
                  {(result.extraPrompts[currentExtraIndex]?.variations || []).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveExtraVariation(i)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all ${activeExtraVariation === i ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      {i === 0 ? '版本 A' : i === 1 ? '版本 B' : `版本 ${i + 1}`}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setCurrentExtraIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentExtraIndex === 0}
                  className="p-1.5 rounded-full hover:bg-gray-100 disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex gap-1.5">
                  {result.extraPrompts.map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                        i === currentExtraIndex ? 'bg-indigo-600 w-4' : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setCurrentExtraIndex(prev => Math.min(result.extraPrompts!.length - 1, prev + 1))}
                  disabled={currentExtraIndex === (result.extraPrompts?.length || 0) - 1}
                  className="p-1.5 rounded-full hover:bg-gray-100 disabled:opacity-30 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative min-h-[220px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentExtraIndex}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-3xl p-8 shadow-xl border border-indigo-100 relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-700">
                    <Sparkles className="w-32 h-32 text-indigo-600" />
                  </div>
                  
                  <div className="flex flex-col gap-6 relative z-10">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-black text-white uppercase tracking-widest px-3 py-1 bg-indigo-600 rounded-full">Pro Optimized Prompt</span>
                        <button
                          onClick={() => copyToClipboard(result.extraPrompts?.[currentExtraIndex]?.variations[activeExtraVariation]?.en || '', `extra-en-${currentExtraIndex}`)}
                          className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                            copiedId === `extra-en-${currentExtraIndex}` 
                              ? 'bg-emerald-100 text-emerald-600' 
                              : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                          }`}
                        >
                          {copiedId === `extra-en-${currentExtraIndex}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {copiedId === `extra-en-${currentExtraIndex}` ? '已复制' : '复制英文'}
                        </button>
                      </div>
                      <p className="text-slate-800 font-semibold leading-relaxed bg-slate-50 p-5 rounded-2xl border border-slate-100 font-mono text-[15px]">
                        {result.extraPrompts?.[currentExtraIndex]?.variations[activeExtraVariation]?.en}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-black text-white uppercase tracking-widest px-3 py-1 bg-amber-500 rounded-full">中文意译</span>
                        <button
                          onClick={() => copyToClipboard(result.extraPrompts?.[currentExtraIndex]?.variations[activeExtraVariation]?.zh || '', `extra-zh-${currentExtraIndex}`)}
                          className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                            copiedId === `extra-zh-${currentExtraIndex}` 
                              ? 'bg-emerald-100 text-emerald-600' 
                              : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                          }`}
                        >
                          {copiedId === `extra-zh-${currentExtraIndex}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {copiedId === `extra-zh-${currentExtraIndex}` ? '已复制' : '复制中文'}
                        </button>
                      </div>
                      <p className="text-slate-600 leading-relaxed bg-amber-50/30 p-5 rounded-2xl border border-amber-100/50 text-sm italic">
                        {result.extraPrompts?.[currentExtraIndex]?.variations[activeExtraVariation]?.zh}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
