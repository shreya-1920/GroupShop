
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const chatWithAI = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Please enter a message.",
      });
    }

    const conversation = history
      .slice(-10)
      .filter(
        (item) =>
          ["user", "model"].includes(item.role) &&
          typeof item.text === "string"
      )
      .map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      }));

    conversation.push({
      role: "user",
      parts: [{ text: message }],
    });
console.log("Calling Gemini API...");
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: conversation,
      config: {
        systemInstruction: `
          You are GroupShop AI, a friendly shopping assistant.

          Help users with:
          - Shopping recommendations
          - Budget planning
          - Product suggestions
          - Shopping lists
          - Group shopping ideas
          - Comparing product options

          Keep answers clear, practical and beginner-friendly.
          Never invent live prices, discounts or product availability.
          If the user provides a budget, respect it.
        `,
      },
    });

    res.status(200).json({
      reply: response.text,
    });
  } catch (error) {
    console.error("Gemini API Error:", error.message);

    res.status(500).json({
      message: "AI assistant is temporarily unavailable.",
    });
  }
};
console.log("Gemini API responded successfully!");
module.exports = { chatWithAI };
