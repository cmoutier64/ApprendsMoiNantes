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
};
