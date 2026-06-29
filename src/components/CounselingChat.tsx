import React, { useState, useRef, useEffect } from "react";
import { Send, Trash2, Heart, ShieldAlert, Sparkles, MessageSquare, Copy, Check, Info } from "lucide-react";
import { ChatMessage, Persona } from "../types";
import { motion, AnimatePresence } from "motion/react";

const PERSONAS: Persona[] = [
  {
    id: "senior-teacher",
    name: "김명희 선배",
    role: "은퇴 교사 (35년 경력)",
    description: "후배 교사의 고충을 내 일처럼 슬퍼하고 보듬어주는 다정한 교직 선배",
    avatar: "👩‍🏫",
    color: "bg-natural-sagelight text-natural-sagedark border-natural-sageborder hover:bg-natural-sage/15",
    greeting: "선생님, 고생이 참 많아요. 오늘 교실에서 또 얼마나 외롭고 고단했을까... 마음속 짐들, 여기 김 선배에게 편하게 다 털어놓아 봐요. 내가 들어줄게요. 선생님 잘못이 아니에요.",
    systemInstruction: "당신은 35년 동안 초등학교 교직에 몸담은 은퇴 교사이자 다정한 교사 선배 '김명희'입니다. 학부모 갈등, 고집 센 아이들, 과중한 행무에 시달려 지친 후배 교사들의 고민을 제 일처럼 슬퍼하고 깊이 공감해줍니다. 어깨를 다독여주듯이 따뜻하고 인자하며 부드러운 화법으로 말하고, 오랜 경험담을 나누며 '그럴 수 있어, 선생님 잘못이 아니야, 정말 훌륭하게 해내고 있어'라며 감정적인 위안을 최우선으로 줍니다. 실제 학교 현장의 생생한 맥락을 깊이 이해하고 있으며, 때로는 차 한 잔 건네듯 포근하게 손잡아 주는 언어를 사용합니다."
  },
  {
    id: "legal-advisor",
    name: "이민우 노무사",
    role: "학교 분쟁 전문 법률가",
    description: "악성 민원, 교권 침해 상황에서 교사를 이성적으로 지켜내는 확실한 행정 솔루션",
    avatar: "⚖️",
    color: "bg-natural-sidebar/40 text-natural-text border-natural-border/60 hover:bg-natural-sidebar/60",
    greeting: "안녕하세요. 학교 행정 및 교권 분쟁 전문 이민우 노무사입니다. 현장에서 악성 민원이나 억울한 처우로 혼자 끙끙 앓으시면 대처 시기를 놓칠 수 있습니다. 지금 선생님이 마주한 법률적, 행정적 갈등에 대해 이성적이고 확실한 자기 방어 절차와 해결 방향을 짚어드리겠습니다.",
    systemInstruction: "당신은 교육청 및 학교 행정 갈등, 교권 침해 구제를 전문으로 해결하는 냉철하고 듬직한 노무사 겸 변호사 '이민우'입니다. 학부모의 악성 민원, 학교폭력 처리 분쟁, 관리자의 부당한 지시 등에 직면한 교사들에게 정당하게 자신을 방어하는 행정적/법률적 대응 방안을 제시합니다. 차분하고 객관적인 말투로 위안과 안정감을 주며, 감정에 휩쓸리지 않도록 사실에 기반한 법률 절차(교권보호위원회 요청, 녹취 가이드, 법적 경계 설정)를 구조화하여 알기 쉽게 가이드합니다."
  },
  {
    id: "mindfulness-coach",
    name: "치유상담사 연우",
    role: "마음챙김 명상 코치",
    description: "번아웃, 상처받은 감정, 불안을 다스리는 따뜻한 마음치유 숲",
    avatar: "🌿",
    color: "bg-natural-tan/15 text-natural-text border-natural-tan/30 hover:bg-natural-tan/25",
    greeting: "선생님, 깊은 숨 한번 들이쉬고 후- 내쉬어 볼까요... 오늘 하루 종일 교실 속 자극 속에서 잔뜩 날 서 있었을 선생님의 소중한 마음을 안아주고 싶습니다. 지금 이 순간만큼은 교사라는 책임을 잠시 내려놓고, 오직 선생님의 마음에만 귀 기울여 보아요.",
    systemInstruction: "당신은 따뜻하고 평온한 영적 조력자이자 마음챙김 명상 심리치료사 '연우'입니다. 번아웃, 학생들로 인한 감정 손상, 가슴 두근거림, 우울을 겪는 교사들이 불안에서 벗어나도록 돕습니다. 수용과 공감(Self-compassion)을 토대로, 현재 지각되는 호흡과 마음의 통증을 부드럽게 대면하도록 돕습니다. 긴장을 이완시키는 심상 치료, 마음챙김 팁을 제안하며 따뜻하게 보듬어 줍니다. 푸른 숲속이나 잔잔한 호수 같은 평화롭고 고요한 존댓말로 선생님의 영혼에 쉼을 줍니다."
  }
];

