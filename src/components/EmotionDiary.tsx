import React, { useState, useEffect } from "react";
import { 
  Smile, Frown, Brain, Heart, Calendar, PlusCircle, Trash2, 
  Sparkles, MessageSquareHeart, CheckCircle2, FileText, Download, Upload, AlertCircle
} from "lucide-react";
import { EmotionLog } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend 
} from "recharts";

const MOOD_EMOJIS = [
  { val: 1, label: "매우 우울", emoji: "😭", color: "text-blue-500 bg-blue-50 border-blue-200" },
  { val: 2, label: "조금 슬픔", emoji: "😢", color: "text-indigo-400 bg-indigo-50 border-indigo-200" },
  { val: 3, label: "평범해요", emoji: "😐", color: "text-stone-500 bg-stone-50 border-stone-200" },
  { val: 4, label: "괜찮아요", emoji: "🙂", color: "text-emerald-500 bg-emerald-50 border-emerald-200" },
  { val: 5, label: "기분 좋음", emoji: "🤩", color: "text-amber-500 bg-amber-50 border-amber-200" }
];

const STRESS_LEVELS = [
  { val: 1, label: "매우 안정 (1)", desc: "평온함", color: "bg-green-500" },
  { val: 2, label: "조금 긴장 (2)", desc: "살짝 예민", color: "bg-emerald-400" },
  { val: 3, label: "보통 스트레스 (3)", desc: "감당 가능", color: "bg-yellow-400" },
  { val: 4, label: "높은 스트레스 (4)", desc: "몸이 뻐근함", color: "bg-orange-500" },
  { val: 5, label: "극도 스트레스 (5)", desc: "폭발 직전", color: "bg-red-500 animate-pulse" }
];

const CATEGORIES = [
  { id: "민원", label: "학부모 민원" },
  { id: "수업", label: "학생 생활지도/수업" },
  { id: "동료관계", label: "교내 동료/관리자 관계" },
  { id: "업무과다", label: "행정 업무 과다" },
  { id: "기타", label: "개인 사정/기타" }
];

// Initial realistic samples so the teacher has immediate visual feedback
const INITIAL_LOGS: EmotionLog[] = [
  {
    id: "log-1",
    date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    mood: 2,
    stress: 4,
    category: "민원",
    notes: "학부모님으로부터 밤 9시에 아이 가방에 연필이 없어졌다는 항의 문자 수신. 퇴근 후에도 계속 신경 쓰여 잠을 설쳤다."
  },
  {
    id: "log-2",
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    mood: 3,
    stress: 3,
    category: "수업",
    notes: "수업 시간에 계속 큰소리를 지르고 돌아다니는 학생 지도. 다행히 옆 반 선생님이 조언해주셔서 조금 차분하게 대처할 수 있었다."
  },
  {
    id: "log-3",
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    mood: 1,
    stress: 5,
    category: "업무과다",
    notes: "교육청 감사 자료 준비와 공문 마감 10개가 겹친 날. 온종일 컴퓨터 앞에만 앉아있었더니 뒷목이 너무 아프고 지친다."
  },
  {
    id: "log-4",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    mood: 3,
    stress: 3,
    category: "동료관계",
    notes: "동학년 회의에서 업무 분담 조율. 조금 이견이 있었지만 무난하게 협의가 끝났다."
  },
  {
    id: "log-5",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    mood: 4,
    stress: 2,
    category: "수업",
    notes: "금요일이라 아이들 마음도 붕 떴지만 수업 자체는 큰 사건 없이 즐겁게 끝냈다."
  },
  {
    id: "log-6",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    mood: 5,
    stress: 1,
    category: "기타",
    notes: "오랜만에 찾아온 주말! 숲속 카페에 가서 책을 읽고 푹 쉬었더니 살 것 같다."
  }
];

