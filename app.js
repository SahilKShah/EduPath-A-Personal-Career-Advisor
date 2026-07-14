// ===== CONFIGURATION =====
const CONFIG = {
  apiKey: 'sk-NjhcHwcMhW5_NWF0tv1au2RK8jOUgdeBQtMz7eJcRVw',
  url: 'http://localhost:7860/api/v1/run/8496a257-f177-47ea-bf8e-b7a37f3e8f30',
  outputType: 'chat',
  inputType: 'chat',
};

// Unique session per browser session (persisted via sessionStorage)
let sessionId = sessionStorage.getItem('edupath_session');
if (!sessionId) {
  sessionId = generateUUID();
  sessionStorage.setItem('edupath_session', sessionId);
}

// ===== UUID GENERATOR =====
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// ===== DOM HELPERS =====
function getMessagesEl() { return document.getElementById('chatMessages'); }
function getInputEl()    { return document.getElementById('userInput'); }
function getSendBtn()    { return document.getElementById('sendBtn'); }

function now() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ===== APPEND MESSAGES =====
function appendUserMessage(text) {
  const el = getMessagesEl();
  const div = document.createElement('div');
  div.className = 'message user-message';
  div.innerHTML = `
    <div class="avatar user-avatar">👤</div>
    <div class="bubble">
      <p>${escapeHtml(text)}</p>
      <span class="msg-time">${now()}</span>
    </div>`;
  el.appendChild(div);
  scrollToBottom();
}

function appendAIMessage(text, isError = false) {
  const el = getMessagesEl();
  // Remove typing indicator if present
  const typing = document.getElementById('typingIndicator');
  if (typing) typing.remove();

  const div = document.createElement('div');
  div.className = 'message ai-message';
  const formattedText = formatAIResponse(text);
  div.innerHTML = `
    <div class="avatar ai-avatar">🎓</div>
    <div class="bubble ${isError ? 'error-bubble' : ''}">
      ${formattedText}
      <span class="msg-time">${now()}</span>
    </div>`;
  el.appendChild(div);
  scrollToBottom();
}

function showTypingIndicator() {
  const el = getMessagesEl();
  const div = document.createElement('div');
  div.className = 'message ai-message';
  div.id = 'typingIndicator';
  div.innerHTML = `
    <div class="avatar ai-avatar">🎓</div>
    <div class="bubble">
      <div class="typing-bubble">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>`;
  el.appendChild(div);
  scrollToBottom();
}

function scrollToBottom() {
  const el = getMessagesEl();
  el.scrollTop = el.scrollHeight;
}

// ===== TEXT FORMATTING =====
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatAIResponse(text) {
  // Convert markdown-lite to HTML
  let html = escapeHtml(text);
  // Bold **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Bullet points
  html = html.replace(/^[-•]\s(.+)/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul style="padding-left:18px;margin:6px 0">$1</ul>');
  // Numbered lists
  html = html.replace(/^\d+\.\s(.+)/gm, '<li>$1</li>');
  // Line breaks to paragraphs
  const paras = html.split(/\n{2,}/);
  return paras.map(p => p.trim() ? `<p>${p.replace(/\n/g, '<br>')}</p>` : '').join('');
}

// ===== API CALL =====
async function callLangflowAPI(userMessage) {
  const payload = {
    output_type: CONFIG.outputType,
    input_type: CONFIG.inputType,
    input_value: userMessage,
    session_id: sessionId,
  };

  const response = await fetch(CONFIG.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': CONFIG.apiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`API error ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();

  // Parse Langflow response — handle both v1 chat output shapes
  try {
    // Standard chat output path
    const outputs = data?.outputs?.[0]?.outputs?.[0];
    const msg = outputs?.results?.message?.text
      || outputs?.messages?.[0]?.message
      || outputs?.artifacts?.message
      || data?.result
      || JSON.stringify(data);
    return msg;
  } catch {
    return JSON.stringify(data);
  }
}

// ===== SEND MESSAGE =====
async function sendMessage() {
  const input = getInputEl();
  const sendBtn = getSendBtn();
  const text = input.value.trim();
  if (!text) return;

  // Clear input & disable button
  input.value = '';
  input.style.height = 'auto';
  sendBtn.disabled = true;

  appendUserMessage(text);
  showTypingIndicator();

  try {
    const reply = await callLangflowAPI(text);
    appendAIMessage(reply);
  } catch (err) {
    console.error('API Error:', err);
    appendAIMessage(
      `⚠️ Unable to reach the AI advisor right now. Please check:\n\n- Langflow is running on localhost:7860\n- Your API key is valid\n- CORS is enabled on the server\n\nError: ${err.message}`,
      true
    );
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

// ===== QUICK ACTIONS =====
function sendQuick(prompt) {
  const input = getInputEl();
  input.value = prompt;
  sendMessage();
}

function usePrompt(btn) {
  const card = btn.closest('[data-prompt]');
  const prompt = card?.dataset?.prompt;
  if (prompt) {
    // Scroll to chat, then send
    document.getElementById('chat').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      const input = getInputEl();
      input.value = prompt;
      sendMessage();
    }, 600);
  }
}

function clearChat() {
  const el = getMessagesEl();
  el.innerHTML = `
    <div class="message ai-message">
      <div class="avatar ai-avatar">🎓</div>
      <div class="bubble">
        <p>Chat cleared! I'm ready for a fresh conversation.</p>
        <p>What career or education topic would you like to explore?</p>
        <span class="msg-time">${now()}</span>
      </div>
    </div>`;
  // New session on clear
  sessionId = generateUUID();
  sessionStorage.setItem('edupath_session', sessionId);
}

// ===== KEYBOARD HANDLER =====
function handleKey(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

// ===== AUTO-RESIZE TEXTAREA =====
getInputEl().addEventListener('input', function () {
  this.style.height = 'auto';
  this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});
