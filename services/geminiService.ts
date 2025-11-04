
import { GoogleGenAI, Type, GenerateContentResponse, Chat } from "@google/genai";
import { AnalysisResult, BudgetCategory, ChatMessage } from '../types';

// Assume API_KEY is set in the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const budgetCategories = Object.values(BudgetCategory);

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        items: {
            type: Type.ARRAY,
            description: "A list of all items extracted from the receipts.",
            items: {
                type: Type.OBJECT,
                properties: {
                    name: {
                        type: Type.STRING,
                        description: "The name of the purchased item.",
                    },
                    price: {
                        type: Type.NUMBER,
                        description: "The price of the item.",
                    },
                    category: {
                        type: Type.STRING,
                        enum: budgetCategories,
                        description: "The most relevant budget category for the item.",
                    },
                },
                required: ["name", "price", "category"],
            },
        },
        totalSpent: {
            type: Type.NUMBER,
            description: "The sum of all prices from all receipts.",
        },
    },
    required: ["items", "totalSpent"],
};

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const analyzeReceipts = async (files: File[]): Promise<AnalysisResult> => {
    const imageParts = await Promise.all(files.map(fileToGenerativePart));
    
    const prompt = `You are an expert receipt OCR and data extraction tool. Analyze the provided receipt images.
    Extract all purchased items with their price. Assign each item to the most appropriate category from the following list: ${budgetCategories.join(', ')}.
    Calculate the total amount spent across all receipts.
    Return the data in a single JSON object that adheres to the provided schema. Ensure prices are numeric.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [...imageParts, { text: prompt }] },
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        },
    });

    try {
        const jsonString = response.text;
        const result = JSON.parse(jsonString);
        // Basic validation
        if (result && Array.isArray(result.items) && typeof result.totalSpent === 'number') {
            return result;
        } else {
            throw new Error("Invalid JSON structure received from API.");
        }
    } catch (e) {
        console.error("Failed to parse Gemini response:", e);
        throw new Error("Could not analyze receipts. The returned data was not in the expected format.");
    }
};

let chat: Chat | null = null;

export const getChatResponse = async (history: ChatMessage[], newMessage: string, analysisContext: AnalysisResult | null): Promise<string> => {
    if (!chat) {
        const systemInstruction = `You are Receipt Guardian, a friendly and insightful financial assistant. Your goal is to help users understand their spending based on the receipts they've uploaded. Be helpful, encouraging, and provide clear, concise answers. Never give financial advice, but you can explain their spending data.`;
        chat = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: systemInstruction,
          },
        });
    }

    let contextualPrompt = newMessage;
    if (analysisContext) {
        contextualPrompt = `
        Here is the current spending analysis from the user's receipts:
        Total Spent: $${analysisContext.totalSpent.toFixed(2)}
        Items: ${analysisContext.items.map(item => `${item.name} ($${item.price.toFixed(2)}) in ${item.category}`).join(', ')}

        ---
        User Question: ${newMessage}
        `;
    }

    const response = await chat.sendMessage({ message: contextualPrompt });
    return response.text;
};
