import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Wind, Sparkles, Heart, HelpCircle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BreathingPattern {
  id: string;
  name: string;
  desc: string;
  cycle: { phase: "inhale" | "hold" | "exhale" | "holdPost"; duration: number; text: string }[];
}

const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: "equal",
    name: "균등 균형 호흡 (기본)",
    desc: "마음을 차분하게 가라앉히고 맥박을 안정시키는 편안한 대칭형 호흡입니다.",
    cycle: [
      { phase: "inhale", duration: 4, text: "코로 깊게 숨을 들이마십니다" },
      { phase: "exhale", duration: 4, text: "입으로 가늘고 길게 숨을 내쉽니다" }
    ]
  },
  {
    id: "box",
    name: "박스 호흡법 (교실 속 극도 긴장 시)",
    desc: "미 해군 특수부대(Navy SEAL)도 사용하는 호흡법으로, 폭발적인 급성 분노나 공포감을 급격히 해소합니다.",
    cycle: [
      { phase: "inhale", duration: 4, text: "천천히 숨을 마십니다" },
      { phase: "hold", duration: 4, text: "숨을 꼭 멈춥니다" },
      { phase: "exhale", duration: 4, text: "폐를 비우며 숨을 내쉽니다" },
      { phase: "holdPost", duration: 4, text: "다 비운 채로 멈춥니다" }
    ]
  },
  {
    id: "calm",
    name: "4-7-8 깊은 안심 호흡법",
    desc: "부교감 신경계를 활성화하여 불안증세를 완화하고 퇴근 후 밤에 숙면을 취하도록 돕는 호흡법입니다.",
    cycle: [
      { phase: "inhale", duration: 4, text: "깊게 들이쉬세요" },
      { phase: "hold", duration: 7, text: "마음을 평온하게 가두며 멈춥니다" },
      { phase: "exhale", duration: 8, text: "모든 피로와 스트레스를 밖으로 후 내쉽니다" }
    ]
  }
];

const TEACHER_AFFIRMATIONS = [
  "나는 학생들에게 훌륭한 나침반이며, 이미 충분히 따뜻하고 선량한 교사입니다.",
  "오늘 교실에서의 사소한 실수나 아쉬움은 내 온전한 인격과 교육적 가치를 깎아내리지 못합니다.",
  "나는 내 교실의 안전지대이며, 내 마음과 건강을 먼저 지킬 온전한 힘과 권리가 있습니다.",
  "학부모와 아이들의 모든 정서적 투사는 그들의 한계일 뿐, 나의 본질과는 무관합니다.",
  "나는 신이 아니며, 모든 상황을 완벽하게 해결할 책임은 없습니다. 내가 할 수 있는 만큼만 해도 충분합니다.",
  "퇴근 후의 시간은 온전히 나의 것입니다. 나는 학교의 짐을 교문 앞에 내려놓고 쉴 자격이 있습니다.",
  "어려움 속에서도 오늘 하루를 묵묵히 버텨낸 나 자신을 온 가슴을 다해 칭찬합니다."
];

