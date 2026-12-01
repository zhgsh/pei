import React, { useState } from 'react';
import { Character } from '../types';
import { PRESET_AVATARS } from '../data/mockCharacters';
import { Sparkles, Wand2, Check } from 'lucide-react';
import { useAppLayout } from '../context/LayoutContext';
import { SafeImage } from './SafeImage';

interface CreateViewProps {
  onSaveCharacter: (character: Character) => void;
  onStartChat: (character: Character) => void;
}

export const CreateView: React.FC<CreateViewProps> = ({ onSaveCharacter, onStartChat }) => {
  const { isMobileShell, showToast } = useAppLayout();
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [avatar, setAvatar] = useState(PRESET_AVATARS[0]);
  const [tagsInput, setTagsInput] = useState('原创, 治愈, 陪伴');
  const [description, setDescription] = useState('');
  const [personality, setPersonality] = useState('');
  const [scenario, setScenario] = useState('');
  const [greeting, setGreeting] = useState('');

  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim() || isAiGenerating) return;
    setIsAiGenerating(true);

    try {
      const res = await fetch('/api/generate-character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI 生成失败');

      if (data.name) setName(data.name);
      if (data.title) setTitle(data.title);
      if (data.tags && Array.isArray(data.tags)) setTagsInput(data.tags.join(', '));
      if (data.description) setDescription(data.description);
      if (data.personality) setPersonality(data.personality);
      if (data.scenario) setScenario(data.scenario);
      if (data.greeting) setGreeting(data.greeting);
      showToast('已生成完整角色设定，可按需微调', 'success');
    } catch (err: any) {
      showToast(err.message || 'AI 自动生成失败', 'error');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !greeting.trim()) {
      showToast('请先填写角色名称与开场白', 'error');
      return;
    }

    const newChar: Character = {
      id: 'custom-' + Date.now(),
      name: name.trim(),
      title: title.trim() || '专属 AI 伴侣',
      avatar,
      banner: avatar,
      tags: tagsInput
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean),
      description: description.trim() || '由你亲手创造的专属灵魂伴侣。',
      personality: personality.trim() || '温柔、细腻、全心全意陪伴着你。',
      scenario: scenario.trim() || '在安静温暖的房间里，你们第一次相遇。',
      greeting: greeting.trim(),
      creator: '我',
      chatsCount: 1,
      likesCount: 1,
      isCustom: true,
    };

    onSaveCharacter(newChar);
    showToast(`${newChar.name} 创建成功！`, 'success');
    onStartChat(newChar);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto no-scrollbar bg-[#090A0F]">
      {isMobileShell && (
        <header className="sticky top-0 z-20 bg-[#090A0F]/90 backdrop-blur-md border-b border-white/[0.05] px-4 h-[52px] flex items-center justify-between shrink-0">
          <h1 className="text-lg font-bold tracking-tight text-white">创造伴侣</h1>
        </header>
      )}

      <div className={isMobileShell ? 'px-4 py-4 space-y-5 pb-6' : 'max-w-3xl mx-auto w-full px-8 py-7 space-y-6'}>
        {!isMobileShell && (
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">创造专属 AI 伴侣</h1>
            <p className="text-sm text-slate-400 mt-1">用一句话生成人设，或亲手打磨 Ta 的灵魂与记忆</p>
          </div>
        )}

        {/* AI Smart Generator */}
        <section className="bg-[#12141D] border border-violet-500/25 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-violet-300">
            <Wand2 className="w-4 h-4" />
            <span>AI 一键灵感生成</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="输入一句话，如：傲娇但心软的咖啡店猫耳店长..."
              className="flex-1 h-11 px-3.5 rounded-xl bg-[#181B26] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
            <button
              type="button"
              onClick={handleAiGenerate}
              disabled={!aiPrompt.trim() || isAiGenerating}
              className="min-h-[44px] px-4 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAiGenerating ? '生成中' : '生成'}</span>
            </button>
          </div>
        </section>

        {/* Live Card Preview */}
        <section className="bg-[#12141D] border border-white/[0.07] rounded-2xl p-4 flex items-center gap-4">
          <div className="w-16 h-20 rounded-xl overflow-hidden bg-slate-900 border border-white/10 shrink-0">
            <SafeImage
              src={avatar}
              alt="角色预览"
              className="w-full h-full object-cover"
              fallbackText={name || '灵伴'}
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="text-sm font-bold text-white truncate">
              {name.trim() || '未命名角色'}
            </div>
            <div className="text-xs text-rose-400 truncate">
              {title.trim() || '一句话称号'}
            </div>
            <div className="text-[11px] text-slate-400 line-clamp-2">
              {description.trim() || '在这里填写角色的故事与设定，将展示在发现广场卡片上。'}
            </div>
          </div>
        </section>

        {/* Creation Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2">选择形象立绘</label>
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {PRESET_AVATARS.map((url, idx) => {
                const selected = avatar === url;
                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setAvatar(url)}
                    className={`relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 border-2 transition-all ${
                      selected ? 'border-rose-500 scale-105' : 'border-white/10 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={url} alt={`形象 ${idx + 1}`} className="w-full h-full object-cover" />
                    {selected && (
                      <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                角色名称 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：苏小满"
                required
                className="w-full h-11 px-3.5 rounded-xl bg-[#12141D] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">称号</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：深夜电台主播"
                className="w-full h-11 px-3.5 rounded-xl bg-[#12141D] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              标签（逗号分隔）
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="动漫, 治愈, 温柔"
              className="w-full h-11 px-3.5 rounded-xl bg-[#12141D] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              性格与说话口癖
            </label>
            <textarea
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
              rows={2}
              placeholder="描述 Ta 的性格、脾气、常用语气词..."
              className="w-full p-3.5 rounded-xl bg-[#12141D] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              初始场景 (Scenario)
            </label>
            <textarea
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              rows={2}
              placeholder="你们在什么样的环境里相遇？"
              className="w-full p-3.5 rounded-xl bg-[#12141D] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              角色背景故事
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="简短介绍 Ta 的背景故事..."
              className="w-full p-3.5 rounded-xl bg-[#12141D] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              开场白 <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={greeting}
              onChange={(e) => setGreeting(e.target.value)}
              rows={3}
              required
              placeholder="例如：*抬头看向刚推门进来的你* 这么晚才回来，先喝杯热茶吧？"
              className="w-full p-3.5 rounded-xl bg-[#12141D] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-2xl bg-rose-500 hover:bg-rose-600 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-rose-500/20 transition-all"
          >
            保存并立即开始对话
          </button>
        </form>
      </div>
    </div>
  );
};
