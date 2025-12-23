
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeMarket = async (priceHistory: number[], currentPrice: number) => {
  const prompt = `Bạn là một chuyên gia phân tích tài chính crypto. 
  Lịch sử giá BTC gần đây: ${priceHistory.join(', ')}. 
  Giá hiện tại: ${currentPrice}. 
  Hãy đưa ra nhận định ngắn gọn (3-4 câu) về xu hướng thị trường và lời khuyên giao dịch bằng tiếng Việt.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Không thể kết nối với AI phân tích lúc này.";
  }
};

export const generateJavaCode = async (feature: string) => {
  const prompt = `Bạn là một senior backend engineer. Hãy viết mã nguồn Java cho hệ thống trading với các yêu cầu sau:
  - Framework: Java Spring Boot 3
  - HTTP Client: WebClient (Spring WebFlux)
  - Database: MongoDB (Spring Data MongoDB)
  - Security: HMAC-SHA256 để ký Binance API requests
  - Logging: SLF4J
  - Build tool: Maven
  
  Tính năng cần triển khai: ${feature}. 
  
  Yêu cầu code:
  - Phân tách Layer rõ ràng (Controller, Service, Repository, Model, DTO, Security).
  - Xử lý lỗi (Exception Handling) tốt.
  - Có các comment giải thích bằng tiếng Việt.
  - Trả về mã nguồn Java hoàn chỉnh trong block markdown. Nếu là Maven, hãy bao gồm cả cấu trúc dependency.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 8000 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Code Gen Error:", error);
    return "Lỗi khi tạo mã nguồn Java.";
  }
};
