import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 500 });
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const { name, description, type } = await req.json();

    const prompt = `You are a research assistant for GraceCode Network, a platform for Christian developers building apps for wellbeing and environment.
    A project named "${name}" with description: "${description}" is looking for relevant ${type === 'paper' ? 'research papers or articles' : 'datasets'}.
    
    Recommend 3-4 highly relevant ${type === 'paper' ? 'papers/articles' : 'datasets'} that would help in developing this project.
    For each, provide:
    1. Title
    2. A brief 1-sentence summary/description
    3. A realistic source URL (e.g., from arXiv, Google Scholar, Kaggle, HuggingFace, or official government portals).
    
    Return the response ONLY as a JSON array of objects with the following keys: "title", "summary", "url".
    Example: [{"title": "...", "summary": "...", "url": "..."}]`;

    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    const text = result.text;
    
    if (!text) {
      throw new Error("No response text from Gemini");
    }
    
    // Clean JSON from potential markdown code blocks
    const jsonStr = text.replace(/```json\n?/, '').replace(/```/, '').trim();
    const recommendations = JSON.parse(jsonStr);

    return NextResponse.json({ recommendations });
  } catch (error: any) {
    console.error("AI Recommendation Error:", error);
    return NextResponse.json({ error: "Failed to get AI recommendations" }, { status: 500 });
  }
}
