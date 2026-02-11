import toast from "react-hot-toast";
import api from "@/app/api/api";

export const conversationService = {
    // Récupérer les conversations d'un user
    fetchConversationsByProfile: async (profileId) => {
        try {
            const { data, status } = await api.get(`profiles/${profileId}/conversations`);

            if (status === 200) {
                toast.success("Conversations chargées");
                console.log("CONVERSATIONS TROUVEES : ", data)
                return data;
            } else {
                toast.error("Impossible de récupérer les conversations");
                return [];
            }
        } catch (err) {
            console.error(err);
            toast.error("Erreur connexion serveur");
            return [];
        }
    },

    // Récupérer les messages d'une conversation
    fetchMessages: async (conversationId) => {
        try {
            const { data, status } = await api.get(`/conversations/${conversationId}/messages`);
            if (status === 200) {
                return data;
            } else {
                toast.error("Impossible de récupérer les messages");
                return [];
            }
        } catch (err) {
            console.error(err);
            toast.error("Erreur serveur");
            return [];
        }
    },

    sendMessage: async (conversationId, senderId, content) => {
        try {
            const { data, status } = await api.post(`/conversations/${conversationId}/messages`, {
                senderId,
                content
            });
            if (status === 201) {
                return data;
            } else {
                toast.error("Erreur lors de l'envoi");
                return null;
            }
        } catch (err) {
            console.error(err);
            toast.error("Erreur serveur");
            return null;
        }
    }
};
