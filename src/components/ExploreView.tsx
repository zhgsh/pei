import React, { useState } from 'react';
import { Character } from '../types';
import { Search, MessageCircle, X, ChevronRight } from 'lucide-react';
import { useAppLayout } from '../context/LayoutContext';
import { SafeImage } from './SafeImage';
import { OfflineIndicator } from './OfflineIndicator';

interface ExploreViewProps {
  characters: Character[];
  onOpenDetails: (character: Character) => void;
  onStartChat: (character: Character) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  characters,
  onOpenDetails,
  onStartChat,
}) => {
  const { isMobileShell } = useAppLayout();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('全部');

  const allTags = ['全部', '动漫', '傲娇', '治愈', '奇幻', 'VTuber', '科幻', '悬疑'];

  const filteredCharacters = characters.filter((c) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.tags.some((t) => t.toLowerCase().includes(q));
    const matchesTag = selectedTag === '全部' || c.tags.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  const spotlightCharacters = characters.slice(0, 3);

  const formatCount = (n: number) =>
    n >= 10000 ? `${(n / 10000).toFixed(1)}万` : `${n}`;

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto no-scrollbar bg-[#090A0F]">
      {isMobileShell && <OfflineIndicator />}

      {/* Native Mobile Top Bar (<= 56px) */}
      {isMobileShell && (
        <header className="sticky top-0 z-20 bg-[#090A0F]/90 backdrop-blur-md border-b border-white/[0.05] px-4 h-[52px] flex items-center justify-between shrink-0">
          {!searchOpen ? (
            <>
              <h1 className="text-lg font-bold tracking-tight text-white">灵伴</h1>
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="搜索角色"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 w-full">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="搜索角色、性格或世界观..."
                  className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#161822] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setSearchTerm('');
                }}
                className="min-h-[44px] px-2 text-xs font-medium text-slate-400 hover:text-white shrink-0"
              >
                取消
              </button>
            </div>
          )}
        </header>
      )}

      <div className={`${isMobileShell ? 'px-4 py-4 space-y-6' : 'max-w-6xl mx-auto w-full px-8 py-7 space-y-8'}`}>
        {/* Desktop Search Row */}
        {!isMobileShell && (
          <div className="flex items-center justify-between gap-6">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight text-balance">
                发现你的灵魂陪伴
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                随时开启高沉浸式角色对话、互动剧情与多人群聊
              </p>
            </div>
            <div className="relative w-80 shrink-0">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索角色、标签或设定..."
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#141620] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        )}

        {/* Featured Spotlight Carousel (CatBox / Chai Native Hero Cards) */}
        {!searchTerm && selectedTag === '全部' && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white tracking-tight">精选推荐</h2>
              <span className="text-xs text-slate-500 flex items-center gap-0.5">
                左右滑动 <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div
              className={`flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory ${
                isMobileShell ? '-mx-4 px-4' : ''
              }`}
            >
              {spotlightCharacters.map((char) => (
                <div
                  key={char.id}
                  onClick={() => onOpenDetails(char)}
                  className={`relative shrink-0 snap-start rounded-3xl overflow-hidden bg-[#141620] border border-white/[0.07] cursor-pointer group ${
                    isMobileShell ? 'w-[84%] h-52' : 'w-[340px] h-56'
                  }`}
                >
                  <SafeImage
                    src={char.avatar}
                    alt={char.name}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackText={char.name}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-baseline gap-2">
                        <h3 className="text-base font-bold text-white truncate">{char.name}</h3>
                        <span className="text-xs text-rose-300 font-medium truncate shrink-0">
                          {char.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-1">{char.description}</p>
                      <div className="text-[11px] text-slate-400 tabular-nums pt-0.5">
                        {formatCount(char.chatsCount)} 对话 · {char.tags.slice(0, 2).join(' · ')}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartChat(char);
                      }}
                      className="min-h-[38px] px-4 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold shrink-0 transition-colors shadow-lg shadow-rose-500/25"
                    >
                      开聊
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Category Tabs */}
        <div className={`flex items-center gap-1.5 overflow-x-auto no-scrollbar ${isMobileShell ? '-mx-4 px-4' : ''}`}>
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white text-[#090A0F] font-semibold'
                    : 'bg-[#141620] text-slate-400 hover:text-white border border-white/[0.06]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* Character Discovery Grid (2-col mobile portrait cards, 3-4 col desktop) */}
        <section className="space-y-3 pb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white tracking-tight">
              {selectedTag === '全部' ? '热门陪伴角色' : `${selectedTag}角色`}
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">{filteredCharacters.length} 位</span>
          </div>

          {filteredCharacters.length === 0 ? (
            <div className="py-16 text-center space-y-2 bg-[#12141D] rounded-3xl border border-white/[0.05]">
              <p className="text-sm font-medium text-slate-300">未找到匹配的角色</p>
              <p className="text-xs text-slate-500">试试更换关键词或切换分类标签</p>
            </div>
          ) : (
            <div
              className={`grid gap-3.5 ${
                isMobileShell ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5'
              }`}
            >
              {filteredCharacters.map((character) => (
                <div
                  key={character.id}
                  onClick={() => onOpenDetails(character)}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#141620] border border-white/[0.07] cursor-pointer"
                >
                  <SafeImage
                    src={character.avatar}
                    alt={character.name}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackText={character.name}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />

                  {/* Quick Chat Icon Trigger (44x44 touch target) */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartChat(character);
                    }}
                    aria-label={`与 ${character.name} 开始聊天`}
                    className="absolute top-2 right-2 w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white hover:bg-rose-500 hover:border-rose-500 flex items-center justify-center transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>

                  {/* Card Footer Info (Zero-Pill Clean Metadata) */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 space-y-1">
                    <h3 className="text-sm font-bold text-white truncate">{character.name}</h3>
                    <p className="text-[11px] text-rose-300 font-medium truncate">
                      {character.title}
                    </p>
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      {character.description}
                    </p>
                    <div className="text-[10px] text-slate-400/90 tabular-nums pt-0.5">
                      {formatCount(character.chatsCount)} 对话 · {character.tags[0] || '陪伴'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
