import toast from "react-hot-toast";
import api from "@/app/api/api";
import { io } from "socket.io-client";

let socket = null;

export const conversationService = {
  // --- REST API ---

  fetchConversationsByProfile: async (profileId) => {
    try {
      const { data, status } = await api.get(`profiles/${profileId}/conversations`);
      if (status === 200) return data;
      // toast.error("Impossible de récupérer les conversations");
      return [];
    } catch (err) {
      console.error(err);
      // toast.error("Erreur connexion serveur");
      return [];
    }
  },

  createConversation: async (profId, parentId) => {
    try {
      const { data, status } = await api.post(`/conversations`, { profId, parentId });
      if (status === 201) return data;
      toast.error("Impossible de créer la conversation");
      return null;
    } catch (err) {
      console.error(err);
      toast.error("Erreur serveur lors de la création de conversation");
      return null;
    }
  },

  fetchMessages: async (conversationId) => {
    try {
      const { data, status } = await api.get(`/conversations/${conversationId}/messages`);
      if (status === 200) return data;
      // toast.error("Impossible de récupérer les messages");
      return [];
    } catch (err) {
      console.error(err);
      // toast.error("Erreur serveur");
      return [];
    }
  },

  sendMessage: async (conversationId, senderId, content) => {
    try {
      const { data, status } = await api.post(`/conversations/${conversationId}/messages`, { senderId, content });
      if (status === 201) return data;
      toast.error("Erreur lors de l'envoi");
      return null;
    } catch (err) {
      console.error(err);
      toast.error("Erreur serveur");
      return null;
    }
  },

  markAsRead: async (conversationId, profileId) => {
    try {
      const { data, status } = await api.put(`/conversations/${conversationId}/read`, { profileId });
      if (status === 200) return data;
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  // --- SOCKET.IO ---

  initSocket: (profileId, onNewMessage) => {
    if (socket) return socket; // déjà initialisé

    socket = io("http://localhost:4000"); // adapter si port différent

    socket.on("connect", () => {
      console.log("Socket connecté:", socket.id);
      if (profileId) socket.emit("register", profileId);
    });

    socket.on("newMessage", (msg) => {
      if (onNewMessage) onNewMessage(msg);
    });

    return socket;
  },

  disconnectSocket: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  emitMessage: (msg, receiverId) => {
    if (socket) {
        socket.emit("sendMessage", {
            ...msg,
            receiverId: receiverId
        });
    }
  }
};