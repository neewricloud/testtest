export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface Persona {
  id: string;
  name: string;
  role: string;
  description: string;
  avatar: string;
  color: string;
  systemInstruction: string;
  greeting: string;
}

export interface EmotionLog {
  id: string;
  date: string; // YYYY-MM-DD
  mood: number; // 1-5 (Worst to Best)
  stress: number; // 1-5 (Low to High)
  notes: string;
  category: string; // '민원', '수업', '동료관계', '업무과다', '기타'
}

export interface ComplaintTemplate {
  id: string;
  title: string;
  scenario: string;
  guide: string;
  draftStructure: string;
}
