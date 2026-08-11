import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export const validateItemImage = async (name: string, category: string, base64Image: string) => {
  try {
    // Remove data:image/xxx;base64, prefix if present
    const base64Data = base64Image.split(",")[1] || base64Image;
    const mimeType = base64Image.split(";")[0].split(":")[1] || "image/jpeg";

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          },
          {
            text: `Verify if this image matches the reported item.
            Reported Item Name: ${name}
            Reported Category: ${category}
            
            Check if the object in the image is indeed what is being reported. 
            For example, if the name is 'Blue Water Bottle', is there a blue water bottle in the image?
            
            Return a JSON object with:
            - isMatch: boolean
            - feedback: string (explain what you see and why it matches or doesn't)
            - detectedObject: string (what you primarily see in the image)`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isMatch: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING },
            detectedObject: { type: Type.STRING }
          },
          required: ["isMatch", "feedback", "detectedObject"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Image Validation Error:", error);
    return { isMatch: true, feedback: "Image validation skipped due to error.", detectedObject: "Unknown" };
  }
};

export const validateItemDescription = async (name: string, description: string, category: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Validate the following lost/found item report for logical consistency and clarity.
      Item Name: ${name}
      Category: ${category}
      Description: ${description}
      
      Does the description match the item name and category? Is it descriptive enough? 
      Return a JSON object with:
      - isValid: boolean
      - feedback: string (if invalid, explain why; if valid, a brief confirmation)
      - suggestedCategory: string (if the current one is wrong)`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValid: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING },
            suggestedCategory: { type: Type.STRING }
          },
          required: ["isValid", "feedback"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Validation Error:", error);
    return { isValid: true, feedback: "AI validation skipped due to error." };
  }
};

export const chatWithAssistant = async (message: string, context: any, language: string = "English") => {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `You are FoundIT Assistant, an official lost and found helper for VIT campus. 
        You assist students, staff, and security personnel. 
        Current context of items: ${JSON.stringify(context)}
        Respond in ${language}. Be professional, concise, and helpful. 
        If someone asks about a specific item, check the context. 
        If they want to report something, guide them to the report page.`
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("AI Chat Error:", error);
    return "I'm sorry, I'm having trouble connecting to my brain right now. Please try again later.";
  }
};
