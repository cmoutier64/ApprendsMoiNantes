const { Server } = require("socket.io");
const http = require("http");

const server = http.createServer();

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("Socket connecté :", socket.id);

  // Enregistrer l'utilisateur pour le messaging privé
  socket.on("register", (userId) => {
    onlineUsers.set(userId.toString(), socket.id);
    console.log("Utilisateur enregistré :", userId);
  });

  // Quand un utilisateur envoie un message
  socket.on("sendMessage", (data) => {
    const { receiverId, ...message } = data;
    
    // Émettre au destinataire s'il est connecté
    if (receiverId) {
      const receiverSocketId = onlineUsers.get(receiverId.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("newMessage", message);
      }
    }
  });

  // Nettoyer à la déconnexion
  socket.on("disconnect", () => {
    for (let [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) onlineUsers.delete(userId);
    }
    console.log("Socket déconnecté :", socket.id);
  });
});

server.listen(4000, () => {
  console.log("Socket server running on port 4000");
});