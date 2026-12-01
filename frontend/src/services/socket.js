import { io } from "socket.io-client";

const socket = io("https://groupshop.onrender.com", {
  autoConnect: false,
  transports: ["websocket"],
  auth: (callback) =>
    callback({
      token: localStorage.getItem("token"),
    }),
});

export default socket;