import React, { useState } from 'react';
import { Character, ChatSession, UserPersona } from '../types';
import { ChevronRight, Check, Edit3 } from 'lucide-react';
import { useAppLayout } from '../context/LayoutContext';
import { SafeImage } from './SafeImage';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  characters: Character[];
  chatSessions: Record<string, ChatSession>;
  userPersona: UserPersona;
  onUpdatePersona: (persona: UserPersona) => void;
  onSelectCharacter: (character: Character) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  characters,
  chatSessions,
  userPersona,
  onUpdatePersona,
  onSelectCharacter,
}) => {
  const { isMobileShell, showToast } = useAppLayout();
  const [editingPersona, setEditingPersona] = useState(false);
  const [draftName, setDraftName] = useState(userPersona.name);
  const [draftBio, setDraftBio] = useState(userPersona.bio);

  const customCharacters = characters.filter((c) => c.isCustom);
  const sessions = Object.values(chatSessions);
  const totalMessages = sessions.reduce((acc, s) => acc + (s.messages?.length || 0), 0);
  const avgAffection =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + (s.affection || 0), 0) / sessions.length)
      : 0;

  const handleSavePersona = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePersona({
      name: draftName.trim() || '旅人',
      bio: draftBio.trim(),
    });
    setEditingPersona(false);
    showToast('已更新我的身份设定', 'success');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto no-scrollbar bg-[#090A0F]">
      {isMobileShell && (
        <header className="sticky top-0 z-20 bg-[#090A0F]/90 backdrop-blur-md border-b border-white/[0.05] px-4 h-[52px] flex items-center justify-between shrink-0">
          <h1 className="text-lg font-bold tracking-tight text-white">我的</h1>
        </header>
      )}

      <div className={isMobileShell ? 'px-4 py-5 space-y-6 pb-8' : 'max-w-3xl mx-auto w-full px-8 py-7 space-y-7'}>
        {/* Profile Identity Card */}
        <section className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-violet-600 flex items-center justify-center text-white text-2xl font-bold shrink-0 shadow-lg shadow-rose-500/20">
            {(userPersona.name || '旅')[0]}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-white truncate">{userPersona.name || '旅人'}</h2>
            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
              {userPersona.bio || '点击下方编辑你的身份设定，让 AI 伴侣更了解你'}
            </p>
          </div>
          <button
            onClick={() => {
              setDraftName(userPersona.name);
              setDraftBio(userPersona.bio);
              setEditingPersona(!editingPersona);
            }}
            aria-label="编辑身份设定"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 flex items-center justify-center shrink-0 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </section>

        {/* Editable User Persona Form */}
        {editingPersona && (
          <form
            onSubmit={handleSavePersona}
            className="bg-[#12141D] border border-white/[0.08] rounded-2xl p-4 space-y-3"
          >
            <div className="text-xs font-bold text-white">我的对话面具设定（AI 将记住你的身份）</div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">我的昵称</label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="例如：阿泽、学弟、旅人"
                className="w-full h-10 px-3 rounded-xl bg-[#181B26] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">我的背景简介</label>
              <textarea
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                rows={2}
                placeholder="例如：喜欢听深夜电台和喝冰美式的大学生..."
                className="w-full p-3 rounded-xl bg-[#181B26] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingPersona(false)}
                className="flex-1 h-10 rounded-xl bg-white/[0.06] text-xs font-semibold text-slate-300"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-rose-500 text-xs font-semibold text-white flex items-center justify-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>保存设定</span>
              </button>
            </div>
          </form>
        )}

        {/* Stats Strip */}
        <section className="grid grid-cols-3 bg-[#12141D] border border-white/[0.06] rounded-2xl divide-x divide-white/[0.06]">
          <div className="p-4 text-center space-y-1">
            <div className="text-lg font-bold text-white tabular-nums">{totalMessages}</div>
            <div className="text-[11px] text-slate-400">对话消息</div>
          </div>
          <div className="p-4 text-center space-y-1">
            <div className="text-lg font-bold text-rose-400 tabular-nums">{avgAffection}%</div>
            <div className="text-[11px] text-slate-400">平均亲密</div>
          </div>
          <div className="p-4 text-center space-y-1">
            <div className="text-lg font-bold text-white tabular-nums">{customCharacters.length}</div>
            <div className="text-[11px] text-slate-400">自创角色</div>
          </div>
        </section>

        {/* Cross-Platform App Install Section */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold text-slate-400">跨平台安装</h3>
          <PWAInstallButton />
        </section>

        {/* Custom Characters List */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-slate-400">我创造的角色</h3>
          {customCharacters.length === 0 ? (
            <div className="bg-[#12141D] border border-white/[0.06] rounded-2xl p-6 text-center text-xs text-slate-500">
              还没有自创角色，前往“创造”标签页制作属于你的 AI 伴侣吧
            </div>
          ) : (
            <div className="bg-[#12141D] border border-white/[0.06] rounded-2xl divide-y divide-white/[0.05] overflow-hidden">
              {customCharacters.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectCharacter(c)}
                  className="w-full p-3.5 flex items-center gap-3.5 hover:bg-white/[0.03] text-left transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                    <SafeImage
                      src={c.avatar}
                      alt={c.name}
                      className="w-full h-full object-cover"
                      fallbackText={c.name}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white truncate">{c.name}</div>
                    <div className="text-xs text-rose-400 truncate">{c.title}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
