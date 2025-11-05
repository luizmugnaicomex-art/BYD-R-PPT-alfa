import { GoogleGenAI } from "@google/genai";
import type { Language } from '../types';

export const summarizeText = async (text: string, language: Language): Promise<string> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const langMap = {
            'pt-BR': 'Portuguese',
            'en-US': 'English',
            'zh-CN': 'Chinese'
        };

        const prompt = `Summarize the following text concisely in ${langMap[language]}. The text is a business report about logistics. Focus on the key problems and proposed solutions. Output the summary in well-formatted markdown:\n\n---\n\n${text}`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get summary from Gemini API.");
    }
};