import React from 'react';
import { Character } from '../types';
import { MessageCircle, X, Shield } from 'lucide-react';
import { useAppLayout } from '../context/LayoutContext';
import { SafeImage } from './SafeImage';

interface CharacterDetailModalProps {
  character: Character | null;
  onClose: () => void;
  onStartChat: (character: Character) => void;
}

export const CharacterDetailModal: React.FC<CharacterDetailModalProps> = ({
  character,
  onClose,
  onStartChat,
}) => {
  const { isMobileShell } = useAppLayout();

  if (!character) return null;

  const formatCount = (n: number) =>
    n >= 10000 ? `${(n / 10000).toFixed(1)}万` : `${n}`;

  return (
    <div
      className={`absolute inset-0 z-50 flex ${
        isMobileShell ? 'items-end' : 'items-center justify-center p-6'
      } bg-black/70 backdrop-blur-sm`}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-[#12141D] border border-white/[0.08] w-full flex flex-col overflow-hidden shadow-2xl ${
          isMobileShell
            ? 'rounded-t-3xl max-h-[88%]'
            : 'rounded-3xl max-w-lg max-h-[86vh]'
        }`}
      >
        {/* Native Bottom Sheet Drag Handle */}
        {isMobileShell && (
          <div className="pt-2.5 pb-1 flex justify-center shrink-0">
            <div className="w-10 h-1 rounded-full bg-white/20" />
          </div>
        )}

        {/* Header with Portrait & Info */}
        <div className="px-5 pt-3 pb-4 flex items-center gap-4 border-b border-white/[0.06] shrink-0">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-900 border border-white/10 shrink-0">
            <SafeImage
              src={character.avatar}
              alt={character.name}
              className="w-full h-full object-cover"
              fallbackText={character.name}
            />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-white truncate">{character.name}</h2>
            <p className="text-xs font-medium text-rose-400 truncate mt-0.5">{character.title}</p>
            <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-400 tabular-nums">
              <span>{formatCount(character.chatsCount)} 对话</span>
              <span aria-hidden="true">·</span>
              <span>{formatCount(character.likesCount)} 心动</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{character.creator || '灵伴'}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="关闭"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="px-5 py-5 overflow-y-auto space-y-5 flex-1">
          {/* Clean Unboxed Metadata Tags */}
          <div className="text-xs text-slate-400 flex items-center flex-wrap gap-x-2 gap-y-1">
            <span className="text-slate-500">关键词:</span>
            {character.tags.map((tag, idx) => (
              <React.Fragment key={idx}>
                <span className="text-slate-200">{tag}</span>
                {idx < character.tags.length - 1 && (
                  <span aria-hidden="true" className="text-slate-600">·</span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-400">角色简介</h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              {character.description}
            </p>
          </div>

          <div className="h-px bg-white/[0.06]" />

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-400">性格特征</h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              {character.personality}
            </p>
          </div>

          <div className="h-px bg-white/[0.06]" />

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-400">相遇场景与开场白</h3>
            <div className="bg-[#181B26] rounded-2xl p-4 space-y-2.5 border border-white/[0.05]">
              <p className="text-xs text-slate-400 leading-relaxed">
                {character.scenario}
              </p>
              <div className="h-px bg-white/[0.06]" />
              <p className="text-sm text-slate-100 leading-relaxed">
                “{character.greeting}”
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span>AI 角色内容由大模型生成，仅供情感陪伴与互动娱乐</span>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="px-5 py-4 bg-[#12141D] border-t border-white/[0.06] shrink-0">
          <button
            onClick={() => {
              onStartChat(character);
              onClose();
            }}
            className="w-full h-12 rounded-2xl bg-rose-500 hover:bg-rose-600 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>开始沉浸对话</span>
          </button>
        </div>
      </div>
    </div>
  );
};
