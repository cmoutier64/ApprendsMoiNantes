import toast from "react-hot-toast";
import api from "@/app/api/api";
import { disponibilityService } from "./DisponibilityService";

/**
 * @module sessionService
 * @description Service frontend pour la gestion des sessions de cours.
 * Effectue une pré-validation côté client (disponibilité et chevauchement) avant
 * d'envoyer les données au backend. Affiche des notifications toast sur les actions utilisateur.
 */
export const sessionService = {
  /**
   * Récupère toutes les sessions, avec un filtre optionnel par professeur.
   * @param {number|null} [profId=null] - Identifiant du professeur. Si `null`, retourne toutes les sessions.
   * @returns {Promise<Array>} Liste des sessions (vide en cas d'erreur).
   */
  getSessions: async (profId = null) => {
    try {
      const url = profId ? `/sessions?profId=${profId}` : "/sessions";
      const { data, status } = await api.get(url);
      if (status === 200) return data;
      return [];
    } catch (error) {
      console.error("Erreur lors de la récupération des sessions :", error);
      return [];
    }
  },

  /**
   * Récupère une session par son identifiant.
   * @param {number} id - L'identifiant de la session.
   * @returns {Promise<Object|null>} La session trouvée, ou `null` en cas d'erreur.
   */
  getById: async (id) => {
    try {
      const { data, status } = await api.get(`/sessions/${id}`);
      if (status === 200) return data;
      return null;
    } catch (error) {
      console.error("Erreur lors de la récupération de la session :", error);
      return null;
    }
  },

  /**
   * Crée une nouvelle session de cours avec validation préalable côté client.
   *
   * Étapes de validation :
   * 1. Vérifie que le créneau est inclus dans une disponibilité du professeur (récurrente ou non).
   * 2. Vérifie qu'aucune session validée n'est déjà programmée sur ce créneau horaire.
   * Si l'une des vérifications échoue, la création est annulée et un toast d'erreur est affiché.
   *
   * @param {Object} sessionData - Les données de la session à créer.
   * @param {number} sessionData.prof_id - Identifiant du profil professeur.
   * @param {number} sessionData.parent_id - Identifiant du profil parent.
   * @param {number} sessionData.subject_id - Identifiant de la matière.
   * @param {string} sessionData.start_time - Date et heure de début (ISO 8601).
   * @param {string} sessionData.end_time - Date et heure de fin (ISO 8601).
   * @param {boolean} sessionData.visio - `true` pour une session en visioconférence.
   * @param {number} sessionData.price - Prix de la session.
   * @returns {Promise<Object|null>} La session créée, ou `null` si la validation a échoué.
   */
  createSession: async (sessionData) => {
    try {
      const { prof_id, start_time, end_time } = sessionData;

      if (prof_id && start_time && end_time) {
        const [disponibilities, existingSessions] = await Promise.all([
          disponibilityService.getByProfileId(prof_id),
          sessionService.getSessions(prof_id)
        ]);

        const sessStart = new Date(start_time).getTime();
        const sessEnd = new Date(end_time).getTime();

        // Vérifie que le créneau est contenu dans une disponibilité (récurrente ou ponctuelle)
        let isAvailable = false;
        for (const dispo of disponibilities) {
          if (dispo.is_recurring) {
            const baseItemStart = new Date(dispo.start_time);
            const baseItemEnd = new Date(dispo.end_time);
            for (let i = 0; i < 52; i++) {
              const instStart = new Date(baseItemStart.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime();
              const instEnd = new Date(baseItemEnd.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime();
              if (sessStart >= instStart && sessEnd <= instEnd) {
                isAvailable = true;
                break;
              }
            }
          } else {
            const dispoStart = new Date(dispo.start_time).getTime();
            const dispoEnd = new Date(dispo.end_time).getTime();
            if (sessStart >= dispoStart && sessEnd <= dispoEnd) {
              isAvailable = true;
            }
          }
          if (isAvailable) break;
        }

        if (!isAvailable) {
          toast.error("Le créneau n'est pas inclus dans vos disponibilités.");
          return null;
        }

        // Vérifie qu'aucune session validée ne chevauche ce créneau
        let hasOverlap = false;
        for (const session of existingSessions) {
          if (session.status !== 'VALIDEE') continue;

          const existStart = new Date(session.start_time).getTime();
          const existEnd = new Date(session.end_time).getTime();

          if (sessStart < existEnd && sessEnd > existStart) {
            hasOverlap = true;
            break;
          }
        }

        if (hasOverlap) {
          toast.error("Une session validée est déjà programmée sur ce créneau horaire.");
          return null;
        }
      }

      const { data, status } = await api.post("/sessions", sessionData);
      if (status === 201 || status === 200) {
        toast.success("Demande envoyé avec succès");
        return data;
      }
      return null;
    } catch (error) {
      console.error("Erreur lors de la création de la session :", error);
      const errorMessage = error.response?.data?.error || "Erreur lors de la création de la session";
      toast.error(errorMessage);
      return null;
    }
  },

  /**
   * Met à jour les informations d'une session existante.
   * @param {number} id - L'identifiant de la session.
   * @param {Object} sessionData - Les nouvelles données de la session.
   * @returns {Promise<Object|null>} La session mise à jour, ou `null` en cas d'erreur.
   */
  updateSession: async (id, sessionData) => {
    try {
      const { data, status } = await api.put(`/sessions/${id}`, sessionData);
      if (status === 200) {
        toast.success("Session modifiée avec succès");
        return data;
      }
      return null;
    } catch (error) {
      console.error("Erreur lors de la modification de la session :", error);
      const errorMessage = error.response?.data?.error || "Erreur lors de la modification";
      toast.error(errorMessage);
      return null;
    }
  },

  /**
   * Supprime une session par son identifiant.
   * @param {number} id - L'identifiant de la session à supprimer.
   * @returns {Promise<boolean>} `true` si la suppression a réussi, `false` sinon.
   */
  deleteSession: async (id) => {
    try {
      const { status } = await api.delete(`/sessions/${id}`);
      if (status === 200 || status === 204) {
        toast.success("Session supprimée");
        return true;
      }
      return false;
    } catch (error) {
      console.error("Erreur lors de la suppression de la session :", error);
      toast.error("Erreur serveur lors de la suppression");
      return false;
    }
  },

  /**
   * Récupère la liste des élèves inscrits à une session.
   * @param {number} id - L'identifiant de la session.
   * @returns {Promise<Array>} Liste des profils élèves inscrits (vide en cas d'erreur).
   */
  getStudentsInSessionById : async (id) => {
    try{
      const { data, status } = await api.get(`/sessions/${id}/students`);
      if (status === 200 || status === 204) {
        return data;
      }
      return [];
    } catch (error) {
      console.error("Erreur lors de la recuperation des students :", error);
      return [];
    }
  },

  /**
   * Enregistre la confirmation d'une session terminée par le professeur ou le parent.
   * Quand les deux ont confirmé, le statut passe automatiquement à `TERMINEE` côté serveur.
   * @param {number} session_id - L'identifiant de la session.
   * @param {string} role - Le rôle de l'utilisateur qui confirme : `'PROFESSOR'` ou `'PARENT'`.
   * @returns {Promise<Object|null>} La session mise à jour, ou `null` en cas d'erreur.
   */
  confirmSession: async (session_id, role) => {
    try {
      const { data, status } = await api.patch(`/sessions/${session_id}/confirm`, { role });
      if (status === 200) {
        toast.success("Session confirmée !");
        return data;
      }
      return null;
    } catch (error) {
      console.error("Erreur lors de la confirmation :", error);
      toast.error("Erreur lors de la confirmation");
      return null;
    }
  },

  /**
   * Met à jour la note ou l'appréciation d'un élève pour une session.
   * @param {number} session_id - L'identifiant de la session.
   * @param {number} student_id - L'identifiant du profil élève.
   * @param {string} notes - Le texte de la note.
   * @returns {Promise<Object|null>} L'entrée mise à jour, ou `null` en cas d'erreur.
   */
  updateStudentNote: async (session_id, student_id, notes) => {
    try {
      const { data, status } = await api.patch(`/sessions/${session_id}/notes`, { student_id, notes });
      if (status === 200) return data;
      return null;
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la note :", error);
      return null;
    }
  },

  /**
   * Récupère les ressources (fichiers) attachées à une session.
   * @param {number} session_id - L'identifiant de la session.
   * @returns {Promise<Array>} Liste des ressources (vide en cas d'erreur).
   */
  getRessources: async (session_id) => {
    try {
      const { data, status } = await api.get(`/sessions/${session_id}/ressources`);
      if (status === 200) return data;
      return [];
    } catch (error) {
      console.error("Erreur lors de la récupération des ressources :", error);
      return [];
    }
  },

  /**
   * Upload un fichier comme ressource pour une session.
   * Envoie la requête en `multipart/form-data`.
   * @param {number} session_id - L'identifiant de la session.
   * @param {File} file - Le fichier à uploader.
   * @param {string} [description=""] - Description facultative du fichier.
   * @returns {Promise<Object|null>} La ressource créée, ou `null` en cas d'erreur.
   */
  uploadRessource: async (session_id, file, description = "") => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("description", description);
      const { data, status } = await api.post(`/sessions/${session_id}/ressources`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (status === 201) {
        toast.success("Ressource ajoutée !");
        return data;
      }
      return null;
    } catch (error) {
      console.error("Erreur lors de l'upload :", error);
      toast.error("Erreur lors de l'upload");
      return null;
    }
  },
};
