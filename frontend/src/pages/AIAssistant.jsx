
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
import "./AIAssistant.css";

function AIAssistant() {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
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

  const getAIResponse = (question) => {
    const text = question.toLowerCase();

    if (text.includes("birthday")) {
      return "For a birthday party, you can consider decorations, balloons, a cake, snacks, drinks, disposable plates, and return gifts. 🎉 Start by setting a budget and assigning different items to group members!";
    }

    if (text.includes("home")) {
      return "For a new home, start with kitchen essentials, cleaning supplies, storage organisers, bedding, lighting, and basic appliances. 🏠 You can divide these categories among your group members.";
    }

    if (text.includes("budget")) {
      return "A good way to manage your budget is to list essential products first, compare prices, and keep 10% aside for unexpected expenses. 💰";
    }

    if (text.includes("college") || text.includes("trip")) {
      return "For a college trip, consider travel essentials, water bottles, snacks, toiletries, medicines, power banks, and comfortable clothing. 🎒 Divide the items among your group members to avoid duplicate purchases!";
    }

    if (text.includes("responsibilities") || text.includes("divide")) {
      return "You can divide shopping responsibilities by category. For example, one member handles groceries, another handles decorations, and another handles travel or household supplies. This keeps everyone involved!";
    }

    return "That's a great shopping idea! 💜 Start by listing your requirements, deciding your budget, and dividing the products among group members. Could you tell me a little more about what you want to buy?";
  };

  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    const userMessage = message.trim();

    setMessages((previous) => [
      ...previous,
      { sender: "user", text: userMessage },
    ]);

    setMessage("");

    setTimeout(() => {
      const response = getAIResponse(userMessage);

      setMessages((previous) => [
        ...previous,
        { sender: "ai", text: response },
      ]);
    }, 500);
  };

  const handleSuggestion = (suggestion) => {
    setMessage(suggestion);
  };

  return (
    <div className="ai-page">
      <header className="ai-header">
        <button className="ai-back-button" onClick={() => navigate("/")}>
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
              <span>● Online · Demo Assistant</span>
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
          </div>

          <form className="ai-input-area" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Ask me anything about shopping..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <button type="submit" disabled={!message.trim()}>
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
              className="suggestion-button"
              key={index}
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
              <p>Plan together, split responsibilities, and stay within budget!</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AIAssistant;
