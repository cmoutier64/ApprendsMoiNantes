import toast from "react-hot-toast";
import api from "@/app/api/api";

/**
 * @module disponibilityService
 * @description Service frontend pour la gestion des disponibilités des professeurs.
 * Communique avec l'API REST. Affiche des notifications toast sur les actions utilisateur.
 * Les erreurs de chevauchement détectées côté serveur sont relayées via le message d'erreur de la réponse.
 */
export const disponibilityService = {
  /**
   * Récupère tous les créneaux de disponibilité d'un profil professeur.
   * @param {number} profile_id - L'identifiant du profil professeur.
   * @returns {Promise<Array>} Liste des créneaux (vide en cas d'erreur).
   */
  getByProfileId: async (profile_id) => {
    try {
      const { data, status } = await api.get(`/disponibilities/profile/${profile_id}`);
      if (status === 200) return data;
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  },

  /**
   * Ajoute un nouveau créneau de disponibilité.
   * Le serveur vérifie les chevauchements avant l'insertion.
   * @param {Object} availabilityData - Les données du créneau.
   * @param {number} availabilityData.prof_id - Identifiant du professeur.
   * @param {string} availabilityData.start_time - Date et heure de début (ISO 8601).
   * @param {string} availabilityData.end_time - Date et heure de fin (ISO 8601).
   * @param {boolean} availabilityData.is_recurring - `true` si le créneau se répète chaque semaine.
   * @returns {Promise<Object|null>} Le créneau créé, ou `null` en cas d'erreur ou de chevauchement.
   */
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

  /**
   * Met à jour un créneau de disponibilité existant.
   * Le serveur vérifie les chevauchements (en excluant le créneau modifié lui-même).
   * @param {number} id - L'identifiant du créneau à modifier.
   * @param {Object} availabilityData - Les nouvelles données du créneau.
   * @param {string} availabilityData.start_time - Nouvelle date de début.
   * @param {string} availabilityData.end_time - Nouvelle date de fin.
   * @param {boolean} availabilityData.is_recurring - Nouveau statut de récurrence.
   * @returns {Promise<Object|null>} Le créneau mis à jour, ou `null` en cas d'erreur.
   */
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

  /**
   * Supprime un créneau de disponibilité.
   * @param {number} id - L'identifiant du créneau à supprimer.
   * @returns {Promise<boolean>} `true` si la suppression a réussi, `false` sinon.
   */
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
