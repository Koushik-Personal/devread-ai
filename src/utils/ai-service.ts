export type AIProvider = 'gemini' | 'openai';

export interface AISettings {
  provider: AIProvider;
  apiKey: string;
  model?: string;
}

export const DEFAULT_MODELS: Record<AIProvider, string> = {
  gemini: 'gemini-1.5-flash',
  openai: 'gpt-4o-mini',
};

export class AIService {
  static async summarize(text: string, settings: AISettings, explainLikeIm5: boolean = false): Promise<string> {
    const prompt = explainLikeIm5 
      ? `Explain the following text like I'm 5 years old. Provide key insights and main ideas:\n\n${text}`
      : `Summarize the following text for a software engineer. Provide concise key insights, main ideas, and actionable takeaways in bullet format:\n\n${text}`;

    if (settings.provider === 'gemini') {
      return this.callGemini(prompt, settings);
    } else {
      return this.callOpenAI(prompt, settings);
    }
  }

  private static async callGemini(prompt: string, settings: AISettings): Promise<string> {
    let model = settings.model || DEFAULT_MODELS.gemini;
    // Strip "models/" prefix if user accidentally included it
    if (model.startsWith('models/')) {
      model = model.replace('models/', '');
    }
    
    // Using v1beta as it often has better support for Flash models in AI Studio
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${settings.apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
      throw new Error('Invalid response from Gemini API');
    }
    return data.candidates[0].content.parts[0].text;
  }

  private static async callOpenAI(prompt: string, settings: AISettings): Promise<string> {
    const model = settings.model || DEFAULT_MODELS.openai;
    const url = 'https://api.openai.com/v1/chat/completions';

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    return data.choices[0].message.content;
  }
}
