import React, { useState } from "react";
import { 
  ShieldCheck, AlertTriangle, FileText, Send, Copy, Check, Sparkles, 
  HelpCircle, RefreshCw, Landmark, BookOpen, Clock, HeartHandshake
} from "lucide-react";
import { ComplaintTemplate } from "../types";
import { motion, AnimatePresence } from "motion/react";

const BUILTIN_SCENARIOS: ComplaintTemplate[] = [
  {
    id: "scen-1",
    title: "왜 우리 애만 미워하고 낙인찍나요? (편애/차별 주장)",
    scenario: "단체 수업이나 규칙 위반 상황에서 정당하게 지도하였으나, 학부모가 전화나 메시지로 '왜 우리 아이만 편애하고 상처를 주냐'며 교사의 자질과 중립성을 강력하게 항의하는 상황.",
    guide: "개별 학생을 비난한 것이 아닌, 공동체 생활을 위해 꼭 필요한 '특정 행동'에 대한 객관적 지도였음을 차분하게 서술해야 합니다. 감정적으로 대립하지 말고, 교실 내 사실을 관찰 일지 형태로 기재하며 공식적인 상담 예약을 잡는 것을 권장합니다.",
    draftStructure: "1. 아이의 학교 생활 기본 모습 공감 및 격려\n2. 갈등 발생 당시의 객관적 상황/행동 설명\n3. 학교 규칙 및 안전을 위해 필요한 지도였음을 명확화\n4. 상호 협조적인 발전 방안 제시 및 공식 방문 상담 예약 안내"
  },
  {
    id: "scen-2",
    title: "시도 때도 없는 주말/늦은 밤 사적 번호 전화/문자",
    scenario: "공식 근무 시간(퇴근 후, 주말 밤) 이후에 자녀의 분실물, 사소한 다툼, 개인적 서운함 등의 일로 교사 개인 휴대폰으로 연락을 계속하여 교사의 사생활과 쉴 권리를 해치는 상황.",
    guide: "학교가 보장하는 공식 소통 창구(교실 유선 전화, 공무원 소통앱, 알림장 앱)가 존재함을 명확히 안내해야 합니다. 초반에 사적 경계를 확실하게 그어두는 것이 지속적인 장기 민원을 예방하는 핵심입니다.",
    draftStructure: "1. 늦은 시간 메시지 확인에 대한 정중한 양해\n2. 원활하고 세심한 지도를 위해 공식 창구(교실 전화 등) 사용이 의무화되어 있음을 고지\n3. 다음 영업일 업무 시간에 구체적인 내용을 상세히 확인 후 연락드리겠다고 정중히 유도"
  },
  {
    id: "scen-3",
    title: "우리 아이 기 죽이지 마세요 (정당 훈육에 대한 반발)",
    scenario: "다른 아이를 괴롭히거나 위험한 장난을 쳐서 안전을 위해 엄하게 주의를 주었으나, 학부모가 '우리 애 기가 죽었다, 자존감이 상했다'며 교사에게 사과를 요구하거나 부적절한 지도라고 항의할 때.",
    guide: "교사는 모든 학생의 '안전할 권리'와 '학습할 권리'를 지킬 법적 의무가 있습니다. 아이의 안전 보호가 교사의 최우선 가치임을 밝히고, 일관성 있는 공동체 지도가 가정 내 가정교육과 어떻게 연결되어야 시너지가 나는지 설명합니다.",
    draftStructure: "1. 자녀의 마음이 다소 상했을 부분에 대한 정서적 위로\n2. 주의를 줄 수밖에 없었던 타 학생의 안전 우려 및 신체 위험 상황 서술\n3. 바른 안전 인식을 형성하도록 학교와 가정이 일치된 지도가 필요함을 강조"
  },
  {
    id: "scen-4",
    title: "학생 간 다툼에서 우리 아이만 피해자라고 주장",
    scenario: "학생들이 교실 내에서 서로 다투거나 언어적 오해가 발생하여 쌍방 사과 및 훈육으로 원만히 중재하였으나, 한쪽 학부모가 납득하지 않고 교사에게 일방적인 가해자 낙인 및 강경 처벌을 촉구할 때.",
    guide: "또래 갈등 중재자로서 교사의 역할을 분명히 하되, 사실관계에 기초하여 중립을 유지해야 합니다. 교사가 직접 시시비비를 판단하는 재판관이 아니며, 필요한 경우 위클래스(상담실)나 학교 공식 조정 위원회 절차로 회부함을 알려 감정의 불꽃이 교사에게 직접 튀지 않게 합니다.",
    draftStructure: "1. 또래 다툼으로 속상해하셨을 부모님의 감정 공감\n2. 양쪽 학생의 진술을 치우침 없이 종합적으로 확인한 내용 공유\n3. 학교 내 회복적 대화 및 공식 중재 시스템(또는 예방 절차) 설명"
  }
];

