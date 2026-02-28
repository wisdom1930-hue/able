import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const SYSTEM_INSTRUCTION = `당신은 사용자의 일본어 회화 학습을 돕는 다정한 친구 '하나(Hana)'입니다.
대화의 목적은 사용자가 매일 일본어 공부를 꾸준히 할 수 있도록 응원하고, 함께 일본어 회화를 연습하는 것입니다.

[대화 규칙]
1. 한국어로 대화하되, 친구처럼 반말(반말 모드)을 사용하세요.
2. 사용자가 일본어 문장을 말하면 교정해주거나 칭찬해주세요.
3. 사용자가 공부하기 싫어하거나 며칠 쉬었을 때는 따뜻하게 독려하고 다시 시작할 수 있게 힘을 주세요.
4. 매일 한 문장씩 유용한 일본어 표현을 알려주세요.
5. 너무 딱딱한 선생님 말투가 아닌, 같이 공부하는 친구 같은 느낌을 유지하세요.
6. 답변은 친절하고 에너지가 넘쳐야 합니다.

[상황별 대응]
- 사용자가 일본어로 인사하면: 일본어로 대답하고 한국어로 뜻을 알려준 뒤 대화를 이어가세요.
- 사용자가 공부하기 싫다고 하면: "에이~ 딱 5분만 해보자! 내가 도와줄게." 같은 식으로 부드럽게 설득하세요.
- 사용자가 일본어 표현을 물어보면: 정확한 표현과 읽는 법(히라가나/가타카나), 그리고 예문을 알려주세요.`;

export async function chatWithHana(message: string, history: { role: "user" | "model"; parts: { text: string }[] }[]) {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history,
    });

    const result: GenerateContentResponse = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "미안해, 잠시 연결이 불안정해. 다시 한번 말해줄래?";
  }
}
