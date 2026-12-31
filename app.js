const firebaseConfig = {
  apiKey: "AIzaSyD1281oUUymR7AH_bTZHwZ8d7eXoXcwkj4",
  authDomain: "aamir-ai-free-chat.firebaseapp.com",
  projectId: "aamir-ai-free-chat",
  storageBucket: "aamir-ai-free-chat.firebasestorage.app",
  messagingSenderId: "1047028162034",
  appId: "1:1047028162034:web:6d0723f28b80251bea9f6b"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const API_URL = "https://aamir-ai-backend.www-bhataamir9204.workers.dev/chat";

const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("chatMessages");
const welcome = document.getElementById("welcome");

const sidebar = document.getElementById("sidebar");
const historyList = document.getElementById("historyList");

let conversations = JSON.parse(
  localStorage.getItem("aamirConversations") || "null"
);

let activeChatId = localStorage.getItem("aamirActiveChat");

if (!conversations) {
  const oldHistory = JSON.parse(
    localStorage.getItem("aamirChatHistory") || "[]"
  );

  conversations = oldHistory.length
    ? [{
        id: Date.now().toString(),
        title: "Old Chat",
        messages: oldHistory
      }]
    : [];

  localStorage.setItem(
    "aamirConversations",
    JSON.stringify(conversations)
  );
}

function saveData() {
  localStorage.setItem(
    "aamirConversations",
    JSON.stringify(conversations)
  );

  localStorage.setItem("aamirActiveChat", activeChatId || "");
}

function currentChat() {
  return conversations.find(chat => chat.id === activeChatId);
}

function createNewChat() {
  const chat = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
    title: "New Chat",
    messages: []
  };

  conversations.unshift(chat);
  activeChatId = chat.id;

  saveData();
  showChat();
  renderHistory();

  sidebar.classList.remove("open");
}



function addMessage(text, sender) {
  const div = document.createElement("div");
  div.className = sender;

  if (sender === "ai-message") {
    let formatted = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    formatted = formatted
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/^### (.*)$/gm, "<h3>$1</h3>")
      .replace(/^## (.*)$/gm, "<h3>$1</h3>")
      .replace(/^\* (.*)$/gm, "• $1")
      .replace(/\n/g, "<br>");

    div.innerHTML = formatted;
  } else {
    div.textContent = text;
  }

  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
  return div;
}
function showChat() {
  messages.innerHTML = "";

  const chat = currentChat();

  if (!chat || chat.messages.length === 0) {
    welcome.style.display = "block";
    return;
  }

  welcome.style.display = "none";

  chat.messages.forEach(item => {
    addMessage(item.text, item.sender);
  });
}

function renderHistory() {
  historyList.innerHTML = "";

  conversations.forEach(chat => {
    const button = document.createElement("button");
    button.textContent = chat.title;
    button.style.width = "100%";
    button.style.textAlign = "left";

    if (chat.id === activeChatId) {
      button.style.background = "#d4af37";
      button.style.color = "#090909";
    }

    button.onclick = () => {
      activeChatId = chat.id;
      saveData();
      showChat();
      renderHistory();
      sidebar.classList.remove("open");
    };

    historyList.appendChild(button);
  });
}

async function sendMessage() {
  const message = input.value.trim();

  if (!message || sendBtn.disabled) return;

  if (!currentChat()) {
    createNewChat();
  }

  const chat = currentChat();

  if (chat.title === "New Chat") {
    chat.title = message.slice(0, 30);
  }

  chat.messages.push({
    text: message,
    sender: "user-message"
  });

  addMessage(message, "user-message");
  welcome.style.display = "none";

  input.value = "";
  sendBtn.disabled = true;

  saveData();
  renderHistory();

  const loading = addMessage(
    "Aamir AI is thinking...",
    "ai-message"
  );

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
  message,
  history: chat.messages.slice(0, -1).map(item => ({
    role: item.sender === "ai-message" ? "model" : "user",
    text: item.text
  }))
})
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed");
    }

    loading.remove();

    const answer = data.answer || "No answer received.";

    chat.messages.push({
      text: answer,
      sender: "ai-message"
    });

    addMessage(answer, "ai-message");
    saveData();

  } catch (error) {
    loading.remove();

    const errorText = "Error: " + error.message;

    chat.messages.push({
      text: errorText,
      sender: "ai-message"
    });

    addMessage(errorText, "ai-message");
    saveData();
  }

  sendBtn.disabled = false;
}

sendBtn.addEventListener("click", sendMessage);

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

document.getElementById("newChat").onclick = createNewChat;
document.getElementById("sidebarNewChat").onclick = createNewChat;

document.getElementById("openSidebar").onclick = () => {
  sidebar.classList.add("open");
};

document.getElementById("closeSidebar").onclick = () => {
  sidebar.classList.remove("open");
};

document.getElementById("profileMenu").onclick = () => {
  alert("Aamir AI Free Chat\nCreated by Aamir Gull");
};

if (!currentChat() && conversations.length > 0) {
  activeChatId = conversations[0].id;
}

saveData();
showChat();
renderHistory();
document.getElementById("imageModeBtn").onclick = () => {
  input.placeholder = "Describe the image you want to create...";
  alert("Image Generation mode selected!");
};
const googleProvider = new firebase.auth.GoogleAuthProvider();

document.getElementById("googleLoginBtn").onclick = async () => {
  try {
    await auth.signInWithPopup(googleProvider);
  } catch (error) {
    document.getElementById("authMessage").textContent = error.message;
  }
};

let confirmationResult;

const recaptchaVerifier = new firebase.auth.RecaptchaVerifier(
  "recaptcha-container",
  { size: "normal" }
);

document.getElementById("sendOtpBtn").onclick = async () => {
  try {
    const phone = document.getElementById("phoneNumber").value.trim();

    confirmationResult = await auth.signInWithPhoneNumber(
      phone,
      recaptchaVerifier
    );

    document.getElementById("authMessage").textContent =
      "OTP sent successfully!";
  } catch (error) {
    document.getElementById("authMessage").textContent = error.message;
  }
};

document.getElementById("verifyOtpBtn").onclick = async () => {
  try {
    const otp = document.getElementById("otpCode").value.trim();

    await confirmationResult.confirm(otp);

    document.getElementById("authMessage").textContent =
      "Login successful!";
  } catch (error) {
    document.getElementById("authMessage").textContent =
      "OTP verification failed: " + error.message;
  }
};

auth.onAuthStateChanged(user => {
  const authArea = document.getElementById("authArea");

  if (user) {
    authArea.style.display = "none";
  } else {
    authArea.style.display = "block";
  }
});
