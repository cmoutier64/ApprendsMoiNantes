import toast from "react-hot-toast";
import api from "@/app/api/api";

export const conversationService = {
    // Récupérer les conversations d'un user
    fetchConversationsByUser: async (userId) => {
        try {
        const { data, status } = await api.get(`/users/${userId}/conversations`);
        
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
};
