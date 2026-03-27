import { useState, useEffect } from 'react';
import './Popup.css';
import { DEFAULT_MODELS } from '../utils/ai-service';
import type { AIProvider, AISettings } from '../utils/ai-service';

const GEMINI_MODELS = [
  { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash (Fastest)' },
  { value: 'gemini-1.5-flash-latest', label: 'Gemini 1.5 Flash Latest' },
  { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro (Smarts)' },
  { value: 'gemini-2.0-flash-exp', label: 'Gemini 2.0 Flash (Experimental)' },
];

const OPENAI_MODELS = [
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini (Recommended)' },
  { value: 'gpt-4o', label: 'GPT-4o (Most Powerful)' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
];

function Popup() {
  const [settings, setSettings] = useState<AISettings>({
    provider: 'gemini',
    apiKey: '',
    model: DEFAULT_MODELS.gemini
  });
  const [status, setStatus] = useState('');

  useEffect(() => {
    chrome.storage.local.get(['provider', 'apiKey', 'model'], (result) => {
      if (result.provider) {
        setSettings({
          provider: result.provider as AIProvider,
          apiKey: (result.apiKey as string) || '',
          model: (result.model as string) || DEFAULT_MODELS[result.provider as AIProvider]
        });
      }
    });
  }, []);

  const handleSave = () => {
    chrome.storage.local.set(settings, () => {
      setStatus('Settings saved!');
      setTimeout(() => setStatus(''), 2000);
    });
  };

  return (
    <div className="popup-container">
      <header>
        <h1>DevRead AI</h1>
        <p>Configure your AI settings</p>
      </header>

      <div className="form-group">
        <label>AI Provider</label>
        <select 
          value={settings.provider} 
          onChange={(e) => {
            const newProvider = e.target.value as AIProvider;
            setSettings({
              ...settings, 
              provider: newProvider,
              model: DEFAULT_MODELS[newProvider]
            });
          }}
        >
          <option value="gemini">Google Gemini</option>
          <option value="openai">OpenAI</option>
        </select>
      </div>

      <div className="form-group">
        <label>API Key</label>
        <input 
          type="password" 
          placeholder="Enter your API key"
          value={settings.apiKey}
          onChange={(e) => setSettings({...settings, apiKey: e.target.value})}
        />
      </div>

      <div className="form-group">
        <label>Model</label>
        <select
          value={settings.model}
          onChange={(e) => setSettings({...settings, model: e.target.value})}
        >
          {(settings.provider === 'gemini' ? GEMINI_MODELS : OPENAI_MODELS).map(m => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
          <option value="custom">-- Custom Model Name --</option>
        </select>
      </div>

      {settings.model === 'custom' && (
        <div className="form-group">
          <label>Custom Model Name</label>
          <input 
            type="text" 
            placeholder="e.g. gpt-4-turbo"
            onChange={(e) => setSettings({...settings, model: e.target.value})}
          />
        </div>
      )}

      <button className="save-btn" onClick={handleSave}>Save Settings</button>
      {status && <p className="status-msg">{status}</p>}
      
      <footer>
        <p style={{ color: '#e74c3c', fontSize: '11px', marginBottom: '8px' }}>
          * If Gemini fails, try "Gemini 1.5 Flash Latest"
        </p>
        <p>Selected text must be &gt;30 chars</p>
      </footer>
    </div>
  );
}

export default Popup;
