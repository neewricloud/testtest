import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client lazily or safely
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY", // fallback to prevent crash, check later during API usage
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. AI Counseling Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, systemInstruction } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY가 설정되지 않았습니다. AI Studio Secrets 패널에서 설정해주세요."
      });
    }

    const ai = getGeminiClient();

    // Map history to Google GenAI contents format
    // role: 'user' or 'model'
    const contents = [];
    if (history && Array.isArray(history)) {
      for (const msg of history) {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      }
    }

    // Append current user message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction || "지친 초중고등학교 교사를 위로하고 현실적이고 현명한 조언을 건네는 따뜻한 상담 교사입니다.",
        temperature: 0.75,
      }
    });

    const responseText = response.text || "죄송합니다. 답변을 생성하지 못했습니다. 다시 시도해주세요.";
    res.json({ text: responseText });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "서버 통신 중 오류가 발생했습니다." });
  }
});

// 2. Complaint Response Draft Generation Endpoint
app.post("/api/complaint-draft", async (req, res) => {
  try {
    const { scenario, tone, category } = req.body;

    if (!scenario) {
      return res.status(400).json({ error: "Scenario description is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY가 설정되지 않았습니다."
      });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
    당신은 교권보호 위원회, 학교지원단 등에서 근무하는 학교 행정 및 갈등 조정 전문가입니다.
    선생님들이 겪는 학부모의 민원(또는 학생 문제)에 대해, 선생님이 학부모에게 발송할 수 있는 정중하고, 전문적이며, 단호하면서도 법률적으로 안전한 답변 초안을 작성합니다.
    초안은 다음 조건들을 충족해야 합니다:
    1. 감정적인 대립을 피하고 차분하고 정중한 어조 유지.
    2. 교사의 정당한 교육권과 사생활 보호 경계를 명확히 설정.
    3. 필요 시 학교 공식 상담 절차(학교 방문 예약 등) 안내.
    4. 발송 수단(문자 메시지용, 알림장용, 공식 서면용 등)에 유연하게 맞출 수 있는 구성.
    5. 가이드라인이나 팁을 추가로 제공하여 선생님이 마음의 안정을 찾도록 지원.
    `;

    const prompt = `
    민원 분야: ${category || "일반 학부모 민원"}
    상황 설명: ${scenario}
    선택한 답변 톤앤매너: ${tone || "공손하고 단호하게 (기본)"}

    위 내용을 바탕으로 선생님이 바로 사용할 수 있는 [답변 메시지 초안] 2가지 버전(간결한 문자용, 상세한 알림장/이메일용)과 교사를 위한 [상황 대처 팁 3가지]를 친절하게 작성해주세요.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text || "" });
  } catch (error: any) {
    console.error("Error in /api/complaint-draft:", error);
    res.status(500).json({ error: error.message || "답변서 초안 생성 중 오류가 발생했습니다." });
  }
});

// 3. Weekly Emotion Analysis and Healing Guide
app.post("/api/emotion-analysis", async (req, res) => {
  try {
    const { logs } = req.body;

    if (!logs || !Array.isArray(logs) || logs.length === 0) {
      return res.status(400).json({ error: "Logs are required for analysis" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY가 설정되지 않았습니다."
      });
    }

    const ai = getGeminiClient();

    const systemInstruction = "당신은 교사 전문 심리치료사이자 마음챙김 코치입니다. 교사가 기록한 일주일 간의 감정 및 스트레스 지수, 메모들을 분석하여 따뜻하고 구체적인 치유 처방전과 다정한 피드백을 제공합니다.";
    
    const prompt = `
    다음은 지친 교사가 기록한 최근 감정 및 스트레스 일기 데이터입니다:
    ${JSON.stringify(logs, null, 2)}

    이 데이터를 정밀 분석하여 다음 내용을 포함한 [교사 마음 치유 처방전]을 작성해 주세요:
    1. 최근 감정 상태 요약과 마음 공감 (선생님의 고충 알아주기)
    2. 스트레스 원인 분석 (주요 카테고리 언급)
    3. 이번 주를 건강하게 매듭짓기 위한 3가지 실천 행동 처방 (교실 밖에서의 쉼, 마인드셋 제안)
    4. 선생님께 바치는 오늘의 따뜻한 긍정 확언 문장 2개

    부드럽고 신뢰감을 주는 존댓말로 다정하게 작성해주세요.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text || "" });
  } catch (error: any) {
    console.error("Error in /api/emotion-analysis:", error);
    res.status(500).json({ error: error.message || "감정 분석 처방전 생성 중 오류가 발생했습니다." });
  }
});

// Setup Vite or production serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static build routing loaded.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
