const { Server } = require("socket.io");
const http = require("http");

/**
 * @module socketServer
 * @description Serveur Socket.IO autonome pour la messagerie en temps réel.
 * Fonctionne indépendamment de Next.js sur le port 4000 (défini dans docker-compose).
 *
 * Protocole de communication :
 * - `register(userId)` → Le client s'identifie après connexion.
 * - `sendMessage({ receiverId, ...message })` → Envoie un message à un destinataire.
 * - `newMessage(message)` → Événement reçu par le destinataire.
 * - `disconnect` → Nettoyage automatique à la déconnexion.
 */

const server = http.createServer();

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

/**
 * Registre des utilisateurs connectés.
 * Associe un `userId` (string) à son `socketId` pour le routage des messages privés.
 * @type {Map<string, string>}
 */
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("Socket connecté :", socket.id);

  /**
   * Enregistre l'utilisateur connecté dans le registre `onlineUsers`.
   * Doit être émis par le client immédiatement après la connexion Socket.IO.
   * @param {number|string} userId - L'identifiant du profil (converti en string comme clé de Map).
   */
  socket.on("register", (userId) => {
    onlineUsers.set(userId.toString(), socket.id);
    console.log("Utilisateur enregistré :", userId);
  });

  /**
   * Relaie un message au destinataire s'il est actuellement connecté.
   * Si le destinataire est hors ligne, le message est ignoré (pas de file d'attente).
   * @param {Object} data - Les données du message.
   * @param {number|string} data.receiverId - L'identifiant du profil destinataire.
   * @param {*} data... - Les autres propriétés du message (id, content, sender_id, etc.).
   */
  socket.on("sendMessage", (data) => {
    const { receiverId, ...message } = data;

    if (receiverId) {
      const receiverSocketId = onlineUsers.get(receiverId.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("newMessage", message);
      }
    }
  });

  /**
   * Retire l'utilisateur du registre `onlineUsers` à la déconnexion.
   */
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
