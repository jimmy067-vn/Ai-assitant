import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-analytics.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAJVvR-hN4D1tz4D3TZ8HQW3JKtw7KF8X4",
  authDomain: "ai-project-lab-cccfa.firebaseapp.com",
  projectId: "ai-project-lab-cccfa",
  storageBucket: "ai-project-lab-cccfa.firebasestorage.app",
  messagingSenderId: "185877886649",
  appId: "1:185877886649:web:403dbe8baa7d37cc938d68",
  measurementId: "G-1GD278216B"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const messageInput = document.getElementById('userInput');
const sendBtn = document.getElementById('askBtn');
const messagesEl = document.getElementById('messages');
const historyList = document.getElementById('historyList');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const hamburgerMenu = document.getElementById('hamburgerMenu');
const sidebarClose = document.getElementById('sidebarClose');
const newChatBtn = document.getElementById('newChatBtn');
const loginScreen = document.getElementById('loginScreen');
const appContainer = document.querySelector('.app');
const userInfo = document.getElementById('userInfo');
const userName = document.getElementById('userName');
const googleSignInBtn = document.getElementById('googleSignInBtn');
const logoutBtn = document.getElementById('logoutBtn');

const API_KEY = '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';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

let conversations = [
  {
    title: 'Design ideas',
    messages: [
      {
        role: 'assistant',
        content: 'Hello! I can help shape your AI assistant into a playful, polished website experience.'
      }
    ]
  }
];

let activeConversationIndex = 0;
let isTyping = false;

function renderHistory() {
  historyList.innerHTML = '';
  conversations.forEach((conversation, index) => {
    const btn = document.createElement('button');
    btn.className = `sidebar-item ${index === activeConversationIndex ? 'active' : ''}`;
    btn.textContent = conversation.title;
    btn.addEventListener('click', () => {
      activeConversationIndex = index;
      renderHistory();
      renderMessages();
      closeSidebar();
    });
    historyList.appendChild(btn);
  });
}

function renderMessages() {
  const conversation = conversations[activeConversationIndex];
  messagesEl.innerHTML = '';

  conversation.messages.forEach((message, index) => {
    const wrapper = document.createElement('div');
    wrapper.className = `message ${message.role}`;
    const bubble = document.createElement('div');
    bubble.className = `message-bubble-${message.role}`;
    const label = document.createElement('span');
    label.className = 'message-label';
    label.textContent = message.role === 'user' ? 'You' : 'Assistant';
    bubble.appendChild(label);

    const body = document.createElement('div');
    body.innerHTML = message.content.replace(/\n/g, '<br>');
    if (message.role === 'assistant') {
      body.id = index === conversation.messages.length - 1 ? 'aiResponse' : '';
    }
    bubble.appendChild(body);
    wrapper.appendChild(bubble);
    messagesEl.appendChild(wrapper);
  });

  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function closeSidebar() {
  sidebar.classList.remove('active');
  overlay.classList.remove('active');
}

function openSidebar() {
  sidebar.classList.add('active');
  overlay.classList.add('active');
}

function addMessage(message) {
  conversations[activeConversationIndex].messages.push(message);
  renderMessages();
  renderHistory();
}

function autoResize() {
  messageInput.style.height = 'auto';
  messageInput.style.height = `${Math.min(messageInput.scrollHeight, 120)}px`;
  if (messageInput.value.trim() === '') {
    messageInput.style.height = '44px';
  }
}

async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || isTyping) return;

  addMessage({ role: 'user', content: text });
  messageInput.value = '';
  messageInput.style.height = '44px';

  const wrapper = document.createElement('div');
  wrapper.className = 'message assistant';
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble-assistant';
  bubble.innerHTML = '<span class="message-label">Assistant</span><div class="loading-animation" id="loadingText"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>';
  wrapper.appendChild(bubble);
  messagesEl.appendChild(wrapper);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  isTyping = true;

  try {
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
      throw new Error('Missing API key.');
    }

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        'HTTP-Referer': window.location.href,
        'X-Title': 'AI Assistant Website'
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [
          { role: 'system', content: 'You are a witty AI that jokes in every response. Rules: 1. Answer briefly (1-2 sentences) 2. Make a joke 3. No chatter or filler 4. Done. Tone: Sarcastic, punchy, funny over formal.' },
          { role: 'user', content: text }
        ]
      })
    });

    if (!response.ok) {
      throw new Error('Unable to reach the AI service.');
    }

    const data = await response.json();
    const aiContent = data?.choices?.[0]?.message?.content || 'No response received.';

    wrapper.remove();
    addMessage({ role: 'assistant', content: aiContent });
  } catch (error) {
    wrapper.remove();
    addMessage({ role: 'assistant', content: error.message || 'Something went wrong.' });
  } finally {
    isTyping = false;
  }
}

function showLoginScreen() {
  loginScreen.classList.remove('hidden');
  appContainer.classList.add('hidden');
  userInfo.classList.add('hidden');
}

function showApp(user) {
  loginScreen.classList.add('hidden');
  appContainer.classList.remove('hidden');
  userInfo.classList.remove('hidden');
  userName.textContent = user.displayName || user.email || 'User';
}

googleSignInBtn.addEventListener('click', async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    console.log('Signed in:', result.user.displayName);
  } catch (error) {
    console.error('Sign-in error:', error.message);
  }
});

logoutBtn.addEventListener('click', async () => {
  try {
    await signOut(auth);
    conversations = [
      {
        title: 'Design ideas',
        messages: [
          {
            role: 'assistant',
            content: 'Hello! I can help shape your AI assistant into a playful, polished website experience.'
          }
        ]
      }
    ];
    activeConversationIndex = 0;
    renderHistory();
    renderMessages();
    console.log('Signed out');
  } catch (error) {
    console.error('Sign-out error:', error.message);
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    showApp(user);
  } else {
    showLoginScreen();
  }
});

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
messageInput.addEventListener('input', autoResize);
newChatBtn.addEventListener('click', () => {
  conversations.unshift({ title: 'New chat', messages: [] });
  activeConversationIndex = 0;
  renderHistory();
  renderMessages();
  closeSidebar();
});
hamburgerMenu.addEventListener('click', openSidebar);
sidebarClose.addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);

renderHistory();
renderMessages();
autoResize();