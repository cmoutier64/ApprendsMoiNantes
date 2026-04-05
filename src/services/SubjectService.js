import toast from "react-hot-toast";
import api from "@/app/api/api"; // ton api.js centralisé

export const subjectService = {
  // Récupérer toutes les matières
  fetchAllSubjects: async () => {
    try {
      const { data } = await api.get("/subjects");
      // toast.success("Matières chargés !");
      return data;
    } catch (err) {
      console.error(err);
      // toast.error("Erreur lors du chargement des matières");
      return null;
    }
  },

  // Associer une matière et un niveau à un professeur
  assignSubjectToProfessor: async (profileId, subjectId, levelId, price) => {
    try {
      const { data, status } = await api.post(`/profiles/${profileId}/subjects`, {
        subject_id: subjectId,
        level_id: levelId,
        price,
      });
      if (status === 201) {
        return data;
      }
      return null;
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 409) {
        throw new Error(err.response.data.error || "Matière ou niveau déjà assigné.");
      }
      throw new Error("Erreur lors de l'assignation de la matière");
    }
  },

  // Supprimer toutes les matières d'un professeur
  clearProfessorSubjects: async (profileId) => {
    try {
      const { status } = await api.delete(`/profiles/${profileId}/subjects`);
      if (status === 200) {
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      throw new Error("Erreur lors de la suppression des matières");
    }
  },
};
