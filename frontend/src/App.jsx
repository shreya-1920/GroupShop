
import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Groups from "./pages/Groups";
import GroupDetails from "./pages/GroupDetails";
import ShoppingList from "./pages/ShoppingList";
import AIAssistant from "./pages/AIAssistant";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Settings from "./pages/Settings";

import socket from "./services/socket";

function SocketConnection() {
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      socket.connect();
    }

    return () => {
      socket.disconnect();
    };
  }, []);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <SocketConnection />

      <Routes>
        <Route path="/" element={<Dashboard />} />

        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/:id" element={<GroupDetails />} />

        <Route path="/shopping" element={<ShoppingList />} />
        <Route path="/settings" element={<Settings />} />

        <Route path="/assistant" element={<AIAssistant />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
