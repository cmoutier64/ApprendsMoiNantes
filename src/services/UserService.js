import toast from "react-hot-toast";
import { validationService } from "./ValidationService";
import api from "@/app/api/api"; // ton api.js centralisé

export const userService = {
  // Récupérer tous les utilisateurs
  fetchAllUsers: async () => {
    try {
      const { data } = await api.get("/users");
      // toast.success("Utilisateurs chargés !");
      return data;
    } catch (err) {
      console.error(err);
      // toast.error("Erreur lors du chargement des utilisateurs");
      return null;
    }
  },

  // Récupérer un utilisateur par email
  fetchUserByEmail: async (email) => {
    try {
      const { data } = await api.get(`/users/${email}`);
      // toast.success("Utilisateur trouvé !");
      return data;
    } catch (err) {
      console.error(err);
      // toast.error("Erreur lors de la recherche de l'utilisateur");
      return null;
    }
  },

  // Récupérer un utilisateur par id
  fetchUserById: async (id) => {
    try {
      const { data } = await api.get(`/users/${id}`);
      // toast.success("Utilisateur trouvé !");
      return data;
    } catch (err) {
      console.error(err);
      // toast.error("Erreur lors de la recherche de l'utilisateur");
      return null;
    }
  },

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

  // Login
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

  logout: async () => {
    try {
      const { data, status } = await api.get("/users/logout");
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la création de compte");
      return null;
    }
  },

  fetchProfilesByParentId: async (id) => {
    try {
      const { data, status } = await api.get(`/users/${id}/profiles`);
      if (status === 200) {
        // toast.success("Profils récupérés !");
        return data;
      } else {
        // toast.error(data.error || "Erreur lors de la récupération des profils");
        return null;
      }
    } catch (err) {
      // toast.error("Erreur lors de la récupération des profils");
      return null;
    }
  },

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

  fetchUserInfosById: async (id) => {
    try {
      const { data, status } = await api.get(`/users/${id}/infos`);
      if (status === 200) {
        // toast.success("Infos récupérées !");
        return data;
      } else {
        // toast.error(data.error || "Erreur lors de la récupération des infos");
        return null;
      }
    } catch (err) {
      // toast.error("Erreur serveur lors de la récupération des infos");
      return null;
    }
  },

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

  // comparer le bon parentalId VS celui rentré dans le champs de texte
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