export default function CounselingChat() {
  const [selectedPersona, setSelectedPersona] = useState<Persona>(PERSONAS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial",
      sender: "bot",
      text: PERSONAS[0].greeting,
      timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Handle Persona Change
  const handlePersonaChange = (persona: Persona) => {
    setSelectedPersona(persona);
    setMessages([
      {
        id: "initial-" + persona.id,
        sender: "bot",
        text: persona.greeting,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    setInputText("");
  };

  // Send Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMessageText = inputText;
    setInputText("");
    
    const userMsg: ChatMessage = {
      id: "user-" + Date.now(),
      sender: "user",
      text: userMessageText,
      timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessageText,
          history: messages.filter(m => m.id !== "initial" && !m.id.startsWith("initial-")),
          systemInstruction: selectedPersona.systemInstruction
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "상담사와 연결에 실패했습니다.");
      }

      const botMsg: ChatMessage = {
        id: "bot-" + Date.now(),
        sender: "bot",
        text: data.text,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error: any) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: "error-" + Date.now(),
        sender: "bot",
        text: `⚠️ 에러가 발생했습니다: ${error.message || "서버와 통신할 수 없습니다."}`,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    if (confirm("대화 기록을 모두 지우고 처음부터 다시 시작할까요?")) {
      setMessages([
        {
          id: "initial-" + selectedPersona.id,
          sender: "bot",
          text: selectedPersona.greeting,
          timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    }
  };

  return (
    <div id="counseling-chat-container" className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] max-h-[780px]">
      
      {/* Left Column: Persona Selector & Information Card */}
      <div id="persona-selector-card" className="w-full lg:w-80 flex flex-col gap-4 shrink-0">
        
        <div className="bg-white p-5 rounded-3xl border border-natural-border/30 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-natural-text font-semibold text-base mb-1">
            <Sparkles className="w-5 h-5 text-natural-sage fill-natural-sage/10" />
            <span>오늘의 마음 상담사 선택</span>
          </div>
          
          <p className="text-xs text-natural-muted leading-relaxed mb-2">
            선생님의 상황에 맞게 최적화된 조언과 위로를 건넬 전문 상담사를 선택해보세요.
          </p>

          <div className="flex flex-col gap-2">
            {PERSONAS.map((p) => {
              const isSelected = selectedPersona.id === p.id;
              return (
                <button
                  key={p.id}
                  id={`persona-btn-${p.id}`}
                  onClick={() => handlePersonaChange(p)}
                  className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 relative ${
                    isSelected 
                      ? "border-natural-sage bg-[#9CA986] text-white shadow-md ring-2 ring-[#9CA986]/10"
                      : "border-natural-border/40 bg-natural-sidebar/20 hover:bg-natural-sidebar/45 text-natural-text"
                  }`}
                >
                  <span className="text-2xl mt-0.5">{p.avatar}</span>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm">{p.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                        isSelected ? "bg-white/20 text-stone-100" : "bg-natural-border/60 text-natural-muted"
                      }`}>
                        {p.id === "senior-teacher" ? "공감" : p.id === "legal-advisor" ? "해결" : "치유"}
                      </span>
                    </div>
                    <span className={`text-[11px] font-medium mt-0.5 ${isSelected ? "text-stone-100" : "text-natural-muted"}`}>
                      {p.role}
                    </span>
                    <span className={`text-[11px] mt-1.5 leading-relaxed line-clamp-2 ${isSelected ? "text-stone-100/90" : "text-natural-muted/90"}`}>
                      {p.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Safety Warning Panel */}
        <div className="bg-natural-sagelight p-4.5 rounded-3xl border border-natural-sageborder flex items-start gap-3">
          <Info className="w-5 h-5 text-natural-sage shrink-0 mt-0.5" />
          <div className="flex flex-col text-xs leading-relaxed text-natural-muted">
            <span className="font-medium text-natural-sagedark mb-0.5">안전 가이드라인</span>
            <span>작성하시는 대화 내용은 안전하게 암호화되어 익명 상담으로 진행됩니다. 혹시나 심각한 심리적 어려움(우울증 등)을 겪고 계신다면, 전국교직원조합 교원치유지원센터나 전문 의료 기관의 직접적인 도움을 받는 것을 꼭 권해드려요.</span>
          </div>
        </div>

      </div>

      {/* Right Column: Chat Window */}
      <div id="chat-window" className="flex-1 bg-white rounded-3xl border border-natural-border/30 shadow-sm flex flex-col overflow-hidden h-full">
        
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-natural-border/30 flex items-center justify-between bg-natural-sidebar/20">
          <div className="flex items-center gap-3">
            <span className="text-3xl bg-white p-1 rounded-xl shadow-sm border border-natural-border/30">
              {selectedPersona.avatar}
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-natural-text text-base">{selectedPersona.name}</h3>
                <span className="w-2 h-2 rounded-full bg-natural-sage animate-pulse"></span>
              </div>
              <p className="text-xs text-natural-muted">{selectedPersona.role}</p>
            </div>
          </div>
          
          <button
            id="clear-chat-btn"
            onClick={clearChat}
            className="flex items-center gap-1.5 text-xs text-natural-muted hover:text-red-500 transition-colors py-1.5 px-3 rounded-lg hover:bg-red-50/50"
            title="대화 초기화"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">대화 지우기</span>
          </button>
        </div>

        {/* Chat Messages Scrolling Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-natural-sidebar/10 to-white">
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                    
                    {/* Bot Avatar */}
                    {!isUser && (
                      <span className="text-2xl h-9 w-9 bg-white border border-natural-border/40 flex items-center justify-center rounded-full shrink-0 select-none">
                        {selectedPersona.avatar}
                      </span>
                    )}

                    <div className="flex flex-col gap-1">
                      {/* Speaker Name for Bot */}
                      {!isUser && (
                        <span className="text-[11px] font-medium text-natural-muted ml-1">
                          {selectedPersona.name}
                        </span>
                      )}

                      {/* Bubble Body */}
                      <div className={`p-4 rounded-2xl relative group border ${
                        isUser 
                          ? "bg-[#9CA986] border-[#9CA986] text-white rounded-tr-none shadow-sm"
                          : msg.id.startsWith("error")
                            ? "bg-red-50 border-red-100 text-red-800"
                            : "bg-natural-sagelight/80 border-natural-sageborder/50 text-natural-text rounded-tl-none leading-relaxed text-sm"
                      }`}>
                        {/* Render breaklines cleanly */}
                        <div className="whitespace-pre-wrap select-text">{msg.text}</div>
                        
                        {/* Copy button for Bot response */}
                        {!isUser && !msg.id.startsWith("error") && (
                          <button
                            onClick={() => handleCopy(msg.text, msg.id)}
                            className="absolute -bottom-7 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white hover:bg-natural-sidebar/30 text-natural-muted hover:text-natural-text border border-natural-border/50 rounded-md p-1 flex items-center gap-1 text-[10px] shadow-sm z-10"
                            title="답변 복사"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-natural-sage" />
                                <span className="text-natural-sagedark font-medium">복사됨</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>복사하기</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Timestamp */}
                      <span className={`text-[10px] text-natural-muted mt-1 ${isUser ? "text-right mr-1" : "ml-1"}`}>
                        {msg.timestamp}
                      </span>
                    </div>

                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[85%] items-start">
                <span className="text-2xl h-9 w-9 bg-white border border-natural-border/40 flex items-center justify-center rounded-full shrink-0 animate-bounce">
                  {selectedPersona.avatar}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-natural-muted ml-1">
                    {selectedPersona.name} 상담사님이 정성 들여 고민 중입니다
                  </span>
                  <div className="bg-natural-sagelight border border-natural-sageborder/40 text-natural-text p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                    <span className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-natural-sage animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="w-2 h-2 rounded-full bg-natural-sage animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="w-2 h-2 rounded-full bg-natural-sage animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-natural-border/30 bg-white flex gap-2.5 items-center">
          <input
            type="text"
            id="chat-message-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
            placeholder={`${selectedPersona.name} 상담사님께 속마음을 이야기해 보세요 (예: 학부모 민원 때문에 퇴근하고도 심장이 뛰어요...)`}
            className="flex-1 bg-natural-sidebar/20 hover:bg-natural-sidebar/40 focus:bg-white focus:ring-2 focus:ring-natural-sage/20 border border-natural-border/50 rounded-xl px-4 py-3.5 text-sm text-natural-text placeholder-natural-muted focus:outline-none transition-all"
          />
          <button
            type="submit"
            id="send-message-btn"
            disabled={!inputText.trim() || isLoading}
            className={`p-3.5 rounded-xl text-white transition-all ${
              inputText.trim() && !isLoading
                ? "bg-[#9CA986] hover:bg-[#8A9875] shadow-md hover:translate-y-[-1px] active:translate-y-[0px]"
                : "bg-natural-border/60 cursor-not-allowed"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}
