import React, { useState } from "react";
import { 
  Heart, Calendar, ShieldCheck, Wind, Sparkles, MessageSquareHeart, 
  HelpCircle, Coffee, Compass, GraduationCap 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import CounselingChat from "./components/CounselingChat";
import EmotionDiary from "./components/EmotionDiary";
import ComplaintGuide from "./components/ComplaintGuide";
import MindfulnessBreathing from "./components/MindfulnessBreathing";

type ActiveTab = "counseling" | "diary" | "complaint" | "breathing";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("counseling");

  const tabs = [
    { 
      id: "counseling", 
      label: "AI 마음 상담", 
      icon: MessageSquareHeart,
      desc: "선배교사·노무사·상담사 삼인삼색 치유 상담",
      color: "border-natural-sage text-natural-sagedark bg-natural-sagelight"
    },
    { 
      id: "diary", 
      label: "감정 온도 일기", 
      icon: Calendar,
      desc: "매일의 기분 및 스트레스 로그와 AI 맞춤 처방전",
      color: "border-natural-sage text-natural-sagedark bg-natural-sagelight"
    },
    { 
      id: "complaint", 
      label: "민원 대처 가이드", 
      icon: ShieldCheck,
      desc: "악성 학부모 민원 법적 시나리오 및 AI 안심 답장 생성",
      color: "border-natural-sage text-natural-sagedark bg-natural-sagelight"
    },
    { 
      id: "breathing", 
      label: "5분 호흡 치유", 
      icon: Wind,
      desc: "교실 극도 긴장 시 차분히 숨을 고르는 시각화 호흡기",
      color: "border-natural-sage text-natural-sagedark bg-natural-sagelight"
    }
  ];

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text flex flex-col font-sans select-none antialiased">
      
      {/* Top Main Navigation Header */}
      <header className="w-full bg-natural-sidebar/85 backdrop-blur-md border-b border-natural-border/50 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-natural-sage text-white rounded-2xl flex items-center justify-center shadow-md">
              <GraduationCap className="w-6 h-6" />
            </span>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-natural-sagedark tracking-tight text-base sm:text-lg">
                  교사 마음 상담소
                </h1>
                <span className="bg-natural-sage/20 text-natural-sagedark text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                  Healing Space
                </span>
              </div>
              <span className="text-[10px] sm:text-xs text-natural-muted font-medium">
                선생님의 지친 일상을 다독이는 마음의 안전지대
              </span>
            </div>
          </div>

          {/* Slogan */}
          <div className="hidden md:flex items-center gap-2 text-natural-muted text-xs font-medium">
            <Coffee className="w-4 h-4 text-natural-sage" />
            <span>오늘도 교실을 지키느라 고생 많으셨습니다.</span>
          </div>

        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        
        {/* Navigation Tabs bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-natural-sidebar/40 p-1.5 rounded-2xl border border-natural-border/40">
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            const Icon = tab.icon;
            
            return (
              <button
                key={tab.id}
                id={`app-tab-btn-${tab.id}`}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`flex flex-col items-center md:items-start p-3 sm:p-4 rounded-xl text-left transition-all relative ${
                  isSelected 
                    ? "bg-natural-sage text-white shadow-md ring-1 ring-natural-sage/5 scale-[1.01]" 
                    : "hover:bg-natural-sidebar/30 text-natural-text/80"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`p-1.5 rounded-lg ${
                    isSelected ? "bg-white/20 text-white" : "bg-natural-border/50 text-natural-muted"
                  }`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-bold text-xs sm:text-sm">{tab.label}</span>
                </div>
                <span className={`hidden md:inline-block text-[10px] mt-2 font-medium leading-normal ${
                  isSelected ? "text-white/80" : "text-natural-muted"
                }`}>
                  {tab.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Workspace Route Rendering */}
        <div className="flex-1 min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              {activeTab === "counseling" && <CounselingChat />}
              {activeTab === "diary" && <EmotionDiary />}
              {activeTab === "complaint" && <ComplaintGuide />}
              {activeTab === "breathing" && <MindfulnessBreathing />}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* Elegant minimalist Footer */}
      <footer className="bg-natural-sidebar border-t border-natural-border/50 py-6 mt-12 text-center text-xs text-natural-muted flex flex-col gap-1.5">
        <div className="flex justify-center items-center gap-2">
          <Heart className="w-3.5 h-3.5 text-natural-sage fill-natural-sage/20" />
          <span className="font-semibold text-natural-sagedark">교사 마음 상담소 - 마음 치유 프로젝트</span>
        </div>
        <p className="max-w-md mx-auto leading-relaxed px-4 text-natural-muted/90 text-[10px] sm:text-xs">
          본 애플리케이션은 학생 보호와 교육 수호를 위해 묵묵히 정성을 쏟는 모든 선생님들의 존엄과 마음의 안녕을 위해 최선을 다해 공감하고 대변합니다.
        </p>
      </footer>

    </div>
  );
}
