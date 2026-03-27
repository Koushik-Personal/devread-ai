# DevRead AI 🚀

DevRead AI is a modern Chrome Extension built with React and TypeScript that allows you to summarize any selected text on any website using AI. It's designed for software engineers and readers who want to quickly grasp the essence of long articles, documentation, or code explanations.

## ✨ Features

-   **Seamless Selection:** Detects text selection (>30 characters) and shows a floating "✨ Summarize" button near your cursor.
-   **Style Isolation:** Uses Shadow DOM to ensure the extension UI never clashes with the website's original design.
-   **AI Providers:** Supports both **Google Gemini** and **OpenAI** (Bring Your Own Key).
-   **Smart Summaries:** Provides concise key insights and main ideas in bullet format.
-   **ELI5 Mode:** Includes an "Explain Like I'm 5" toggle for complex topics.
-   **Fast & Lightweight:** Built with Vite for optimal performance and a small footprint.

## 🛠️ Installation (Developer Mode)

Since this is a custom extension, you'll need to load it manually into Chrome:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Koushik-Personal/devread-ai.git
    cd devread-ai
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Build the project:**
    ```bash
    npm run build
    ```
    This will create a `dist` folder containing the compiled extension.

4.  **Load into Chrome:**
    -   Open Chrome and go to `chrome://extensions`.
    -   Toggle **Developer mode** (top right corner).
    -   Click **Load unpacked**.
    -   Select the `dist` folder from your project directory.

## ⚙️ Configuration

1.  Click the **DevRead AI** icon in your Chrome toolbar (it might be under the puzzle piece menu).
2.  Choose your preferred **AI Provider** (Gemini or OpenAI).
3.  Enter your **API Key**.
    -   [Get a Gemini API Key](https://aistudio.google.com/app/apikey)
    -   [Get an OpenAI API Key](https://platform.openai.com/api-keys)
4.  (Optional) Specify a model name (e.g., `gpt-4o` or `gemini-1.5-pro`).
5.  Click **Save Settings**.

## 📖 How to Use

1.  Navigate to any website (e.g., a technical blog, Wikipedia, or documentation).
2.  **Select a paragraph** or a block of text (at least 30 characters).
3.  A small floating button labeled **✨ Summarize** will appear near the selection.
4.  Click the button to open the **AI Summary Panel**.
5.  Read the summary or toggle **Explain Like I'm 5** for a simpler breakdown.
6.  Click the `×` button to close the panel.

## 🏗️ Tech Stack

-   **Framework:** React 19 + TypeScript
-   **Build Tool:** Vite 8
-   **Extension API:** Manifest V3
-   **Styling:** Vanilla CSS (Scoped via Shadow DOM)
-   **APIs:** Fetch API for direct AI integration

## 🔒 Privacy & Security

DevRead AI is a **Bring Your Own Key (BYOK)** extension. Your API keys are stored locally in your browser's secure storage (`chrome.storage.local`) and are never sent to any server other than the AI provider you've configured.

---

Built with ❤️ for productive readers.
