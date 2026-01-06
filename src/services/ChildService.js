import toast from "react-hot-toast";
import api from "@/app/api/api"; // ton api.js centralisé

export const childService = {
   updateChildById: async (id, child) => {
    try {
      const { data, status } = await api.put(`/childs/${id}`, child);

      if (status === 200) {
        toast.success("Enfant modifié avec succès !");
        return data;
      } else {
        toast.error(data.error || "Erreur lors de la modification");
        return null;
      }
    } catch (err) {
      toast.error("Erreur serveur lors de la modification");
      return null;
    }
  },

  deleteChildById: async (id) => {
    try {
      const { data, status } = await api.delete(`/childs/${id}`);

      if (status === 200) {
        toast.success("Enfant supprimé avec succès !");
        return data;
      } else {
        toast.error(data.error || "Erreur lors de la suppression");
        return null;
      }
    } catch (err) {
      toast.error("Erreur serveur lors de la supression");
      return null;
    }
  },
};
