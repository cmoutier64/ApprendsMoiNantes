import toast from "react-hot-toast";
import { validationService } from "./ValidationService";
import api from "@/app/api/api";

/**
 * @module userService
 * @description Service frontend pour la gestion des utilisateurs et de l'authentification.
 * Toutes les méthodes communiquent avec l'API REST via l'instance Axios centralisée
 * et affichent des notifications toast en cas de succès ou d'erreur.
 */
export const userService = {
  /**
   * Récupère la liste de tous les utilisateurs.
   * @returns {Promise<Array|null>} Liste des utilisateurs, ou `null` en cas d'erreur.
   */
  fetchAllUsers: async () => {
    try {
      const { data } = await api.get("/users");
      return data;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  /**
   * Récupère un utilisateur par son adresse email.
   * @param {string} email - L'adresse email à rechercher.
   * @returns {Promise<Object|null>} L'utilisateur trouvé, ou `null` en cas d'erreur.
   */
  fetchUserByEmail: async (email) => {
    try {
      const { data } = await api.get(`/users/${email}`);
      return data;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  /**
   * Récupère un utilisateur par son identifiant.
   * @param {number} id - L'identifiant de l'utilisateur.
   * @returns {Promise<Object|null>} L'utilisateur trouvé, ou `null` en cas d'erreur.
   */
  fetchUserById: async (id) => {
    try {
      const { data } = await api.get(`/users/${id}`);
      return data;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  /**
   * Met à jour les informations d'un utilisateur et rafraîchit le cookie de session.
   * @param {number} id - L'identifiant de l'utilisateur.
   * @param {Object} newUser - Les nouvelles données de l'utilisateur.
   * @returns {Promise<Object|null>} Les données mises à jour, ou `null` en cas d'erreur.
   */
  updateUserById: async (id, newUser) => {
    try {
      const { data, status } = await api.put(`/users/${id}`, newUser);

      if (status === 201) {
        toast.success("User modifié avec succès !");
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
   * Effectue la pré-connexion : vérifie les identifiants et retourne les profils disponibles.
   * Première étape du flux de connexion à deux étapes (avant le choix du profil).
   * @param {string} email - L'adresse email de l'utilisateur.
   * @param {string} password - Le mot de passe en clair.
   * @returns {Promise<Object|null>} L'utilisateur avec ses profils, ou `null` si les identifiants sont incorrects.
   */
  preLogin: async (email, password) => {
    try {
      const { data, status } = await api.post("/users/pre-login", { email, password });

      if (status === 200) {
        return data;
      } else {
        toast.error(data.error || "Identifiants incorrects");
        return null;
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        toast.error("Email ou mot de passe incorrect");
      } else {
        toast.error("Erreur serveur lors de la pré-connexion");
      }
      return null;
    }
  },

  /**
   * Connecte l'utilisateur avec un profil sélectionné.
   * L'API crée le cookie `authToken` (base64 JSON) côté serveur.
   * @param {Object} loginUser - Les données de connexion incluant `id`, `profile_id` et `role`.
   * @returns {Promise<Object|null>} L'utilisateur connecté, ou `null` en cas d'erreur.
   */
  login: async (loginUser) => {
    try {
      const { data, status } = await api.post("/users/login", loginUser);
      if (status === 200) {
        toast.success("Connecté !");
        return data.user || data;
      } else {
        toast.error(data.error || "Erreur lors de la connexion");
        return null;
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la connexion");
      return null;
    }
  },

  /**
   * Crée un compte utilisateur avec son profil initial, puis connecte automatiquement.
   * Si le rôle est `PROFESSOR`, initialise également l'entrée de validation de certification
   * et redirige vers le wizard de certification.
   * @param {Object} user - Les données du nouvel utilisateur.
   * @param {string} user.email - Adresse email.
   * @param {string} user.password - Mot de passe.
   * @param {string} user.repeatPassord - Confirmation du mot de passe (vérification côté client).
   * @param {string} user.role - Rôle du profil principal (`PARENT` ou `PROFESSOR`).
   * @returns {Promise<void>}
   */
  signup: async (user) => {
    try {
      if (user.password == user.repeatPassord) {
        toast.error(data.error || "Mot de passes non identiques");
        return null;
      }


      const { data, status } = await api.post("/users", { ...user });
      console.log('test', data)
      if (status === 201) {
        toast.success("Compte créé !");
        await userService.login({
          id: data.newUser.id,
          profile_id: data.newProfile.id,
          role: data.newProfile.role,
          firstname: data.newUser.firstname,
          lastname: data.newUser.lastname,
          email: user.email,
          password: user.password
        });
        if (user.role == 'PROFESSOR') {
          validationService.createValidation(data.newProfile.id);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la création de compte");
      return null;
    }

    if (user.role === 'PROFESSOR') {
      window.location.href = "dashboard/certification";
    }
  },

  /**
   * Déconnecte l'utilisateur en supprimant le cookie `authToken` côté serveur.
   * @returns {Promise<void>}
   */
  logout: async () => {
    try {
      const { data, status } = await api.get("/users/logout");
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la création de compte");
      return null;
    }
  },

  /**
   * Récupère tous les profils (enfants et autres) appartenant à un utilisateur parent.
   * @param {number} id - L'identifiant de l'utilisateur parent.
   * @returns {Promise<Array|null>} Liste des profils, ou `null` en cas d'erreur.
   */
  fetchProfilesByParentId: async (id) => {
    try {
      const { data, status } = await api.get(`/users/${id}/profiles`);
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
   * Ajoute un profil enfant (rôle `STUDENT`) à un compte parent.
   * @param {number} id - L'identifiant de l'utilisateur parent.
   * @param {Object} child - Les données du profil enfant (firstname, level_id, etc.).
   * @returns {Promise<Object|null>} Le profil créé, ou `null` en cas d'erreur.
   */
  addChildOnParentId: async (id, child) => {
    try {
      const { data, status } = await api.post(`/users/${id}/profiles`, { ...child, role: 'STUDENT' });
      if (status === 201) {
        toast.success("Enfant ajouté !");
        return data.user || data;
      } else {
        toast.error(data.error || "Erreur lors de l'ajout");
        return null;
      }
    } catch (err) {
      toast.error("Erreur lors de l'ajout");
      return null;
    }
  },

  /**
   * Récupère les informations complémentaires d'un utilisateur (adresse, téléphone, PIN parental).
   * @param {number} id - L'identifiant de l'utilisateur.
   * @returns {Promise<Object|null>} Les informations, ou `null` en cas d'erreur.
   */
  fetchUserInfosById: async (id) => {
    try {
      const { data, status } = await api.get(`/users/${id}/infos`);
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
   * Crée les informations complémentaires d'un utilisateur.
   * @param {number} id - L'identifiant de l'utilisateur.
   * @param {Object} infos - Les informations à créer (ville, adresse, code postal, téléphone).
   * @returns {Promise<Object|null>} Les informations créées, ou `null` en cas d'erreur.
   */
  addUserInfosById: async (id, infos) => {
    try {
      const { data, status } = await api.post(`/users/${id}/infos`, infos);

      if (status === 200) {
        toast.success("Infos ajoutées avec succès !");
        return data;
      } else {
        toast.error(data.error || "Erreur lors de l'ajout");
        return null;
      }
    } catch (err) {
      toast.error("Erreur serveur lors de l'ajout");
      return null;
    }
  },

  /**
   * Met à jour les informations complémentaires d'un utilisateur.
   * @param {number} id - L'identifiant de l'utilisateur.
   * @param {Object} infos - Les nouvelles informations.
   * @returns {Promise<Object|null>} Les informations mises à jour, ou `null` en cas d'erreur.
   */
  updateUserInfosById: async (id, infos) => {
    try {
      const { data, status } = await api.put(`/users/${id}/infos`, infos);

      if (status === 200) {
        toast.success("Infos modifiées avec succès !");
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
   * Ajoute les matières enseignées à un profil professeur.
   * @param {number} id - L'identifiant de l'utilisateur.
   * @param {Object} infos - Les données des matières à ajouter.
   * @returns {Promise<Object|null>} Les données ajoutées, ou `null` en cas d'erreur.
   */
  addProfessorSubjectById: async (id, infos) => {
    try {
      const { data, status } = await api.post(`/users/${id}/infos`, infos);

      if (status === 200) {
        toast.success("Matières enseignées ajoutées avec succès !");
        return data;
      } else {
        toast.error(data.error || "Erreur lors de l'ajout");
        return null;
      }
    } catch (err) {
      toast.error("Erreur serveur lors de l'ajout");
      return null;
    }
  },

  /**
   * Récupère tous les utilisateurs enrichis de leurs profils.
   * Réservé à l'usage du tableau de bord administrateur.
   * @returns {Promise<Array|null>} Liste des utilisateurs avec leurs profils, ou `null` en cas d'erreur.
   */
  fetchAllUsersWithProfiles: async () => {
    try {
      const { data } = await api.get("/users?withProfiles=true");
      return data;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  /**
   * Met à jour le statut de compte d'un utilisateur (action de modération admin).
   * @param {number} id - L'identifiant de l'utilisateur.
   * @param {'ACTIF'|'SUSPENDU'|'EN_ATTENTE'} status - Le nouveau statut.
   * @returns {Promise<Object|null>} L'utilisateur mis à jour, ou `null` en cas d'erreur.
   */
  updateUserStatus: async (id, status) => {
    try {
      const { data, status: httpStatus } = await api.patch(`/users/${id}/status`, { status });
      if (httpStatus === 200) return data;
      return null;
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la mise à jour du statut");
      return null;
    }
  },

  /**
   * Vérifie le code PIN parental saisi par l'utilisateur en le comparant à celui stocké en base.
   * Utilisé pour protéger l'accès à la gestion des profils enfants.
   * @param {number} id - L'identifiant de l'utilisateur parent.
   * @param {string} parentalPin - Le code PIN saisi par l'utilisateur.
   * @returns {Promise<boolean|null>} `true` si le PIN est correct, `false` s'il est incorrect, `null` en cas d'erreur serveur.
   */
  verifyParentalPin: async (id, parentalPin) => {
    try {
      const { data } = await api.get(`/users/${id}/infos`);

      if (data.parental_pin == parentalPin)
        return true

      toast.error("Réessayez : votre code pin est incorrect");
      return false

    } catch (err) {
      toast.error("Erreur serveur lors de la recuperation des infos");
      return null;
    }
  },
};
