import React, { useState, useEffect, useRef } from 'react';
import { Character, Message, ChatSession, UserPersona } from '../types';
import { Send, ArrowLeft, MoreHorizontal, Volume2, VolumeX, RotateCcw, RefreshCw, Sparkles, X } from 'lucide-react';
import { useAppLayout } from '../context/LayoutContext';
import { SafeImage } from './SafeImage';
import { RoleplayText } from './RoleplayText';

interface ChatViewProps {
  character: Character;
  chatSession: ChatSession;
  userPersona: UserPersona;
  onUpdateSession: (updatedSession: ChatSession) => void;
  onBack: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  character,
  chatSession,
  userPersona,
  onUpdateSession,
  onBack,
}) => {
  const { isMobileShell, showToast } = useAppLayout();
  const [messages, setMessages] = useState<Message[]>(chatSession.messages);
  const [inputMessage, setInputMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSheet, setShowSheet] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Seed initial greeting if empty
  useEffect(() => {
    if (messages.length === 0 && character.greeting) {
      const initialMsg: Message = {
        id: 'greet-' + Date.now(),
        role: 'assistant',
        content: character.greeting,
        timestamp: Date.now(),
      };
      setMessages([initialMsg]);
      onUpdateSession({
        ...chatSession,
        messages: [initialMsg],
      });
    }
  }, [character.id]);

  // Stop speech when unmounting
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const callChatApi = async (historyMsgs: Message[], userText: string) => {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        character,
        history: historyMsgs.map((m) => ({ role: m.role, content: m.content })),
        message: userText,
        userPersona,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || '生成回复失败');
    }
    return data;
  };

  const handleSendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? inputMessage).trim();
    if (!text || isGenerating) return;

    if (!textOverride) setInputMessage('');

    const newUserMsg: Message = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    setIsGenerating(true);

    try {
      const data = await callChatApi(messages, text);
      const assistantMsg: Message = {
        id: 'msg-res-' + Date.now(),
        role: 'assistant',
        content: data.reply,
        timestamp: Date.now(),
      };

      const finalMessages = [...updatedMessages, assistantMsg];
      setMessages(finalMessages);

      const newAffection = Math.min(100, chatSession.affection + (data.affectionGain || 2));
      onUpdateSession({
        ...chatSession,
        messages: finalMessages,
        affection: newAffection,
        lastActive: Date.now(),
      });
    } catch (err: any) {
      showToast(err.message || '网络异常，请重试', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateLast = async () => {
    if (isGenerating || messages.length < 2) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role !== 'assistant') return;

    // Find the last user message right before it
    const withoutLastAi = messages.slice(0, -1);
    const lastUserMsg = [...withoutLastAi].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;

    const historyBeforeLastUser = withoutLastAi.slice(0, withoutLastAi.lastIndexOf(lastUserMsg));
    setMessages(withoutLastAi);
    setIsGenerating(true);

    try {
      const data = await callChatApi(historyBeforeLastUser, lastUserMsg.content);
      const regenerated: Message = {
        id: 'msg-regen-' + Date.now(),
        role: 'assistant',
        content: data.reply,
        timestamp: Date.now(),
      };
      const finalMessages = [...withoutLastAi, regenerated];
      setMessages(finalMessages);
      onUpdateSession({
        ...chatSession,
        messages: finalMessages,
        lastActive: Date.now(),
      });
    } catch (err: any) {
      setMessages(messages);
      showToast(err.message || '重新生成失败', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleSpeak = (text: string, id: string) => {
    if (!('speechSynthesis' in window)) {
      showToast('当前浏览器不支持语音合成', 'info');
      return;
    }
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    // Strip *action* markers for cleaner spoken output
    const spokenText = text.replace(/\*[^*]+\*/g, '').trim() || text;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'zh-CN';
    utterance.rate = 1.02;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const insertActionAsterisks = () => {
    const next = inputMessage ? `${inputMessage} ** ` : '**';
    setInputMessage(next);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        const pos = next.lastIndexOf('*');
        inputRef.current.setSelectionRange(pos, pos);
      }
    }, 10);
  };

  const getAffectionStage = (aff: number) => {
    if (aff < 25) return '初识';
    if (aff < 55) return '熟悉';
    if (aff < 85) return '亲密';
    return '灵魂共鸣';
  };

  const quickPrompts = ['*轻轻点头微笑*', '今天过得怎么样？', '*递上一杯热饮*'];

  return (
    <div className="absolute inset-0 z-40 bg-[#090A0F] flex flex-col overflow-hidden">
      {/* Atmospheric Blurred Character Backdrop (CatBox Signature) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <SafeImage
          src={character.avatar}
          alt=""
          className="w-full h-full object-cover opacity-[0.11] blur-2xl scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090A0F]/80 via-[#090A0F]/85 to-[#090A0F]" />
      </div>

      {/* Native Chat Header */}
      <header className="relative z-10 h-14 px-3 bg-[#0D0F16]/85 backdrop-blur-lg border-b border-white/[0.06] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onBack}
            aria-label="返回"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            onClick={() => setShowSheet(true)}
            className="flex items-center gap-2.5 min-w-0 text-left py-1 pr-2 rounded-xl hover:bg-white/[0.04] transition-colors"
          >
            <div className="w-9 h-9 rounded-full overflow-hidden border border-white/15 shrink-0">
              <SafeImage
                src={character.avatar}
                alt={character.name}
                className="w-full h-full object-cover"
                fallbackText={character.name}
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white truncate">{character.name}</h2>
              <p className="text-[11px] text-rose-300/90 tabular-nums truncate">
                {getAffectionStage(chatSession.affection)} · 亲密度 {chatSession.affection}%
              </p>
            </div>
          </button>
        </div>

        <button
          onClick={() => setShowSheet(true)}
          aria-label="角色设定与详情"
          className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>

        {/* Subtle 2px Affection Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/[0.04]">
          <div
            className="h-full bg-rose-500 transition-all duration-500"
            style={{ width: `${chatSession.affection}%` }}
          />
        </div>
      </header>

      {/* Scrollable Chat Thread */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {/* Compact Scenario Prologue */}
        <div className="mx-auto max-w-md bg-[#12141D]/85 border border-white/[0.06] rounded-2xl px-4 py-3 text-xs text-slate-400 leading-relaxed text-center">
          <span className="text-rose-400 font-semibold block mb-0.5">故事背景</span>
          {character.scenario}
        </div>

        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const isLastAi = !isUser && idx === messages.length - 1;

          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-900 border border-white/10 shrink-0 mb-1">
                  <SafeImage
                    src={character.avatar}
                    alt={character.name}
                    className="w-full h-full object-cover"
                    fallbackText={character.name}
                  />
                </div>
              )}

              <div className={`max-w-[82%] space-y-1.5 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-[14px] shadow-md ${
                    isUser
                      ? 'bg-rose-500 text-white rounded-br-sm'
                      : 'bg-[#161925]/95 text-slate-100 border border-white/[0.07] rounded-bl-sm'
                  }`}
                >
                  <RoleplayText content={msg.content} isUser={isUser} />
                </div>

                {/* Clean Inline Utility Actions on AI Messages */}
                {!isUser && (
                  <div className="flex items-center gap-3 px-1 text-[11px] text-slate-500">
                    <span className="tabular-nums">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <button
                      onClick={() => toggleSpeak(msg.content, msg.id)}
                      className={`flex items-center gap-1 py-0.5 transition-colors ${
                        speakingId === msg.id ? 'text-rose-400 font-medium' : 'hover:text-slate-300'
                      }`}
                    >
                      {speakingId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>停止</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>朗读</span>
                        </>
                      )}
                    </button>
                    {isLastAi && messages.length >= 2 && (
                      <button
                        onClick={handleRegenerateLast}
                        disabled={isGenerating}
                        className="flex items-center gap-1 py-0.5 hover:text-slate-300 transition-colors disabled:opacity-40"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>换一句</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isGenerating && (
          <div className="flex items-end gap-2.5">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-900 border border-white/10 shrink-0">
              <SafeImage
                src={character.avatar}
                alt={character.name}
                className="w-full h-full object-cover"
                fallbackText={character.name}
              />
            </div>
            <div className="bg-[#161925] border border-white/[0.07] px-4 py-3 rounded-2xl rounded-bl-sm text-xs text-slate-400 flex items-center gap-2">
              <span>{character.name} 正在输入</span>
              <span className="inline-flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce [animation-delay:0.3s]" />
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Roleplay Prompt Strip + Composer */}
      <div className="relative z-10 bg-[#0D0F16]/95 backdrop-blur-lg border-t border-white/[0.06] px-3 pt-2.5 pb-3 space-y-2.5 shrink-0">
        {!isGenerating && messages.length <= 4 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSendMessage(prompt)}
                className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.07] text-xs text-slate-300 whitespace-nowrap shrink-0 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={insertActionAsterisks}
            title="插入动作描写 *...*"
            className="min-h-[44px] px-2.5 rounded-xl bg-[#161925] border border-white/[0.07] text-xs font-medium text-slate-400 hover:text-white shrink-0 transition-colors"
          >
            *动作*
          </button>
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={`向 ${character.name} 发送消息...`}
            className="flex-1 h-11 px-3.5 rounded-xl bg-[#161925] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isGenerating}
            aria-label="发送消息"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Native Slide-Up Lore & Settings Sheet */}
      {showSheet && (
        <div
          className={`absolute inset-0 z-50 bg-black/70 backdrop-blur-sm flex ${
            isMobileShell ? 'items-end' : 'items-center justify-center p-6'
          }`}
          onClick={() => {
            setShowSheet(false);
            setConfirmReset(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`bg-[#12141D] border border-white/[0.08] w-full flex flex-col overflow-hidden shadow-2xl ${
              isMobileShell ? 'rounded-t-3xl max-h-[85%]' : 'rounded-3xl max-w-md max-h-[82vh]'
            }`}
          >
            {isMobileShell && (
              <div className="pt-2.5 pb-1 flex justify-center shrink-0">
                <div className="w-10 h-1 rounded-full bg-white/20" />
              </div>
            )}

            <div className="px-5 py-3 border-b border-white/[0.06] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0">
                  <SafeImage
                    src={character.avatar}
                    alt={character.name}
                    className="w-full h-full object-cover"
                    fallbackText={character.name}
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white truncate">{character.name}</h3>
                  <p className="text-xs text-rose-400 truncate">{character.title}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowSheet(false);
                  setConfirmReset(false);
                }}
                className="min-h-[44px] min-w-[44px] rounded-full bg-white/[0.05] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {/* Affection Card */}
              <div className="bg-[#181B26] rounded-2xl p-4 border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                    关系阶段：{getAffectionStage(chatSession.affection)}
                  </span>
                  <span className="text-rose-400 tabular-nums">{chatSession.affection}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-500"
                    style={{ width: `${chatSession.affection}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-slate-400">性格特点</h4>
                <p className="text-sm text-slate-200 leading-relaxed">{character.personality}</p>
              </div>

              <div className="h-px bg-white/[0.06]" />

              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-slate-400">角色传记</h4>
                <p className="text-sm text-slate-200 leading-relaxed">{character.description}</p>
              </div>
            </div>

            <div className="p-5 border-t border-white/[0.06] shrink-0">
              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="w-full h-11 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>重新开始这段剧情</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 h-11 rounded-xl bg-white/[0.06] text-slate-300 text-xs font-semibold"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      const resetMsg: Message = {
                        id: 'greet-' + Date.now(),
                        role: 'assistant',
                        content: character.greeting,
                        timestamp: Date.now(),
                      };
                      setMessages([resetMsg]);
                      onUpdateSession({
                        ...chatSession,
                        messages: [resetMsg],
                        affection: 10,
                        lastActive: Date.now(),
                      });
                      setConfirmReset(false);
                      setShowSheet(false);
                      showToast('已重置为初始剧情', 'success');
                    }}
                    className="flex-1 h-11 rounded-xl bg-rose-500 text-white text-xs font-semibold"
                  >
                    确认重置
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