export default function MindfulnessBreathing() {
  const [selectedPattern, setSelectedPattern] = useState<BreathingPattern>(BREATHING_PATTERNS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Breath tracking states
  const [currentCycleIndex, setCurrentCycleIndex] = useState(0);
  const [timeLeftInPhase, setTimeLeftInPhase] = useState(BREATHING_PATTERNS[0].cycle[0].duration);
  const [totalSessionSeconds, setTotalSessionSeconds] = useState(0);
  
  // Rotating Affirmations
  const [affirmationIndex, setAffirmationIndex] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Restart current pattern when selected pattern changes
  useEffect(() => {
    resetBreathing();
  }, [selectedPattern]);

  // Handle cycle ticking
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setTotalSessionSeconds(prev => prev + 1);
        
        setTimeLeftInPhase(prev => {
          if (prev <= 1) {
            // Transition to next phase
            const nextIdx = (currentCycleIndex + 1) % selectedPattern.cycle.length;
            setCurrentCycleIndex(nextIdx);
            
            // Periodically cycle affirmations when a full breathing cycle repeats
            if (nextIdx === 0) {
              setAffirmationIndex(p => (p + 1) % TEACHER_AFFIRMATIONS.length);
            }

            return selectedPattern.cycle[nextIdx].duration;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentCycleIndex, selectedPattern]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const resetBreathing = () => {
    setIsPlaying(false);
    setCurrentCycleIndex(0);
    setTimeLeftInPhase(selectedPattern.cycle[0].duration);
    setTotalSessionSeconds(0);
  };

  const handlePatternChange = (pattern: BreathingPattern) => {
    setSelectedPattern(pattern);
  };

  const currentPhaseObj = selectedPattern.cycle[currentCycleIndex];
  
  // Circle visual sizing multiplier based on phase
  let scale = 1.0;
  let circleColor = "bg-stone-100 border-stone-200 text-stone-700";
  
  if (isPlaying) {
    if (currentPhaseObj.phase === "inhale") {
      // Growing from 1.0 to 1.8
      const percent = (currentPhaseObj.duration - timeLeftInPhase) / currentPhaseObj.duration;
      scale = 1.0 + percent * 0.7;
      circleColor = "bg-[#E5D3B3]/70 border-[#C4A484] text-natural-sagedark shadow-[0_0_40px_rgba(229,211,179,0.3)]";
    } else if (currentPhaseObj.phase === "hold") {
      scale = 1.7;
      circleColor = "bg-[#9CA986]/70 border-[#8A9875] text-white shadow-[0_0_40px_rgba(156,169,134,0.3)]";
    } else if (currentPhaseObj.phase === "exhale") {
      // Shrinking from 1.7 to 1.0
      const percent = (currentPhaseObj.duration - timeLeftInPhase) / currentPhaseObj.duration;
      scale = 1.7 - percent * 0.7;
      circleColor = "bg-natural-sidebar border-natural-border/50 text-natural-text shadow-[0_0_40px_rgba(235,233,224,0.3)]";
    } else if (currentPhaseObj.phase === "holdPost") {
      scale = 1.0;
      circleColor = "bg-natural-sidebar/50 border-natural-border/30 text-natural-muted";
    }
  } else {
    circleColor = "bg-[#EBE9E0] border-[#D9D7CE] text-natural-text shadow-sm";
  }

  // Format Total session time (MM:SS)
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div id="mindfulness-breathing-container" className="flex flex-col gap-6 max-w-5xl mx-auto items-center">
      
      {/* Intro Box */}
      <div className="w-full bg-natural-sagelight/80 border border-natural-sageborder/50 p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex gap-4 items-start">
          <span className="text-3xl p-3 bg-white border border-natural-border/30 rounded-2xl shadow-sm shrink-0">🍃</span>
          <div>
            <h2 className="text-lg font-bold text-natural-sagedark">5분 교실 쉼표 - 마음 호흡 훈련</h2>
            <p className="text-sm text-natural-text mt-1 leading-relaxed">
              격앙된 감정을 가라앉히거나, 공강 시간, 혹은 퇴근 후 조용히 마인드셋을 다잡고 싶을 때 사용해 보세요.
              아름다운 자연 호흡 비주얼 가이더를 눈으로 쫓으며 마음의 평화를 되찾을 수 있습니다.
            </p>
          </div>
        </div>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Control Panel (5 columns) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-natural-border/30 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-natural-text text-sm flex items-center gap-2 mb-4">
              <Wind className="w-4.5 h-4.5 text-natural-sage" />
              호흡법 유형 선택
            </h3>

            <div className="flex flex-col gap-3">
              {BREATHING_PATTERNS.map((pattern) => {
                const isSelected = selectedPattern.id === pattern.id;
                return (
                  <button
                    key={pattern.id}
                    id={`breathing-pattern-btn-${pattern.id}`}
                    onClick={() => handlePatternChange(pattern)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                      isSelected 
                        ? "border-natural-sage bg-natural-sagelight/80 shadow-sm" 
                        : "border-natural-border/30 bg-natural-sidebar/10 hover:bg-natural-sidebar/25 text-natural-text"
                    }`}
                  >
                    <span className="font-bold text-xs text-natural-sagedark flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${isSelected ? "bg-[#9CA986]" : "bg-natural-border"}`}></span>
                      {pattern.name}
                    </span>
                    <span className="text-[11px] text-natural-muted leading-relaxed">
                      {pattern.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Guidelines info */}
          <div className="mt-6 pt-5 border-t border-natural-border/20 bg-[#EBE9E0] border border-[#D9D7CE] p-4 rounded-2xl flex items-start gap-2.5">
            <span className="text-natural-sage">💡</span>
            <div className="text-[11px] text-natural-text leading-relaxed flex flex-col">
              <strong className="text-natural-sagedark mb-0.5">안전하게 호흡하는 법</strong>
              <span>호흡 중 어지러움이나 가슴 답답함이 느껴지시면 즉시 호흡 연습을 멈추고 편안한 평소 호흡 상태로 되돌아가 주세요. 힘껏 무리하게 들이쉬기보다 몸의 흐름에 부드럽게 맡기는 편이 좋습니다.</span>
            </div>
          </div>
        </div>

        {/* Right breathing visual stage (7 columns) */}
        <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-natural-border/30 shadow-sm flex flex-col items-center justify-center min-h-[480px]">
          
          {/* Active Affirmations Banner */}
          <div className="w-full text-center max-w-md h-14 flex items-center justify-center mb-6 px-4">
            <AnimatePresence mode="wait">
              <motion.p
                key={affirmationIndex}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.4 }}
                className="text-xs sm:text-sm text-natural-muted leading-relaxed font-medium italic select-text"
              >
                " {TEACHER_AFFIRMATIONS[affirmationIndex]} "
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Visual Breathing Circle Area */}
          <div className="relative flex items-center justify-center w-80 h-80">
            
            {/* Outer Echo Wave Ring */}
            <AnimatePresence>
              {isPlaying && currentPhaseObj.phase === "inhale" && (
                <motion.div
                  initial={{ scale: 1, opacity: 0.6 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ repeat: Infinity, duration: selectedPattern.id === "calm" ? 4 : 4, ease: "easeOut" }}
                  className="absolute w-36 h-36 border border-[#C4A484] rounded-full"
                />
              )}
            </AnimatePresence>

            {/* Core Interactive Breathing Circle */}
            <div 
              style={{ 
                transform: `scale(${scale})`, 
                transition: isPlaying ? "transform 1s linear" : "transform 0.5s ease" 
              }}
              className={`w-36 h-36 rounded-full border-4 flex flex-col items-center justify-center text-center transition-all duration-300 ${circleColor}`}
            >
              <Wind className={`w-7 h-7 mb-1.5 ${isPlaying ? "animate-pulse" : ""}`} />
              <div className="flex flex-col">
                <span className="text-xl font-mono font-bold leading-none">{timeLeftInPhase}</span>
                <span className="text-[10px] mt-1 font-medium tracking-wide">
                  {isPlaying ? currentPhaseObj.phase.toUpperCase() : "READY"}
                </span>
              </div>
            </div>

          </div>

          {/* Phase Guidance Text */}
          <div className="text-center h-8 mt-6">
            <p className="text-sm font-bold text-natural-sagedark animate-pulse">
              {isPlaying ? currentPhaseObj.text : "시작 버튼을 눌러 마음 호흡을 개시하세요."}
            </p>
          </div>

          {/* Practice Session Timer */}
          <div className="mt-2 text-natural-muted text-xs font-mono">
            경과 시간: {formatTime(totalSessionSeconds)}
          </div>

          {/* Control Triggers */}
          <div className="flex gap-3 mt-6">
            <button
              id="breathing-toggle-btn"
              onClick={togglePlay}
              className={`px-6 py-3 rounded-full text-sm font-bold shadow-md transition-all flex items-center gap-2 ${
                isPlaying 
                  ? "bg-[#5B634E] hover:bg-[#474D3D] text-white" 
                  : "bg-[#9CA986] hover:bg-[#8A9875] text-white hover:translate-y-[-1px]"
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-white" />
                  <span>잠시 정지</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>호흡 시작</span>
                </>
              )}
            </button>

            <button
              id="breathing-reset-btn"
              onClick={resetBreathing}
              className="p-3 bg-[#EBE9E0] hover:bg-[#D9D7CE] text-natural-text rounded-full transition-colors"
              title="시간 리셋"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
