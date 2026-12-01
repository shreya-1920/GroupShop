
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");



const connectDB = require("./config/db");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Create HTTP server
const server = http.createServer(app);

// Configure Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});
app.set("io", io);
// Middleware
app.use(cors());
app.use(express.json());
const authRoutes = require("./routes/authRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
app.use("/api/notifications", notificationRoutes);
app.use("/api/auth", authRoutes);
const groupRoutes = require("./routes/groupRoutes");
const aiRoutes = require("./routes/aiRoutes");
app.use("/api/ai", aiRoutes);
app.use("/api/groups", groupRoutes);
const productRoutes = require("./routes/productRoutes");
app.use("/api/products", productRoutes);
const activityRoutes = require("./routes/activityRoutes");
// Test API route
app.get("/", (req, res) => {
  res.send("GroupShop Backend API is Running!");
});
app.use("/api/activities", activityRoutes);
// Socket.IO connection

const jwt = require("jsonwebtoken");
const User = require("./models/User");
const Group = require("./models/Group");

// Authenticate Socket.IO connections
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return next(new Error("User not found"));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Join an authorized shopping group
  socket.on("joinGroup", async (groupId) => {
    try {
      const group = await Group.findOne({
        _id: groupId,
        members: socket.user._id,
      });

      if (!group) {
        socket.emit("socketError", "You are not a member of this group.");
        return;
      }

      socket.join(`group_${groupId}`);

      console.log(`${socket.user.name} joined group ${groupId}`);
    } catch (error) {
      socket.emit("socketError", "Unable to join group.");
    }
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
  });
});


// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`GroupShop server running on port ${PORT}`);
});
