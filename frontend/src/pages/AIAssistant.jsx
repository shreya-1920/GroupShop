
import { useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  User,
  ShoppingBag,
  Lightbulb,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AIAssistant.css";

function AIAssistant() {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hey there! 👋 I'm your GroupShop AI Assistant. I can help you plan shopping, manage budgets, and suggest products. What are we shopping for today?",
    },
  ]);

  const suggestions = [
    "Suggest essentials for a new home",
    "Plan a birthday party under ₹3000",
    "Help us divide shopping responsibilities",
    "Suggest a college trip shopping list",
  ];

  const sendMessage = async (e, customMessage) => {
    if (e) e.preventDefault();

    const userMessage = (customMessage || message).trim();

    if (!userMessage || loading) return;

    const previousMessages = messages;

    setMessages((previous) => [
      ...previous,
      { sender: "user", text: userMessage },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const history = previousMessages
        .filter(
          (item) =>
            (item.sender === "user" || item.sender === "ai") &&
            typeof item.text === "string"
        )
        .slice(-10)
        .map((item) => ({
          role: item.sender === "ai" ? "model" : "user",
          text: item.text,
        }));

      const response = await api.post("/ai/chat", {
        message: userMessage,
        history,
      });

      const aiReply = response.data?.reply;

      setMessages((previous) => [
        ...previous,
        {
          sender: "ai",
          text:
            typeof aiReply === "string" && aiReply.trim()
              ? aiReply
              : "I couldn't generate a response. Please try again.",
        },
      ]);
    } catch (error) {
      console.error("AI Assistant Error:", error);

      let errorMessage =
        error.response?.data?.message ||
        "Sorry! I'm having trouble connecting right now. Please try again.";

      if (error.response?.status === 401) {
        errorMessage = "Your session has expired. Please log in again.";
      }

      setMessages((previous) => [
        ...previous,
        {
          sender: "ai",
          text: errorMessage,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (suggestion) => {
    sendMessage(null, suggestion);
  };

  return (
    <div className="ai-page">
      <header className="ai-header">
        <button
          className="ai-back-button"
          type="button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <div className="ai-heading">
          <div className="ai-icon">
            <Bot size={27} />
          </div>

          <div>
            <h1>AI Shopping Assistant</h1>
            <p>Your smart companion for group shopping</p>
          </div>
        </div>
      </header>

      <div className="ai-content">
        <div className="ai-chat-card">
          <div className="ai-chat-top">
            <div className="ai-chat-avatar">
              <Bot size={22} />
            </div>

            <div>
              <h3>GroupShop Assistant</h3>
              <span>● Online · Gemini AI</span>
            </div>

            <Sparkles className="ai-sparkle" size={23} />
          </div>

          <div className="ai-messages">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`ai-message ${
                  item.sender === "user" ? "user-message" : "bot-message"
                }`}
              >
                <div className="message-avatar">
                  {item.sender === "ai" ? (
                    <Bot size={17} />
                  ) : (
                    <User size={17} />
                  )}
                </div>

                <div className="message-bubble">{item.text}</div>
              </div>
            ))}

            {loading && (
              <div className="ai-message bot-message">
                <div className="message-avatar">
                  <Bot size={17} />
                </div>

                <div className="message-bubble">
                  Gemini is thinking... ✨
                </div>
              </div>
            )}
          </div>

          <form className="ai-input-area" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Ask me anything about shopping..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
            >
              <Send size={19} />
            </button>
          </form>
        </div>

        <aside className="ai-suggestions">
          <div className="suggestion-heading">
            <Lightbulb size={21} />
            <h3>Try asking me</h3>
          </div>

          <p>Not sure where to start? Choose an idea below.</p>

          {suggestions.map((suggestion, index) => (
            <button
              type="button"
              className="suggestion-button"
              key={index}
              disabled={loading}
              onClick={() => handleSuggestion(suggestion)}
            >
              <ShoppingBag size={17} />
              {suggestion}
            </button>
          ))}

          <div className="ai-tip">
            <Sparkles size={20} />
            <div>
              <strong>Smart Shopping Tip</strong>
              <p>
                Plan together, split responsibilities, and stay within budget!
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AIAssistant;
