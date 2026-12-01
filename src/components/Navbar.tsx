import React from 'react';
import { ActiveTab } from '../types';
import { Compass, MessageCircle, Users, PlusCircle, User } from 'lucide-react';
import { useAppLayout } from '../context/LayoutContext';
import { OfflineIndicator } from './OfflineIndicator';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeChatsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, activeChatsCount }) => {
  const { isMobileShell } = useAppLayout();

  const navItems: { id: ActiveTab; label: string; icon: (active: boolean) => React.ReactNode }[] = [
    {
      id: 'explore',
      label: '发现',
      icon: (active) => <Compass className={`w-[22px] h-[22px] ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />,
    },
    {
      id: 'chats',
      label: '消息',
      icon: (active) => <MessageCircle className={`w-[22px] h-[22px] ${active ? 'fill-rose-500/20 stroke-[2.25]' : 'stroke-[1.75]'}`} />,
    },
    {
      id: 'create',
      label: '创造',
      icon: (active) => <PlusCircle className={`w-[24px] h-[24px] ${active ? 'fill-rose-500/20 stroke-[2.25]' : 'stroke-[1.75]'}`} />,
    },
    {
      id: 'rooms',
      label: '群聊',
      icon: (active) => <Users className={`w-[22px] h-[22px] ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />,
    },
    {
      id: 'profile',
      label: '我的',
      icon: (active) => <User className={`w-[22px] h-[22px] ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />,
    },
  ];

  if (!isMobileShell) {
    // Clean Desktop Navigation Bar following the 3-zone Top Bar Contract
    return (
      <>
        <OfflineIndicator />
        <header className="flex items-center justify-between gap-8 px-8 h-16 bg-[#0E1017]/95 backdrop-blur-md border-b border-white/[0.06] shrink-0 z-30">
          <button
            onClick={() => setActiveTab('explore')}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            SoulMate AI 灵伴
          </button>

          <nav className="flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'chats' && activeChatsCount > 0 && (
                    <span className="text-xs font-semibold text-rose-400 tabular-nums">
                      ({activeChatsCount})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute -bottom-[17px] left-0 right-0 h-0.5 bg-rose-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => setActiveTab('create')}
            className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            新建伴侣
          </button>
        </header>
      </>
    );
  }

  // Native Mobile Bottom Tab Bar (respecting <= 15% sticky height cap & 44px touch targets)
  return (
    <nav className="bg-[#0D0F16]/95 backdrop-blur-lg border-t border-white/[0.07] px-2 pt-1.5 pb-1.5 shrink-0 z-30">
      <div className="grid grid-cols-5 items-center">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[46px] flex flex-col items-center justify-center relative transition-colors ${
                isActive ? 'text-rose-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <div className="relative">
                {item.icon(isActive)}
                {item.id === 'chats' && activeChatsCount > 0 && (
                  <span className="absolute -top-1 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold tabular-nums">
                    {activeChatsCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium mt-0.5 tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
