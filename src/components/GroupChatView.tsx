import React, { useState, useRef, useEffect } from 'react';
import { Character, GroupRoom, Message, UserPersona } from '../types';
import { Users, Send, Plus, Trash2, ArrowLeft, Sparkles, X } from 'lucide-react';
import { useAppLayout } from '../context/LayoutContext';
import { SafeImage } from './SafeImage';
import { RoleplayText } from './RoleplayText';

interface GroupChatViewProps {
  rooms: GroupRoom[];
  characters: Character[];
  userPersona: UserPersona;
  onCreateRoom: (room: GroupRoom) => void;
  onUpdateRoom: (room: GroupRoom) => void;
  onDeleteRoom: (roomId: string) => void;
}

export const GroupChatView: React.FC<GroupChatViewProps> = ({
  rooms,
  characters,
  userPersona,
  onCreateRoom,
  onUpdateRoom,
  onDeleteRoom,
}) => {
  const { isMobileShell, showToast } = useAppLayout();
  const [activeRoomId, setActiveRoomId] = useState<string | null>(
    !isMobileShell && rooms[0] ? rooms[0].id : null
  );
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const [newRoomTitle, setNewRoomTitle] = useState('');
  const [newRoomTopic, setNewRoomTopic] = useState('');
  const [selectedCharIds, setSelectedCharIds] = useState<string[]>(
    [characters[0]?.id, characters[1]?.id].filter(Boolean)
  );

  const [inputMessage, setInputMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentRoom = rooms.find((r) => r.id === activeRoomId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentRoom?.messages, isGenerating]);

  const handleCreateRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomTitle.trim() || selectedCharIds.length === 0) return;

    const firstChar = characters.find((c) => c.id === selectedCharIds[0]);
    const newRoom: GroupRoom = {
      id: 'room-' + Date.now(),
      title: newRoomTitle.trim(),
      topic: newRoomTopic.trim() || '自由群聊与剧情互动',
      characterIds: selectedCharIds,
      messages: [
        {
          id: 'm-init-' + Date.now(),
          role: 'assistant',
          senderName: firstChar?.name || 'AI',
          content: `*环顾四周，微笑着挥了挥手* 大家都到齐了吗？今天我们来聊点什么好呢？`,
          timestamp: Date.now(),
        },
      ],
      createdAt: Date.now(),
    };

    onCreateRoom(newRoom);
    setActiveRoomId(newRoom.id);
    setNewRoomTitle('');
    setNewRoomTopic('');
    setShowCreateSheet(false);
    showToast('群聊房间创建成功', 'success');
  };

  const requestGroupReply = async (roomSnapshot: GroupRoom, userText?: string, autoContinue = false) => {
    setIsGenerating(true);
    try {
      const roomCharacters = characters.filter((c) => roomSnapshot.characterIds.includes(c.id));
      const res = await fetch('/api/group-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characters: roomCharacters,
          history: roomSnapshot.messages.map((m) => ({
            role: m.role,
            senderName: m.senderName,
            content: m.content,
          })),
          message: userText,
          userPersona,
          autoContinue,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '群聊回复失败');

      const assistantMsg: Message = {
        id: 'msg-res-' + Date.now(),
        role: 'assistant',
        senderName: data.characterName,
        content: data.reply,
        timestamp: Date.now(),
      };

      onUpdateRoom({
        ...roomSnapshot,
        messages: [...roomSnapshot.messages, assistantMsg],
      });
    } catch (err: any) {
      showToast(err.message || '群聊回复生成失败', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !currentRoom || isGenerating) return;

    const userText = inputMessage.trim();
    setInputMessage('');

    const userMsg: Message = {
      id: 'msg-' + Date.now(),
      role: 'user',
      senderName: userPersona.name || '我',
      content: userText,
      timestamp: Date.now(),
    };

    const updatedRoom = {
      ...currentRoom,
      messages: [...currentRoom.messages, userMsg],
    };
    onUpdateRoom(updatedRoom);
    await requestGroupReply(updatedRoom, userText, false);
  };

  const toggleCharSelection = (id: string) => {
    if (selectedCharIds.includes(id)) {
      if (selectedCharIds.length > 1) {
        setSelectedCharIds(selectedCharIds.filter((cId) => cId !== id));
      }
    } else if (selectedCharIds.length < 3) {
      setSelectedCharIds([...selectedCharIds, id]);
    } else {
      showToast('最多选择 3 位 AI 成员加入群聊', 'info');
    }
  };

  const roomChatView = currentRoom && (
    <div
      className={
        isMobileShell
          ? 'absolute inset-0 z-40 bg-[#090A0F] flex flex-col overflow-hidden'
          : 'flex-1 flex flex-col h-full bg-[#090A0F] overflow-hidden'
      }
    >
      {/* Room Top Bar */}
      <header className="h-14 px-3 bg-[#0D0F16]/90 backdrop-blur-lg border-b border-white/[0.06] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {isMobileShell && (
            <button
              onClick={() => setActiveRoomId(null)}
              aria-label="返回群聊列表"
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/[0.06] shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white truncate">{currentRoom.title}</h2>
            <p className="text-[11px] text-slate-400 truncate">{currentRoom.topic}</p>
          </div>
        </div>

        <div className="flex items-center -space-x-2 shrink-0 pr-1">
          {currentRoom.characterIds.map((cId) => {
            const char = characters.find((c) => c.id === cId);
            if (!char) return null;
            return (
              <div
                key={cId}
                className="w-7 h-7 rounded-full overflow-hidden border-2 border-[#0D0F16]"
                title={char.name}
              >
                <SafeImage
                  src={char.avatar}
                  alt={char.name}
                  className="w-full h-full object-cover"
                  fallbackText={char.name}
                />
              </div>
            );
          })}
        </div>
      </header>

      {/* Group Messages Thread */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {currentRoom.messages.map((msg) => {
          const isUser = msg.role === 'user';
          const char = characters.find((c) => c.name === msg.senderName || c.id === msg.senderName);

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-900 border border-white/10 shrink-0 mt-1">
                  {char ? (
                    <SafeImage
                      src={char.avatar}
                      alt={char.name}
                      className="w-full h-full object-cover"
                      fallbackText={char.name}
                    />
                  ) : (
                    <div className="w-full h-full bg-violet-600 flex items-center justify-center text-[10px] font-bold text-white">
                      AI
                    </div>
                  )}
                </div>
              )}

              <div className={`max-w-[80%] space-y-1 flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                {!isUser && (
                  <span className="text-[11px] font-semibold text-violet-300 px-1">
                    {msg.senderName}
                  </span>
                )}
                <div
                  className={`rounded-2xl px-4 py-3 text-[14px] ${
                    isUser
                      ? 'bg-violet-600 text-white rounded-br-sm'
                      : 'bg-[#161925] text-slate-100 border border-white/[0.07] rounded-bl-sm'
                  }`}
                >
                  <RoleplayText content={msg.content} isUser={isUser} />
                </div>
              </div>
            </div>
          );
        })}

        {isGenerating && (
          <div className="flex items-center gap-2 text-xs text-slate-400 px-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" />
            <span>群内角色正在接话中...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Group Input Bar + AI Auto-Banter Trigger */}
      <div className="bg-[#0D0F16]/95 border-t border-white/[0.06] px-3 py-2.5 space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => requestGroupReply(currentRoom, undefined, true)}
            className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.07] text-xs font-medium text-violet-300 flex items-center gap-1.5 disabled:opacity-40 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>让 AI 自由接龙</span>
          </button>
          <span className="text-[11px] text-slate-500 tabular-nums">
            {currentRoom.characterIds.length} 位角色在线
          </span>
        </div>

        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="在群里发言..."
            className="flex-1 h-11 px-3.5 rounded-xl bg-[#161925] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isGenerating}
            aria-label="发送"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#090A0F] relative">
      {/* Mobile Header */}
      {isMobileShell && (
        <header className="sticky top-0 z-20 bg-[#090A0F]/90 backdrop-blur-md border-b border-white/[0.05] px-4 h-[52px] flex items-center justify-between shrink-0">
          <h1 className="text-lg font-bold tracking-tight text-white">群聊剧场</h1>
          <button
            onClick={() => setShowCreateSheet(true)}
            className="min-h-[36px] px-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新建群聊</span>
          </button>
        </header>
      )}

      {/* Content Layout */}
      <div className={isMobileShell ? 'flex-1 overflow-y-auto px-4 py-4 space-y-3' : 'flex-1 flex overflow-hidden'}>
        {/* Room Directory List */}
        <div
          className={
            isMobileShell
              ? 'space-y-3'
              : 'w-80 border-r border-white/[0.06] bg-[#0C0E15] p-4 space-y-3 overflow-y-auto shrink-0'
          }
        >
          {!isMobileShell && (
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-sm font-bold text-white">群聊房间</h2>
              <button
                onClick={() => setShowCreateSheet(true)}
                className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>新建</span>
              </button>
            </div>
          )}

          {rooms.map((room) => {
            const isSelected = room.id === activeRoomId;
            const lastMsg = room.messages[room.messages.length - 1];

            return (
              <div
                key={room.id}
                onClick={() => setActiveRoomId(room.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-colors space-y-2.5 ${
                  isSelected && !isMobileShell
                    ? 'bg-violet-950/35 border-violet-500/40'
                    : 'bg-[#12141D] border-white/[0.07] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{room.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{room.topic}</p>
                  </div>
                  {rooms.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteRoom(room.id);
                        if (activeRoomId === room.id) setActiveRoomId(null);
                      }}
                      aria-label="删除房间"
                      className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-rose-400 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {lastMsg && (
                  <p className="text-xs text-slate-300/90 line-clamp-1 bg-black/25 px-3 py-2 rounded-xl">
                    <span className="text-violet-300 font-medium">{lastMsg.senderName}：</span>
                    {lastMsg.content.replace(/\*/g, '')}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center -space-x-2">
                    {room.characterIds.map((cId) => {
                      const char = characters.find((c) => c.id === cId);
                      if (!char) return null;
                      return (
                        <div
                          key={cId}
                          className="w-6 h-6 rounded-full overflow-hidden border border-[#12141D]"
                        >
                          <SafeImage
                            src={char.avatar}
                            alt={char.name}
                            className="w-full h-full object-cover"
                            fallbackText={char.name}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {room.characterIds.length} 位 AI · {room.messages.length} 条消息
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Right Pane or Mobile Fullscreen Room */}
        {!isMobileShell ? (
          currentRoom ? (
            roomChatView
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-sm gap-2">
              <Users className="w-8 h-8 text-slate-600" />
              <span>选择一个群聊房间开始互动</span>
            </div>
          )
        ) : (
          currentRoom && roomChatView
        )}
      </div>

      {/* Create Group Room Sheet */}
      {showCreateSheet && (
        <div
          className={`absolute inset-0 z-50 bg-black/70 backdrop-blur-sm flex ${
            isMobileShell ? 'items-end' : 'items-center justify-center p-6'
          }`}
          onClick={() => setShowCreateSheet(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`bg-[#12141D] border border-white/[0.08] w-full flex flex-col overflow-hidden shadow-2xl ${
              isMobileShell ? 'rounded-t-3xl max-h-[88%]' : 'rounded-3xl max-w-md max-h-[86vh]'
            }`}
          >
            {isMobileShell && (
              <div className="pt-2.5 pb-1 flex justify-center shrink-0">
                <div className="w-10 h-1 rounded-full bg-white/20" />
              </div>
            )}

            <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center justify-between shrink-0">
              <h2 className="text-base font-bold text-white">创建多 AI 群聊</h2>
              <button
                onClick={() => setShowCreateSheet(false)}
                className="min-h-[40px] min-w-[40px] rounded-full bg-white/[0.05] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRoomSubmit} className="p-5 overflow-y-auto space-y-4 flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  房间名称
                </label>
                <input
                  type="text"
                  value={newRoomTitle}
                  onChange={(e) => setNewRoomTitle(e.target.value)}
                  placeholder="例如：深夜茶话会、骑士与侦探"
                  required
                  className="w-full h-11 px-3.5 rounded-xl bg-[#181B26] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  剧情主题
                </label>
                <input
                  type="text"
                  value={newRoomTopic}
                  onChange={(e) => setNewRoomTopic(e.target.value)}
                  placeholder="例如：大家一起讨论今天遇到的奇闻趣事"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#181B26] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">
                  邀请成员（1 - 3 位）
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {characters.map((c) => {
                    const selected = selectedCharIds.includes(c.id);
                    return (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => toggleCharSelection(c.id)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                          selected
                            ? 'bg-violet-600/20 border-violet-500 text-white'
                            : 'bg-[#181B26] border-white/[0.06] text-slate-400 hover:text-white'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0">
                          <SafeImage
                            src={c.avatar}
                            alt={c.name}
                            className="w-full h-full object-cover"
                            fallbackText={c.name}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold truncate text-white">{c.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{c.title}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
              >
                立即开启群聊
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
