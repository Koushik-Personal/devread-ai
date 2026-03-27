let floatingButton: HTMLButtonElement | null = null;
let summaryPanel: HTMLDivElement | null = null;
let shadow: ShadowRoot | null = null;

const UI_STYLES = `
  .summarize-btn {
    position: absolute;
    background: #1a1a1a;
    color: white;
    border: none;
    border-radius: 20px;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 2147483647;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: transform 0.2s, background 0.2s;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  }
  .summarize-btn:hover {
    background: #333;
    transform: translateY(-2px);
  }
  .summary-panel {
    position: absolute;
    width: 350px;
    max-height: 500px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.2);
    z-index: 2147483647;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    border: 1px solid #eee;
  }
  .panel-header {
    padding: 12px 16px;
    background: #f8f9fa;
    border-bottom: 1px solid #eee;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .panel-title {
    font-weight: 600;
    font-size: 14px;
    color: #1a1a1a;
  }
  .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 18px;
    color: #666;
  }
  .panel-content {
    padding: 16px;
    overflow-y: auto;
    font-size: 14px;
    line-height: 1.6;
    color: #333;
  }
  .panel-footer {
    padding: 12px 16px;
    background: #f8f9fa;
    border-top: 1px solid #eee;
    display: flex;
    gap: 12px;
  }
  .toggle-label {
    font-size: 12px;
    color: #666;
    display: flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;
  }
  .spinner {
    width: 20px;
    height: 20px;
    border: 2px solid #f3f3f3;
    border-top: 2px solid #3498db;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 20px auto;
  }
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  .error-msg {
    color: #dc3545;
    font-size: 13px;
  }
  .summary-text {
    white-space: pre-wrap;
  }
`;

function getShadow() {
  if (shadow) return shadow;
  const container = document.createElement('div');
  container.id = 'devread-ai-root';
  document.body.appendChild(container);
  shadow = container.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = UI_STYLES;
  shadow.appendChild(style);
  return shadow;
}

function hideUI() {
  if (floatingButton) floatingButton.style.display = 'none';
  if (summaryPanel) summaryPanel.style.display = 'none';
}

document.addEventListener('mouseup', () => {
  const selection = window.getSelection();
  const selectedText = selection?.toString().trim();

  if (!selectedText || selectedText.length < 30) {
    if (!summaryPanel || summaryPanel.style.display === 'none') {
      hideUI();
    }
    return;
  }

  const range = selection!.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  showFloatingButton(rect.right, rect.top + window.scrollY - 40, selectedText);
});

function showFloatingButton(x: number, y: number, text: string) {
  const s = getShadow();
  if (!floatingButton) {
    floatingButton = document.createElement('button');
    floatingButton.className = 'summarize-btn';
    floatingButton.innerHTML = '✨ Summarize';
    s.appendChild(floatingButton);
  }

  floatingButton.onclick = () => {
    floatingButton!.style.display = 'none';
    showSummaryPanel(x, y + 50, text);
  };

  floatingButton.style.left = `${x}px`;
  floatingButton.style.top = `${y}px`;
  floatingButton.style.display = 'flex';
}

function showSummaryPanel(x: number, y: number, text: string) {
  const s = getShadow();
  if (!summaryPanel) {
    summaryPanel = document.createElement('div');
    summaryPanel.className = 'summary-panel';
    s.appendChild(summaryPanel);
  }

  summaryPanel.innerHTML = `
    <div class="panel-header">
      <span class="panel-title">AI Summary</span>
      <button class="close-btn">&times;</button>
    </div>
    <div class="panel-content">
      <div class="spinner"></div>
    </div>
    <div class="panel-footer">
      <label class="toggle-label">
        <input type="checkbox" id="eli5-toggle"> Explain Like I'm 5
      </label>
    </div>
  `;

  const closeBtn = summaryPanel.querySelector('.close-btn');
  closeBtn?.addEventListener('click', () => {
    summaryPanel!.style.display = 'none';
  });

  const eli5Toggle = summaryPanel.querySelector('#eli5-toggle') as HTMLInputElement;
  eli5Toggle.addEventListener('change', () => {
    fetchSummary(text, eli5Toggle.checked);
  });

  // Position panel (keep within viewport)
  const panelWidth = 350;
  let left = x - panelWidth;
  if (left < 10) left = 10;
  
  summaryPanel.style.left = `${left}px`;
  summaryPanel.style.top = `${y}px`;
  summaryPanel.style.display = 'flex';

  fetchSummary(text, false);
}

async function fetchSummary(text: string, eli5: boolean) {
  const contentArea = summaryPanel?.querySelector('.panel-content');
  if (contentArea) contentArea.innerHTML = '<div class="spinner"></div>';

  chrome.runtime.sendMessage({ action: 'summarize', text, explainLikeIm5: eli5 }, (response) => {
    if (chrome.runtime.lastError) {
      renderError(chrome.runtime.lastError.message || 'Unknown runtime error');
      return;
    }
    if (response.error) {
      renderError(response.error);
    } else {
      renderSummary(response.summary);
    }
  });
}

function renderSummary(summary: string) {
  const contentArea = summaryPanel?.querySelector('.panel-content');
  if (contentArea) {
    contentArea.innerHTML = `<div class="summary-text">${summary}</div>`;
  }
}

function renderError(error: string) {
  const contentArea = summaryPanel?.querySelector('.panel-content');
  if (contentArea) {
    contentArea.innerHTML = `<div class="error-msg">${error}</div>`;
  }
}
