import toast from "react-hot-toast";
import api from "@/app/api/api";
import { disponibilityService } from "./DisponibilityService";

export const sessionService = {
  // Récupérer toutes les sessions (avec paramètre optionnel profId)
  getSessions: async (profId = null) => {
    try {
      const url = profId ? `/sessions?profId=${profId}` : "/sessions";
      const { data, status } = await api.get(url);
      if (status === 200) return data;
      return [];
    } catch (error) {
      console.error("Erreur lors de la récupération des sessions :", error);
      // toast.error("Impossible de récupérer les sessions");
      return [];
    }
  },

  // Récupérer une session par ID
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

  // Créer une session (Après avoir vérifié la disponibilité et les chevauchements)
  createSession: async (sessionData) => {
    try {
      const { prof_id, start_time, end_time } = sessionData;

      // --- 1. PRÉ-VÉRIFICATION FRONTEND ---
      if (prof_id && start_time && end_time) {
        // Obtenir en parallèle les disponibilités et les sessions existantes
        const [disponibilities, existingSessions] = await Promise.all([
          disponibilityService.getByProfileId(prof_id),
          sessionService.getSessions(prof_id)
        ]);

        const sessStart = new Date(start_time).getTime();
        const sessEnd = new Date(end_time).getTime();

        // A. Vérification de la disponibilité (le créneau doit être contenu dans une dispo)
        let isAvailable = false;
        for (const dispo of disponibilities) {
          if (dispo.is_recurring) {
            const baseItemStart = new Date(dispo.start_time);
            const baseItemEnd = new Date(dispo.end_time);
            for (let i = 0; i < 52; i++) {
              const instStart = new Date(baseItemStart.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime();
              const instEnd = new Date(baseItemEnd.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime();
              // Si la session est bien contenue dans cette instance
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
          return null; // On annule la création
        }

        // B. Vérification des chevauchements de sessions (pas deux sessions en même temps)
        let hasOverlap = false;
        for (const session of existingSessions) {
          if (session.status !== 'VALIDEE') continue;

          const existStart = new Date(session.start_time).getTime();
          const existEnd = new Date(session.end_time).getTime();

          // Chevauchement = (A.start < B.end) ET (A.end > B.start)
          if (sessStart < existEnd && sessEnd > existStart) {
            hasOverlap = true;
            break;
          }
        }

        if (hasOverlap) {
          toast.error("Une session validée est déjà programmée sur ce créneau horaire.");
          return null; // On annule la création
        }
      }

      // --- 2. ENVOI AU BACKEND SI TOUT EST OK ---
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

  // Modifier une session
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

  // Supprimer une session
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

  // Récupérer les étudiants d'une session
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

  // Confirmer une session passée (prof ou parent)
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

  // Mettre à jour la note d'un élève pour une session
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

  // Récupérer les ressources d'une session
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

  // Uploader une ressource pour une session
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

