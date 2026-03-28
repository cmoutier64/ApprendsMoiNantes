import toast from "react-hot-toast";
import api from "@/app/api/api"; // ton api.js centralisé

export const validationService = {
    // Récupérer la validation d'un profil professeur
    getValidationByProfileId: async (profileId) => {
        try {
            const response = await api.get(`/validations?profileId=${profileId}`);
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la récupération de la validation :", error);
            throw error;
        }
    },

    // Récupérer toutes les validations (pour l'admin)
    getAllValidations: async (statusFilter = "") => {
        try {
            const url = statusFilter ? `/validations?status=${statusFilter}` : `/validations`;
            const response = await api.get(url);
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la récupération des validations :", error);
            throw error;
        }
    },

    // Créer un brouillon de validation pour un profil professeur
    createValidation: async (profileId) => {
        try {
            const response = await api.post("/validations", { profileId });
            toast.success("Demande de validation initialisée.");
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || "Erreur lors de l'initialisation de la validation.");
            throw error;
        }
    },

    // Mettre à jour les documents (Côté prof)
    updateDocuments: async (profileId, identityCardUrl, diplomaUrl) => {
        try { m
            const response = await api.put(`/validations/${profileId}`, {
                action: "updateDocuments",
                identityCardUrl,
                diplomaUrl,
            });
            toast.success("Documents mis à jour avec succès.");
            return response.data;
        } catch (error) {
            toast.error("Erreur lors de la mise à jour des documents.");
            throw error;
        }
    },

    // Mettre à jour le statut (Côté prof ou Admin)
    updateStatus: async (profileId, status, adminComment = null) => {
        try {
            const response = await api.put(`/validations/${profileId}`, {
                action: "updateStatus",
                status,
                adminComment,
            });
            toast.success(`Statut mis à jour : ${status}`);
            return response.data;
        } catch (error) {
            toast.error("Erreur lors de la mise à jour du statut.");
            throw error;
        }
    },

    // Mettre à jour l'étape côté prof
    updateStep: async (profileId, step) => {
        try {
            const response = await api.put(`/validations/${profileId}`, {
                action: "updateStep",
                step,
            });
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la mise à jour de l'étape :", error);
            throw error;
        }
    },

    // Valider/Rejeter spécifiquement les documents (Côté Admin)
    adminValidateDocuments: async (profileId, idIsValid, diplomaIsValid, status, adminComment) => {
        try {
            const response = await api.put(`/validations/${profileId}`, {
                action: "adminValidate",
                idIsValid,
                diplomaIsValid,
                status,
                adminComment,
            });
            toast.success("Validation admin enregistrée.");
            return response.data;
        } catch (error) {
            toast.error("Erreur lors de la validation par l'administrateur.");
            throw error;
        }
    },

    // Supprimer une validation
    deleteValidation: async (profileId) => {
        try {
            const response = await api.delete(`/validations/${profileId}`);
            toast.success("Validation supprimée.");
            return response.data;
        } catch (error) {
            toast.error("Erreur lors de la suppression de la validation.");
            throw error;
        }
    }
};