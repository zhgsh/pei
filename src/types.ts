export interface Character {
  id: string;
  name: string;
  title: string;
  avatar: string;
  banner: string;
  tags: string[];
  description: string;
  personality: string;
  scenario: string;
  greeting: string;
  creator: string;
  chatsCount: number;
  likesCount: number;
  isCustom?: boolean;
  accentColor?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  senderName?: string;
}

export interface ChatSession {
  characterId: string;
  messages: Message[];
  affection: number; // 0 - 100
  lastActive: number;
}

export interface GroupRoom {
  id: string;
  title: string;
  topic: string;
  characterIds: string[];
  messages: Message[];
  createdAt: number;
}

export interface UserPersona {
  name: string;
  bio: string;
}

export type ActiveTab = 'explore' | 'chats' | 'rooms' | 'create' | 'profile';
