import toast from "react-hot-toast";
import api from "@/app/api/api";

/**
 * @module validationService
 * @description Service frontend pour le processus de certification des professeurs.
 * Gère toutes les étapes du workflow de validation, depuis la création du dossier
 * jusqu'à la décision finale de l'administrateur.
 *
 * Actions disponibles via l'API (`PUT /validations/:profileId`) :
 * - `updateDocuments` : mise à jour des URLs de documents
 * - `updateStatus` : changement de statut
 * - `updateStep` : avancement dans le wizard
 * - `adminValidate` : décision de l'administrateur
 */
export const validationService = {
    /**
     * Récupère la validation associée à un profil professeur.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @returns {Promise<Object>} La validation du profil.
     * @throws {Error} En cas d'erreur réseau ou serveur.
     */
    getValidationByProfileId: async (profileId) => {
        try {
            const response = await api.get(`/validations?profileId=${profileId}`);
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la récupération de la validation :", error);
            throw error;
        }
    },

    /**
     * Récupère toutes les validations, avec un filtre optionnel par statut.
     * Utilisé par le tableau de bord administrateur.
     * @param {string} [statusFilter=""] - Statut à filtrer (ex : `'EN_ATTENTE_DE_VALIDATION'`). Vide = toutes.
     * @returns {Promise<Array>} Liste des validations.
     * @throws {Error} En cas d'erreur réseau ou serveur.
     */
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

    /**
     * Initialise un dossier de validation pour un profil professeur nouvellement créé.
     * Le statut initial est `BROUILLON`. Appelé automatiquement lors de l'inscription d'un professeur.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @returns {Promise<Object>} La validation créée.
     * @throws {Error} En cas d'erreur.
     */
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

    /**
     * Met à jour les URLs des documents justificatifs du professeur (pièce d'identité et/ou diplôme).
     * Appelé après l'upload des fichiers via l'API d'upload.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @param {string|null} identityCardUrl - URL de la pièce d'identité (null si inchangée).
     * @param {string|null} diplomaUrl - URL du diplôme (null si inchangé).
     * @returns {Promise<Object>} La validation mise à jour.
     * @throws {Error} En cas d'erreur.
     */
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

    /**
     * Change le statut de la validation (côté professeur ou administrateur).
     * @param {number} profileId - L'identifiant du profil professeur.
     * @param {string} status - Nouveau statut (`EN_ATTENTE_DE_VALIDATION`, `VALIDE`, `REJETE`, etc.).
     * @param {string|null} [adminComment=null] - Commentaire facultatif de l'administrateur.
     * @returns {Promise<Object>} La validation mise à jour.
     * @throws {Error} En cas d'erreur.
     */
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

    /**
     * Avance ou recule l'étape courante du wizard de certification (1 à 5).
     * @param {number} profileId - L'identifiant du profil professeur.
     * @param {number} step - La nouvelle étape (entre 1 et 5).
     * @returns {Promise<Object>} La validation mise à jour.
     * @throws {Error} En cas d'erreur.
     */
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

    /**
     * Action réservée à l'administrateur : valide ou rejette les documents soumis.
     * Met à jour la validité de chaque document, le statut global et le commentaire admin.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @param {boolean} idIsValid - `true` si la pièce d'identité est acceptée.
     * @param {boolean} diplomaIsValid - `true` si le diplôme est accepté.
     * @param {string} status - Statut résultant (`VALIDE`, `REJETE`, `DOCUMENTS_MANQUANTS`).
     * @param {string} adminComment - Commentaire expliquant la décision.
     * @returns {Promise<Object>} La validation mise à jour.
     * @throws {Error} En cas d'erreur.
     */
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

    /**
     * Supprime le dossier de validation d'un profil professeur.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @returns {Promise<Object>} La validation supprimée.
     * @throws {Error} En cas d'erreur.
     */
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