export default function EmotionDiary() {
  const [logs, setLogs] = useState<EmotionLog[]>(() => {
    const saved = localStorage.getItem("teacher_emotion_logs");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return INITIAL_LOGS; }
    }
    return INITIAL_LOGS;
  });

  // Save to localStorage whenever logs change
  useEffect(() => {
    localStorage.setItem("teacher_emotion_logs", JSON.stringify(logs));
  }, [logs]);

  // Form State
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [mood, setMood] = useState<number>(3);
  const [stress, setStress] = useState<number>(3);
  const [category, setCategory] = useState<string>("민원");
  const [notes, setNotes] = useState<string>("");

  // AI prescription state
  const [analysisResult, setAnalysisResult] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if entry for date already exists, if so overwrite or warn
    const existingIndex = logs.findIndex(l => l.date === date);
    const newLog: EmotionLog = {
      id: "log-" + Date.now(),
      date,
      mood,
      stress,
      category,
      notes
    };

    if (existingIndex > -1) {
      if (confirm("해당 날짜에 이미 기록이 있습니다. 덮어쓸까요?")) {
        const updated = [...logs];
        updated[existingIndex] = newLog;
        setLogs(updated);
      }
    } else {
      setLogs(prev => [newLog, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
    }

    // Reset notes but keep other preferences
    setNotes("");
  };

  const handleDeleteLog = (id: string) => {
    if (confirm("이 기록을 삭제하시겠습니까?")) {
      setLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  // Trigger Gemini API Analysis
  const handleRequestAnalysis = async () => {
    if (logs.length === 0) return;
    
    setIsAnalyzing(true);
    setAnalysisError("");
    setAnalysisResult("");

    try {
      // Send last 10 logs for a concise analysis
      const recentLogs = [...logs].slice(0, 10);
      const response = await fetch("/api/emotion-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logs: recentLogs })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "감정 진단 처방을 받지 못했습니다.");
      }

      setAnalysisResult(data.text);
    } catch (error: any) {
      console.error(error);
      setAnalysisError(error.message || "서버 통신 중 에러가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Render Chart Data in Chronological order
  const chartData = [...logs]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10) // display last 10 records
    .map(l => ({
      date: l.date.substring(5), // MM-DD format
      "기분 수치 (Mood)": l.mood,
      "스트레스 (Stress)": l.stress,
    }));

  return (
    <div id="emotion-diary-container" className="flex flex-col gap-6 max-w-6xl mx-auto">
      
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-natural-sagelight/80 border border-natural-sageborder/50 p-6 rounded-3xl">
        <div className="flex gap-4 items-start">
          <span className="text-3xl p-3 bg-white border border-natural-border/30 rounded-2xl shadow-sm shrink-0">📓</span>
          <div>
            <h2 className="text-lg font-bold text-natural-sagedark">교사 감정 온도계 & 치유 일기</h2>
            <p className="text-sm text-natural-text mt-1 leading-relaxed">
              매일의 감정과 스트레스 수준을 기록해 보세요. 데이터가 누적되면 AI 치유사로부터 따뜻한 격려와 맞춤형 마음 처방전을 받을 수 있습니다.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Form Panel: 5 columns */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-natural-border/30 shadow-sm">
          <h3 className="font-bold text-natural-text text-base mb-4 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-natural-sage" />
            오늘의 감정 온도 기록하기
          </h3>

          <form onSubmit={handleAddLog} className="flex flex-col gap-5">
            {/* Date Picker */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-natural-muted">기록 날짜</label>
              <div className="relative">
                <input 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                  className="w-full bg-natural-sidebar/20 border border-natural-border/50 rounded-xl px-3.5 py-2.5 text-sm text-natural-text focus:outline-none focus:ring-2 focus:ring-natural-sage/20 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            {/* Mood Emojis selector */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-natural-muted">오늘의 종합 기분</label>
              <div className="grid grid-cols-5 gap-1.5">
                {MOOD_EMOJIS.map((m) => {
                  const isSelected = mood === m.val;
                  return (
                    <button
                      key={m.val}
                      type="button"
                      onClick={() => setMood(m.val)}
                      className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                        isSelected 
                          ? "border-natural-sage bg-[#9CA986] text-white shadow-sm scale-[1.03]" 
                          : "border-natural-border/30 bg-natural-sidebar/20 hover:bg-natural-sidebar/45 text-natural-text"
                      }`}
                    >
                      <span className="text-2xl mb-1">{m.emoji}</span>
                      <span className="text-[10px] font-medium leading-none">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stress level Selector */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-natural-muted flex justify-between">
                <span>오늘의 스트레스 지수</span>
                <span className="text-natural-sagedark font-bold">{STRESS_LEVELS[stress - 1].label}</span>
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {STRESS_LEVELS.map((s) => {
                  const isSelected = stress === s.val;
                  return (
                    <button
                      key={s.val}
                      type="button"
                      onClick={() => setStress(s.val)}
                      className={`py-2 rounded-xl border text-xs text-center font-medium transition-all ${
                        isSelected 
                          ? "border-natural-sage bg-[#9CA986] text-white shadow-sm scale-[1.03]" 
                          : "border-natural-border/30 bg-natural-sidebar/20 hover:bg-natural-sidebar/45 text-natural-text"
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className={`w-2.5 h-2.5 rounded-full ${s.color}`}></span>
                        <span>{s.val}단계</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-natural-muted italic">
                * {STRESS_LEVELS[stress - 1].desc} 상태입니다.
              </p>
            </div>

            {/* Stress Category */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-natural-muted">가장 자극적이었던 스트레스 영역</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-natural-sidebar/20 border border-natural-border/50 rounded-xl px-3 py-2.5 text-sm text-natural-text focus:outline-none focus:ring-2 focus:ring-natural-sage/20 focus:bg-white transition-all"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            {/* Notes / Diary */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-natural-muted">오늘 있었던 일과 마음 일기 (자유롭게)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="예: 오늘도 그 학생이 돌발 행동을 하여 진이 빠졌다... 다행히 다른 친구들이 수업을 잘 따라와 주었다."
                rows={4}
                className="w-full bg-natural-sidebar/20 border border-natural-border/50 rounded-xl px-4 py-3 text-sm text-natural-text placeholder-natural-muted focus:outline-none focus:ring-2 focus:ring-natural-sage/20 focus:bg-white transition-all resize-none"
              />
            </div>

            <button
              type="submit"
              id="add-log-btn"
              className="w-full py-3.5 bg-[#9CA986] hover:bg-[#8A9875] text-white rounded-xl text-sm font-bold shadow-md transition-all hover:translate-y-[-1px] active:translate-y-[0px]"
            >
              기록 남기기
            </button>
          </form>
        </div>

        {/* Right Dashboard Panel: 7 columns */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Chart Section */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border/30 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-natural-text text-base flex items-center gap-2">
                <Brain className="w-5 h-5 text-natural-sage" />
                선생님의 감정 & 스트레스 추이
              </h3>
              <span className="text-xs text-natural-muted font-medium">최근 10개 기록 기준</span>
            </div>

            {chartData.length > 1 ? (
              <div className="w-full h-64 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EBE9E0" />
                    <XAxis dataKey="date" stroke="#8A8880" fontSize={11} tickLine={false} />
                    <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#8A8880" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #D9D7CE", fontSize: "12px", backgroundColor: "#F7F6F0" }} />
                    <Legend wrapperStyle={{ fontSize: "11px", marginTop: "10px" }} />
                    <Line 
                      type="monotone" 
                      dataKey="기분 수치 (Mood)" 
                      stroke="#E5D3B3" 
                      strokeWidth={3} 
                      activeDot={{ r: 6 }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="스트레스 (Stress)" 
                      stroke="#9CA986" 
                      strokeWidth={3} 
                      activeDot={{ r: 6 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-natural-muted bg-natural-sidebar/20 rounded-2xl border border-dashed border-natural-border/50">
                <AlertCircle className="w-8 h-8 text-natural-border mb-2" />
                <p className="text-xs">데이터가 부족합니다. 기분 일기를 2개 이상 기록해 주세요!</p>
              </div>
            )}
          </div>

          {/* AI Emotional Diagnostic Prescription Service */}
          <div className="bg-natural-sagedark text-white p-6 rounded-3xl border border-natural-sage shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-[15%] translate-y-[-10%] opacity-15">
              <Sparkles className="w-48 h-48 text-[#E5D3B3] fill-[#E5D3B3]" />
            </div>
            
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex justify-between items-start gap-4">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-white/10 rounded-lg text-[#E5D3B3]">
                    <MessageSquareHeart className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-bold text-sm">AI 맞춤형 마음 처방전 받기</h4>
                    <p className="text-[11px] text-stone-200 mt-0.5">최근 기록 데이터를 분석해 심리 진단과 따뜻한 처방전을 생성합니다.</p>
                  </div>
                </div>
                
                <button
                  onClick={handleRequestAnalysis}
                  disabled={isAnalyzing || logs.length === 0}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                    logs.length === 0 
                      ? "bg-natural-sage text-white/50 cursor-not-allowed"
                      : isAnalyzing
                        ? "bg-[#D4C3A3] text-natural-sagedark"
                        : "bg-[#E5D3B3] hover:bg-[#D4C3A3] text-natural-sagedark active:scale-95"
                  }`}
                >
                  {isAnalyzing ? "처방전 제조 중..." : "AI 진단 요청"}
                </button>
              </div>

              {/* Show output prescription */}
              <AnimatePresence mode="wait">
                {isAnalyzing && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-4 bg-white/5 border border-white/10 rounded-xl text-xs leading-relaxed text-stone-200 flex items-center gap-3"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E5D3B3] animate-ping"></span>
                    <span>상담사님들이 최근 {logs.length}개의 마음 일기를 기반으로 따뜻한 위로와 스트레스 대처 전략을 담은 편지를 쓰고 있습니다. 잠시만 기다려주세요...</span>
                  </motion.div>
                )}

                {analysisError && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 bg-red-950/40 border border-red-900/40 rounded-xl text-xs text-red-300"
                  >
                    ⚠️ {analysisError}
                  </motion.div>
                )}

                {analysisResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 bg-white/5 border border-white/10 rounded-xl text-xs leading-relaxed text-stone-100"
                  >
                    <div className="flex items-center gap-2 text-[#E5D3B3] font-bold mb-3 border-b border-white/10 pb-2">
                      <Heart className="w-4 h-4 fill-[#E5D3B3]" />
                      <span>수신: 선생님의 소중한 마음에 부치는 AI 치유 서한</span>
                    </div>
                    <div className="space-y-3 whitespace-pre-wrap select-text leading-relaxed font-sans font-normal text-stone-100 text-xs sm:text-sm">
                      {analysisResult}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* List of Previous Logs */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border/30 shadow-sm flex-1">
            <h3 className="font-bold text-natural-text text-base mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-natural-sage" />
              마음기록 보관함
            </h3>

            <div className="max-h-[360px] overflow-y-auto space-y-3 pr-2">
              {logs.map((log) => {
                const moodObj = MOOD_EMOJIS.find(m => m.val === log.mood) || MOOD_EMOJIS[2];
                const stressObj = STRESS_LEVELS.find(s => s.val === log.stress) || STRESS_LEVELS[2];
                const catLabel = CATEGORIES.find(c => c.id === log.category)?.label || log.category;

                return (
                  <div key={log.id} className="p-4 bg-natural-sidebar/20 border border-natural-border/30 rounded-2xl flex flex-col gap-2 relative group hover:border-natural-border/60 transition-colors">
                    
                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="absolute top-4 right-4 text-natural-muted hover:text-red-500 transition-colors p-1"
                      title="기록 지우기"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-semibold text-natural-text font-mono bg-natural-sidebar/80 px-2.5 py-0.5 rounded-md">
                        {log.date}
                      </span>
                      <span className="text-xl" title={moodObj.label}>{moodObj.emoji}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        log.stress >= 4 ? "bg-red-50 text-red-600" : log.stress === 3 ? "bg-amber-50 text-amber-700" : "bg-natural-sagelight text-natural-sagedark"
                      }`}>
                        스트레스 {log.stress}단계
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-natural-sidebar/60 text-natural-text">
                        {catLabel}
                      </span>
                    </div>

                    {log.notes && (
                      <p className="text-natural-text text-xs mt-1.5 leading-relaxed select-text">
                        {log.notes}
                      </p>
                    )}
                  </div>
                );
              })}

              {logs.length === 0 && (
                <div className="text-center py-10 text-natural-muted text-xs">
                  작성된 기분 일기가 아직 없습니다. 왼쪽 폼에서 오늘 기분을 기록해보세요.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
