import { AIService } from '../utils/ai-service';
import type { AISettings } from '../utils/ai-service';

chrome.runtime.onMessage.addListener((request: { action: string; text: string; explainLikeIm5: boolean }, _sender: chrome.runtime.MessageSender, sendResponse: (response: { summary?: string; error?: string }) => void) => {
  if (request.action === 'summarize') {
    handleSummarize(request.text, request.explainLikeIm5, sendResponse);
    return true; // Keep message channel open for async response
  }
});

async function handleSummarize(text: string, explainLikeIm5: boolean, sendResponse: (response: { summary?: string; error?: string }) => void) {
  try {
    const settings = await chrome.storage.local.get(['provider', 'apiKey', 'model']) as AISettings;
    
    if (!settings.apiKey) {
      sendResponse({ error: 'API key not found. Please set it in the extension popup.' });
      return;
    }

    const summary = await AIService.summarize(text, settings, explainLikeIm5);
    sendResponse({ summary });
  } catch (error: any) {
    sendResponse({ error: error.message || 'An unknown error occurred.' });
  }
}