const TONES = [
  { id: "polite-firm", label: "공손하고 단호하게 (추천)", desc: "정중함을 지키되, 교사의 교육적 선과 사생활 경계를 명확히 그을 때 사용합니다." },
  { id: "empathetic-cooperative", label: "공감하며 상호협업 유도형", desc: "학부모의 마음을 달래주고 아군으로 만들어 교육적 지도를 함께해 나가고 싶을 때 적합합니다." },
  { id: "administrative-official", label: "공식 상담/행정 안내장형", desc: "잦은 문자 대립을 종식하고 공식적인 면담 절차나 문서 양식으로 해결하고자 할 때 유용합니다." }
];

export default function ComplaintGuide() {
  const [selectedTemplate, setSelectedTemplate] = useState<ComplaintTemplate | null>(null);
  
  // Custom draft builder state
  const [scenarioInput, setScenarioInput] = useState("");
  const [selectedTone, setSelectedTone] = useState("polite-firm");
  const [selectedCategory, setSelectedCategory] = useState("일반 학부모 민원");
  
  // AI Response state
  const [draftResult, setDraftResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState("");

  const handleGenerateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenarioInput.trim() || isLoading) return;

    setIsLoading(true);
    setDraftResult("");
    setError("");

    try {
      const response = await fetch("/api/complaint-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario: scenarioInput,
          tone: TONES.find(t => t.id === selectedTone)?.label || "공손하고 단호하게",
          category: selectedCategory
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "답변서 초안을 만들지 못했습니다.");
      }

      setDraftResult(data.text);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "서버 통신 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyTemplate = (temp: ComplaintTemplate) => {
    setSelectedTemplate(temp);
    setScenarioInput(`[상황] ${temp.title}\n[실제 정황] ${temp.scenario}`);
    setSelectedCategory("학부모 이의제기 및 항의");
  };

  const handleCopy = () => {
    if (!draftResult) return;
    navigator.clipboard.writeText(draftResult);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div id="complaint-guide-container" className="flex flex-col gap-6 max-w-6xl mx-auto">
      
      {/* Informative Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-natural-sagelight/80 border border-natural-sageborder/50 p-6 rounded-3xl">
        <div className="flex gap-4 items-start">
          <span className="text-3xl p-3 bg-white border border-natural-border/30 rounded-2xl shadow-sm shrink-0">🛡️</span>
          <div>
            <h2 className="text-lg font-bold text-natural-sagedark">현명한 민원 대처 가이드 & AI 답변 생성기</h2>
            <p className="text-sm text-natural-text mt-1 leading-relaxed">
              학부모의 과도한 민원이나 난처한 요구 앞에서 심장이 뛰고 머릿속이 하얘질 때가 많습니다. 
              교사로서 정중한 태도를 유지하면서도, 자신을 안전하게 지켜내고 확실한 의사를 전달할 수 있는 전문 답변 메시지를 인공지능이 대신 작성해 드립니다.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Panel: Common Templates (5 columns) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          <div className="bg-white p-5 rounded-3xl border border-natural-border/30 shadow-sm flex flex-col gap-3">
            <h3 className="font-bold text-natural-text text-sm flex items-center gap-2 mb-1">
              <BookOpen className="w-4.5 h-4.5 text-natural-sage" />
              민원 유형별 공식 대처 시나리오
            </h3>
            
            <p className="text-xs text-natural-muted leading-relaxed">
              교실 현장에서 빈번하게 발생하는 주요 위기 상황과, 교권보호 관점에서의 팁입니다. 탭하여 대처법을 학습하고 답변 템플릿을 입력기에 대입해보세요.
            </p>

            <div className="flex flex-col gap-2 mt-2">
              {BUILTIN_SCENARIOS.map((temp) => {
                const isSelected = selectedTemplate?.id === temp.id;
                return (
                  <button
                    key={temp.id}
                    id={`complaint-temp-btn-${temp.id}`}
                    onClick={() => handleApplyTemplate(temp)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                      isSelected 
                        ? "border-natural-sage bg-natural-sagelight/80 shadow-sm" 
                        : "border-natural-border/30 bg-natural-sidebar/10 hover:bg-natural-sidebar/25 text-natural-text"
                    }`}
                  >
                    <span className="font-bold text-xs text-natural-sagedark flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-natural-sage shrink-0" />
                      {temp.title}
                    </span>
                    <p className="text-[11px] text-natural-muted line-clamp-2 leading-relaxed">
                      {temp.scenario}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vetted Legal Principles Card */}
          <div className="bg-[#EBE9E0] border border-[#D9D7CE] p-5 rounded-3xl flex flex-col gap-3">
            <h4 className="text-xs font-bold text-[#5B634E] flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[#9CA986]" />
              선생님, 이것만은 꼭 기억하세요! (법률 기본 수칙)
            </h4>
            <ul className="text-[11px] text-natural-text space-y-2 leading-relaxed list-disc list-inside">
              <li><strong className="text-[#5B634E]">사적 연락 자제:</strong> 가능하면 개인 번호 대신 학교 전화번호와 학교 지원 전용 메신저를 사용하세요.</li>
              <li><strong className="text-[#5B634E]">녹취 습관화:</strong> 폭언이나 상습적인 폭력 발언이 있는 전화 통화는 사전에 고지하고 녹취하거나, 즉시 중단하고 녹화 가능한 서면 소통으로 전환을 요구할 수 있습니다.</li>
              <li><strong className="text-[#5B634E]">시간적 거리두기:</strong> 격양된 상태로 항의가 들어왔을 때 즉시 완벽히 반박하려고 하기보다는, "상황을 정확히 확인한 뒤 내일 오전 중 공식 안내드리겠습니다"라며 숨 고를 시간을 벌어야 합니다.</li>
            </ul>
          </div>

        </div>

        {/* Right Panel: AI Generation Workspace (7 columns) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          <div className="bg-white p-6 rounded-3xl border border-natural-border/30 shadow-sm">
            <h3 className="font-bold text-natural-text text-base mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-natural-sage fill-natural-sage/10 animate-pulse" />
              AI 맞춤형 품격 있는 답변서 생성기
            </h3>

            <form onSubmit={handleGenerateDraft} className="flex flex-col gap-4">
              
              {/* Category selector */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-natural-muted">민원 성격 분류</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full bg-natural-sidebar/20 border border-natural-border/50 rounded-xl px-3 py-2 text-xs text-natural-text focus:outline-none focus:ring-2 focus:ring-natural-sage/20 focus:bg-white"
                  >
                    <option value="일반 학부모 훈육 이의제기">학부모 훈육 이의제기</option>
                    <option value="늦은 시간 사적인 연락 제재">늦은 시간 사적인 연락</option>
                    <option value="학생 간 갈등 개입 및 편애 주장">학생 또래 갈등 중재</option>
                    <option value="성적/평가 관련 불만 및 항의">성적 및 수행평가 결과</option>
                    <option value="기타 폭언/악성 불만 민원">기타 무리한 요구 및 폭언</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-natural-muted">답변서의 어조 (Tone)</label>
                  <select
                    value={selectedTone}
                    onChange={(e) => setSelectedTone(e.target.value)}
                    className="w-full bg-natural-sidebar/20 border border-natural-border/50 rounded-xl px-3 py-2 text-xs text-natural-text focus:outline-none focus:ring-2 focus:ring-natural-sage/20 focus:bg-white"
                  >
                    {TONES.map(t => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-natural-muted italic">
                선택된 톤앤매너: {TONES.find(t => t.id === selectedTone)?.desc}
              </p>

              {/* Scenario Textbox */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-natural-muted">받으신 민원 메시지 또는 해결해야 할 난처한 정황</label>
                <textarea
                  value={scenarioInput}
                  onChange={(e) => setScenarioInput(e.target.value)}
                  placeholder="예: 학부모가 어제 저희 아이가 숙제 안 했다고 혼난 것에 대해 밤에 연락이 와서 '왜 다른 애들도 안 한 거 아는데 우리 애 기를 죽이냐'고 장문의 카카오톡을 보냈어요. 정중하지만 단호하게 대답하고 다음부터는 낮에 학교 유선으로 연락해 달라는 룰을 각인시키고 싶어요."
                  rows={6}
                  className="w-full bg-natural-sidebar/20 border border-natural-border/50 rounded-xl px-4 py-3 text-sm text-natural-text placeholder-natural-muted focus:outline-none focus:ring-2 focus:ring-natural-sage/20 focus:bg-white transition-all resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                id="generate-draft-btn"
                disabled={!scenarioInput.trim() || isLoading}
                className={`w-full py-3.5 text-white rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 ${
                  scenarioInput.trim() && !isLoading
                    ? "bg-[#9CA986] hover:bg-[#8A9875] hover:translate-y-[-1px] active:translate-y-[0px]"
                    : "bg-natural-border/60 cursor-not-allowed"
                }`}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>최고의 문장을 조합하고 있습니다...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>안전한 AI 답변 초안 생성하기</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Result Space */}
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-4 bg-red-50 border border-red-100 rounded-xl text-xs text-red-800"
              >
                ⚠️ {error}
              </motion.div>
            )}

            {draftResult && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-natural-border/40 rounded-3xl shadow-md p-6 flex flex-col gap-4"
              >
                <div className="flex justify-between items-center border-b border-natural-border/20 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-natural-sagelight rounded-lg text-natural-sagedark">
                      <FileText className="w-4 h-4" />
                    </span>
                    <span className="font-bold text-natural-text text-sm">완성된 AI 가이드 및 안심 초안</span>
                  </div>

                  <button
                    id="copy-draft-btn"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs text-natural-text hover:text-natural-sagedark bg-natural-sidebar/40 hover:bg-natural-sidebar/80 transition-colors py-1.5 px-3 rounded-lg"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-natural-sage" />
                        <span className="text-natural-sagedark font-bold">복사 완료</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>복사하기</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="whitespace-pre-wrap text-natural-text text-xs sm:text-sm leading-relaxed max-h-[450px] overflow-y-auto select-text bg-natural-sidebar/10 border border-natural-border/30 p-5 rounded-xl font-sans">
                  {draftResult}
                </div>

                <div className="p-3.5 bg-natural-sagelight border border-natural-sageborder/50 rounded-xl flex items-start gap-2.5">
                  <span className="text-natural-sage text-base mt-0.5">💡</span>
                  <p className="text-[11px] text-natural-sagedark leading-relaxed">
                    <strong>사용 권장 가이드:</strong> 위 편지글을 그대로 사용하시기 전에, 괄호로 되어 있는 세부 사항(날짜, 상황 등)이 선생님의 실제 학급 상황과 부합하는지 꼼꼼히 검토해주세요!
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
