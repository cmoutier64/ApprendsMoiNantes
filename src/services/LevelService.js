import api from "@/app/api/api"; 

export const levelService = {
   // Récupérer tous les niveaux
  fetchAllLevels: async () => {
    try {
      const { data } = await api.get("/levels");
      return data;
    } catch (err) {
      console.error(err);
      return null;
    }
  },
};
