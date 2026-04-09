import toast from "react-hot-toast";
import api from "@/app/api/api"; // ton api.js centralisé

export const profileService = {
  updateProfileById: async (id, profile) => {
    try {
      const { data, status } = await api.put(`/profiles/${id}`, profile);

      if (status === 200) {
        toast.success("Profil modifié avec succès !");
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

  deleteProfileById: async (id) => {
    try {
      const { data, status } = await api.delete(`/profiles/${id}`);

      if (status === 200) {
        toast.success("Profil supprimé avec succès !");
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

  // Récupérer un profil par id
  fetchProfileById: async (id) => {
    try {
      const { data, status } = await api.get(`/profiles/${id}`);
      if (status === 200) {
        return data; // contiendra description, firstname, etc.
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  // Récupérer tous les professeurs certifiés
  fetchAllCertifiedProfessors: async () => {
    try {
      const { data, status } = await api.get("/profiles/professors/certified");
      if (status === 200) {
        // toast.success("Professeurs certifiés chargés !");
        return data;
      } else {
        // toast.error(data.error || "Erreur lors de la récupération des professeurs certifiés");
        return null;
      }
    } catch (err) {
      console.error(err);
      // toast.error("Erreur serveur lors de la récupération des professeurs certifiés");
      return null;
    }
  },

  // Récupérer tous les professeurs
  fetchAllProfessors: async () => {
    try {
      const { data } = await api.get("/profiles/professors");
      // toast.success("Professeurs chargés !");
      return data;
    } catch (err) {
      console.error(err);
      // toast.error("Erreur lors du chargement des professeurs");
      return null;
    }
  },

  fetchProfessorSubjectsById: async (id) => {
    try {
      const { data, status } = await api.get(`/profiles/${id}/subjects`);
      if (status === 200) {
        // toast.success("Matières enseignées récupérées !");
        return data;
      } else {
        // toast.error(data.error || "Erreur lors de la récupération des matières enseignées");
        return null;
      }
    } catch (err) {
      // toast.error("Erreur serveur lors de la récupération des matières enseignées");
      return null;
    }
  },

  fetchSessionsByProfileId: async (id) => {
    try {
      const { data, status } = await api.get(`/profiles/${id}/sessions`);
      if (status === 200) {
        // toast.success("Matières enseignées récupérées !");
        return data;
      } else {
        // toast.error(data.error || "Erreur lors de la récupération des matières enseignées");
        return null;
      }
    } catch (err) {
      // toast.error("Erreur serveur lors de la récupération des matières enseignées");
      return null;
    }
  },

};
