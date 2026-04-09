import toast from "react-hot-toast";
import api from "@/app/api/api";

export const disponibilityService = {
  getByProfileId: async (profile_id) => {
    try {
      const { data, status } = await api.get(`/disponibilities/profile/${profile_id}`);
      if (status === 200) return data;
      // toast.error("Impossible de récupérer les disponibilités");
      return [];
    } catch (err) {
      console.error(err);
      // toast.error("Erreur serveur");
      return [];
    }
  },

  addAvailability: async (availabilityData) => {
    try {
      const { data, status } = await api.post(`/disponibilities`, availabilityData);
      if (status === 201 || status === 200) {
        toast.success("Disponibilité ajoutée");
        return data;
      }
      toast.error("Erreur lors de l'ajout");
      return null;
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.error || "Erreur serveur lors de l'ajout";
      toast.error(errorMessage);
      return null;
    }
  },

  updateAvailability: async (id, availabilityData) => {
    try {
      const { data, status } = await api.put(`/disponibilities/${id}`, availabilityData);
      if (status === 200) {
        toast.success("Disponibilité mise à jour");
        return data;
      }
      toast.error("Erreur lors de la modification");
      return null;
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.error || "Erreur serveur lors de la modification";
      toast.error(errorMessage);
      return null;
    }
  },

  deleteAvailability: async (id) => {
    try {
      const { status } = await api.delete(`/disponibilities/${id}`);
      if (status === 200 || status === 204) {
        toast.success("Disponibilité supprimée");
        return true;
      }
      toast.error("Erreur lors de la suppression");
      return false;
    } catch (err) {
      console.error(err);
      toast.error("Erreur serveur lors de la suppression");
      return false;
    }
  }
};
