import toast from "react-hot-toast";
import api from "@/app/api/api";

/**
 * @module profileService
 * @description Service frontend pour la gestion des profils utilisateurs.
 * Communique avec l'API REST et affiche des notifications toast en cas de succès ou d'erreur.
 */
export const profileService = {
  /**
   * Met à jour les informations d'un profil.
   * @param {number} id - L'identifiant du profil.
   * @param {Object} profile - Les nouvelles données du profil.
   * @returns {Promise<Object|null>} Le profil mis à jour, ou `null` en cas d'erreur.
   */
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

  /**
   * Supprime un profil par son identifiant.
   * @param {number} id - L'identifiant du profil à supprimer.
   * @returns {Promise<Object|null>} Le profil supprimé, ou `null` en cas d'erreur.
   */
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

  /**
   * Récupère un profil par son identifiant (avec niveau et nom de famille du propriétaire).
   * @param {number} id - L'identifiant du profil.
   * @returns {Promise<Object|null>} Le profil enrichi, ou `null` en cas d'erreur.
   */
  fetchProfileById: async (id) => {
    try {
      const { data, status } = await api.get(`/profiles/${id}`);
      if (status === 200) {
        return data;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  /**
   * Récupère tous les professeurs certifiés (`is_certified = true`).
   * Utilisé sur la page d'accueil et la page de recherche.
   * @returns {Promise<Array|null>} Liste des professeurs certifiés, ou `null` en cas d'erreur.
   */
  fetchAllCertifiedProfessors: async () => {
    try {
      const { data, status } = await api.get("/profiles/professors/certified");
      if (status === 200) {
        return data;
      } else {
        return null;
      }
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  /**
   * Récupère tous les profils ayant le rôle `PROFESSOR` (certifiés ou non).
   * @returns {Promise<Array|null>} Liste de tous les professeurs, ou `null` en cas d'erreur.
   */
  fetchAllProfessors: async () => {
    try {
      const { data } = await api.get("/profiles/professors");
      return data;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  /**
   * Récupère les matières enseignées par un professeur (avec niveau et tarif).
   * @param {number} id - L'identifiant du profil professeur.
   * @returns {Promise<Array|null>} Liste des matières avec niveau et prix, ou `null` en cas d'erreur.
   */
  fetchProfessorSubjectsById: async (id) => {
    try {
      const { data, status } = await api.get(`/profiles/${id}/subjects`);
      if (status === 200) {
        return data;
      } else {
        return null;
      }
    } catch (err) {
      return null;
    }
  },

  /**
   * Récupère les sessions d'un profil (adapte automatiquement la requête selon le rôle :
   * `PARENT`, `PROFESSOR` ou `STUDENT`).
   * @param {number} id - L'identifiant du profil.
   * @returns {Promise<Array|null>} Liste des sessions du profil, ou `null` en cas d'erreur.
   */
  fetchSessionsByProfileId: async (id) => {
    try {
      const { data, status } = await api.get(`/profiles/${id}/sessions`);
      if (status === 200) {
        return data;
      } else {
        return null;
      }
    } catch (err) {
      return null;
    }
  },

};
