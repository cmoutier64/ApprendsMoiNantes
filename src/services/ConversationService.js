import toast from "react-hot-toast";
import api from "@/app/api/api";
import { io } from "socket.io-client";

/**
 * Instance Socket.IO partagée. Initialisée une seule fois par `initSocket`.
 * @type {import('socket.io-client').Socket|null}
 */
let socket = null;

/**
 * @module conversationService
 * @description Service frontend pour la messagerie en temps réel.
 * Combine deux modes de communication :
 * - **REST** : opérations CRUD sur les conversations et messages (persistance).
 * - **Socket.IO** : diffusion temps réel des nouveaux messages via le serveur Socket sur le port 4000.
 */
export const conversationService = {
  // ── REST ──────────────────────────────────────────────────────────────────

  /**
   * Récupère toutes les conversations d'un profil, enrichies avec
   * le nom/photo de l'interlocuteur et le dernier message.
   * @param {number} profileId - L'identifiant du profil.
   * @returns {Promise<Array>} Liste des conversations (vide en cas d'erreur).
   */
  fetchConversationsByProfile: async (profileId) => {
    try {
      const { data, status } = await api.get(`profiles/${profileId}/conversations`);
      if (status === 200) return data;
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  },

  /**
   * Crée une nouvelle conversation entre un professeur et un parent.
   * @param {number} profId - L'identifiant du profil professeur.
   * @param {number} parentId - L'identifiant du profil parent.
   * @returns {Promise<Object|null>} La conversation créée, ou `null` en cas d'erreur.
   */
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

  /**
   * Récupère tous les messages d'une conversation dans l'ordre chronologique.
   * @param {number} conversationId - L'identifiant de la conversation.
   * @returns {Promise<Array>} Liste des messages (vide en cas d'erreur).
   */
  fetchMessages: async (conversationId) => {
    try {
      const { data, status } = await api.get(`/conversations/${conversationId}/messages`);
      if (status === 200) return data;
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  },

  /**
   * Envoie un nouveau message dans une conversation (persistance en base).
   * @param {number} conversationId - L'identifiant de la conversation.
   * @param {number} senderId - L'identifiant du profil expéditeur.
   * @param {string} content - Le contenu textuel du message.
   * @returns {Promise<Object|null>} Le message créé, ou `null` en cas d'erreur.
   */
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

  /**
   * Marque comme lus tous les messages d'une conversation qui n'ont pas été envoyés par le profil donné.
   * @param {number} conversationId - L'identifiant de la conversation.
   * @param {number} profileId - L'identifiant du profil qui lit (les siens ne sont pas affectés).
   * @returns {Promise<Array|null>} Les messages mis à jour, ou `null` en cas d'erreur.
   */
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

  // ── SOCKET.IO ─────────────────────────────────────────────────────────────

  /**
   * Initialise la connexion Socket.IO avec le serveur temps réel (port 4000).
   * Si une connexion est déjà active, retourne le socket existant sans en créer un nouveau.
   * Enregistre le profil auprès du serveur pour permettre la réception de messages privés.
   * @param {number} profileId - L'identifiant du profil à enregistrer sur le serveur Socket.
   * @param {Function} onNewMessage - Callback appelé à la réception d'un nouveau message (`newMessage`).
   * @returns {import('socket.io-client').Socket} L'instance Socket.IO connectée.
   */
  initSocket: (profileId, onNewMessage) => {
    if (socket) return socket;

    socket = io("http://localhost:4000");

    socket.on("connect", () => {
      console.log("Socket connecté:", socket.id);
      if (profileId) socket.emit("register", profileId);
    });

    socket.on("newMessage", (msg) => {
      if (onNewMessage) onNewMessage(msg);
    });

    return socket;
  },

  /**
   * Déconnecte le socket et réinitialise l'instance partagée à `null`.
   * À appeler lors du démontage du composant de messagerie.
   * @returns {void}
   */
  disconnectSocket: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  /**
   * Émet un message en temps réel vers un destinataire via Socket.IO.
   * Le serveur transmet le message au socket du destinataire s'il est connecté.
   * @param {Object} msg - Le message à envoyer (doit contenir au moins `conversation_id` et `content`).
   * @param {number} receiverId - L'identifiant du profil destinataire.
   * @returns {void}
   */
  emitMessage: (msg, receiverId) => {
    if (socket) {
        socket.emit("sendMessage", {
            ...msg,
            receiverId: receiverId
        });
    }
  }
};
