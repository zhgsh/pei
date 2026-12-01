import React, { useState, useEffect } from 'react';
import { Character, ChatSession, GroupRoom, ActiveTab, UserPersona } from './types';
import { INITIAL_CHARACTERS, INITIAL_ROOMS, CHARACTER_AVATAR_MAP, PRESET_AVATARS } from './data/mockCharacters';
import { Navbar } from './components/Navbar';
import { ExploreView } from './components/ExploreView';
import { ChatView } from './components/ChatView';
import { ChatsListView } from './components/ChatsListView';
import { GroupChatView } from './components/GroupChatView';
import { CreateView } from './components/CreateView';
import { ProfileView } from './components/ProfileView';
import { CharacterDetailModal } from './components/CharacterDetailModal';
import { AppFrameWrapper } from './components/AppFrameWrapper';
import { useAppLayout } from './context/LayoutContext';

function AppShellContent() {
  const { isMobileShell } = useAppLayout();
  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');

  // Characters state with automatic local portrait migration
  const [characters, setCharacters] = useState<Character[]>(() => {
    const saved = localStorage.getItem('soulmate_characters');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Character[];
        return parsed.map((c, idx) => {
          const mappedAvatar = CHARACTER_AVATAR_MAP[c.id];
          const isExternalLegacy = !c.avatar || c.avatar.includes('unsplash.com');
          const safeAvatar = mappedAvatar || (isExternalLegacy ? PRESET_AVATARS[idx % PRESET_AVATARS.length] : c.avatar);
          return {
            ...c,
            avatar: safeAvatar,
            banner: safeAvatar,
          };
        });
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_CHARACTERS;
  });

  const [chatSessions, setChatSessions] = useState<Record<string, ChatSession>>(() => {
    const saved = localStorage.getItem('soulmate_chats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {};
  });

  const [rooms, setRooms] = useState<GroupRoom[]>(() => {
    const saved = localStorage.getItem('soulmate_rooms');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_ROOMS;
  });

  const [userPersona, setUserPersona] = useState<UserPersona>(() => {
    const saved = localStorage.getItem('soulmate_persona');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return { name: '旅人', bio: '' };
  });

  const [activeChatCharacter, setActiveChatCharacter] = useState<Character | null>(null);
  const [detailCharacter, setDetailCharacter] = useState<Character | null>(null);

  useEffect(() => {
    localStorage.setItem('soulmate_characters', JSON.stringify(characters));
  }, [characters]);

  useEffect(() => {
    localStorage.setItem('soulmate_chats', JSON.stringify(chatSessions));
  }, [chatSessions]);

  useEffect(() => {
    localStorage.setItem('soulmate_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem('soulmate_persona', JSON.stringify(userPersona));
  }, [userPersona]);

  const handleStartChat = (character: Character) => {
    if (!chatSessions[character.id]) {
      setChatSessions((prev) => ({
        ...prev,
        [character.id]: {
          characterId: character.id,
          messages: [],
          affection: 10,
          lastActive: Date.now(),
        },
      }));
    }
    setActiveChatCharacter(character);
  };

  const handleUpdateSession = (updatedSession: ChatSession) => {
    setChatSessions((prev) => ({
      ...prev,
      [updatedSession.characterId]: updatedSession,
    }));
  };

  const handleDeleteSession = (characterId: string) => {
    setChatSessions((prev) => {
      const copy = { ...prev };
      delete copy[characterId];
      return copy;
    });
  };

  const handleSaveCharacter = (newChar: Character) => {
    setCharacters((prev) => [newChar, ...prev]);
  };

  const activeChatsCount = Object.keys(chatSessions).filter(
    (id) => chatSessions[id]?.messages && chatSessions[id].messages.length > 0
  ).length;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#090A0F] text-slate-100 relative">
      {/* Desktop Top Header sits above main content */}
      {!isMobileShell && (
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeChatsCount={activeChatsCount}
        />
      )}

      {/* Main Active Screen */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {activeTab === 'explore' && (
          <ExploreView
            characters={characters}
            onOpenDetails={setDetailCharacter}
            onStartChat={handleStartChat}
          />
        )}

        {activeTab === 'chats' && (
          <ChatsListView
            characters={characters}
            chatSessions={chatSessions}
            onSelectChat={handleStartChat}
            onDeleteSession={handleDeleteSession}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'rooms' && (
          <GroupChatView
            rooms={rooms}
            characters={characters}
            userPersona={userPersona}
            onCreateRoom={(newRoom) => setRooms((prev) => [newRoom, ...prev])}
            onUpdateRoom={(updated) =>
              setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
            }
            onDeleteRoom={(roomId) => setRooms((prev) => prev.filter((r) => r.id !== roomId))}
          />
        )}

        {activeTab === 'create' && (
          <CreateView
            onSaveCharacter={handleSaveCharacter}
            onStartChat={handleStartChat}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            characters={characters}
            chatSessions={chatSessions}
            userPersona={userPersona}
            onUpdatePersona={setUserPersona}
            onSelectCharacter={handleStartChat}
          />
        )}
      </main>

      {/* Mobile Native Bottom Tab Bar sits below main content */}
      {isMobileShell && (
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeChatsCount={activeChatsCount}
        />
      )}

      {/* Contained Native Chat Overlay */}
      {activeChatCharacter && (
        <ChatView
          character={activeChatCharacter}
          chatSession={
            chatSessions[activeChatCharacter.id] || {
              characterId: activeChatCharacter.id,
              messages: [],
              affection: 10,
              lastActive: Date.now(),
            }
          }
          userPersona={userPersona}
          onUpdateSession={handleUpdateSession}
          onBack={() => setActiveChatCharacter(null)}
        />
      )}

      {/* Contained Native Bottom Sheet / Detail Modal */}
      <CharacterDetailModal
        character={detailCharacter}
        onClose={() => setDetailCharacter(null)}
        onStartChat={handleStartChat}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppFrameWrapper>
      <AppShellContent />
    </AppFrameWrapper>
  );
}
