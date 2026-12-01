import React, { useState } from 'react';
import { Character, ChatSession } from '../types';
import { MessageCircle, Trash2, Compass } from 'lucide-react';
import { useAppLayout } from '../context/LayoutContext';
import { SafeImage } from './SafeImage';

interface ChatsListViewProps {
  characters: Character[];
  chatSessions: Record<string, ChatSession>;
  onSelectChat: (character: Character) => void;
  onDeleteSession: (characterId: string) => void;
  onGoExplore: () => void;
}

export const ChatsListView: React.FC<ChatsListViewProps> = ({
  characters,
  chatSessions,
  onSelectChat,
  onDeleteSession,
  onGoExplore,
}) => {
  const { isMobileShell, showToast } = useAppLayout();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activeCharacters = characters
    .filter((c) => {
      const session = chatSessions[c.id];
      return session && session.messages && session.messages.length > 0;
    })
    .sort((a, b) => (chatSessions[b.id]?.lastActive || 0) - (chatSessions[a.id]?.lastActive || 0));

  const formatTime = (ts?: number) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto no-scrollbar bg-[#090A0F]">
      {/* Native Top Bar */}
      {isMobileShell && (
        <header className="sticky top-0 z-20 bg-[#090A0F]/90 backdrop-blur-md border-b border-white/[0.05] px-4 h-[52px] flex items-center justify-between shrink-0">
          <h1 className="text-lg font-bold tracking-tight text-white">消息</h1>
          <span className="text-xs text-slate-500 tabular-nums">
            {activeCharacters.length} 个对话
          </span>
        </header>
      )}

      <div className={isMobileShell ? 'flex-1' : 'max-w-3xl mx-auto w-full px-8 py-7 space-y-6'}>
        {!isMobileShell && (
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white tracking-tight">消息记录</h1>
            <span className="text-xs text-slate-400 tabular-nums">
              {activeCharacters.length} 个进行中对话
            </span>
          </div>
        )}

        {activeCharacters.length === 0 ? (
          <div className="px-6 py-20 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#141620] border border-white/[0.07] text-rose-400 flex items-center justify-center mx-auto">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-white">还没有聊天记录</h2>
              <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                去发现页挑选一位心仪的 AI 伴侣，开启属于你们的第一段故事吧。
              </p>
            </div>
            <button
              onClick={onGoExplore}
              className="min-h-[44px] px-6 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs transition-colors inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>去发现伴侣</span>
            </button>
          </div>
        ) : (
          <div className={isMobileShell ? 'divide-y divide-white/[0.05]' : 'bg-[#12141D] rounded-3xl border border-white/[0.07] divide-y divide-white/[0.05] overflow-hidden'}>
            {activeCharacters.map((character) => {
              const session = chatSessions[character.id];
              const lastMsg = session?.messages[session.messages.length - 1];
              const affection = session?.affection || 10;
              const isConfirming = confirmDeleteId === character.id;

              return (
                <div
                  key={character.id}
                  onClick={() => {
                    if (!isConfirming) onSelectChat(character);
                  }}
                  className="px-4 py-3.5 flex items-center gap-3.5 hover:bg-white/[0.03] active:bg-white/[0.05] cursor-pointer transition-colors"
                >
                  {/* 52px Native Avatar */}
                  <div className="w-[52px] h-[52px] rounded-2xl overflow-hidden bg-slate-900 border border-white/[0.08] shrink-0">
                    <SafeImage
                      src={character.avatar}
                      alt={character.name}
                      className="w-full h-full object-cover"
                      fallbackText={character.name}
                    />
                  </div>

                  {/* Conversation Meta */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white truncate">{character.name}</h3>
                      <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                        {formatTime(lastMsg?.timestamp)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 truncate">
                      {lastMsg ? lastMsg.content.replace(/\*/g, '') : character.greeting}
                    </p>

                    <div className="text-[11px] text-rose-400/90 tabular-nums">
                      亲密度 {affection}% · {character.title}
                    </div>
                  </div>

                  {/* Inline Delete Action */}
                  {isConfirming ? (
                    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] px-2.5 rounded-lg bg-white/[0.06] text-xs text-slate-300"
                      >
                        取消
                      </button>
                      <button
                        onClick={() => {
                          onDeleteSession(character.id);
                          setConfirmDeleteId(null);
                          showToast('已删除会话记录', 'info');
                        }}
                        className="min-h-[36px] px-2.5 rounded-lg bg-rose-500 text-xs font-semibold text-white"
                      >
                        删除
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(character.id);
                      }}
                      aria-label="删除对话"
                      className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl text-slate-600 hover:text-rose-400 flex items-center justify-center transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
