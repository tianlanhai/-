import { GoogleGenAI } from "@google/genai";
import { FileData, VeoConfig } from "../types";

// Helper to get fresh AI instance
const getAIInstance = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const editImageWithGemini = async (
  image: FileData,
  prompt: string
): Promise<string> => {
  const ai = getAIInstance();
  
  // Clean base64 string
  const base64Data = image.base64.split(',')[1];

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: image.mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });

  // Iterate parts to find the image
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }

  throw new Error("未生成图片。模型可能返回了文本而非图像。");
};

export const generateVideoWithVeo = async (
  image: FileData,
  prompt: string,
  config: VeoConfig
): Promise<string> => {
  // Check for API Key selection for Veo (Paid feature)
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }
  }

  const attemptGeneration = async () => {
    // Create new instance after potential key selection
    const ai = getAIInstance();
    
    const base64Data = image.base64.split(',')[1];
    
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt || "以电影风格动画化这张图片",
      image: {
        imageBytes: base64Data,
        mimeType: image.mimeType,
      },
      config: {
        numberOfVideos: 1,
        resolution: config.resolution,
        aspectRatio: config.aspectRatio,
      }
    });

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) {
      throw new Error("获取视频链接失败");
    }

    // Fetch the actual video bytes using the key
    const videoResponse = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    if (!videoResponse.ok) {
        throw new Error(`视频下载失败: ${videoResponse.statusText}`);
    }
    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);
  };

  try {
    return await attemptGeneration();
  } catch (error: any) {
    // Handle specific error for Veo when key/project is invalid or missing access
    if (error.message && error.message.includes("Requested entity was not found")) {
      console.warn("Caught 404 error (Requested entity was not found). Re-prompting for API key...");
      if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
        // Retry generation once with the new key
        return await attemptGeneration();
      }
    }
    throw error;
  }
};