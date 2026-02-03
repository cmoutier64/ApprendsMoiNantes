import toast from "react-hot-toast";
import api from "@/app/api/api"; // ton api.js centralisé

export const userService = {
  // Récupérer tous les utilisateurs
  fetchAllUsers: async () => {
    try {
      const { data } = await api.get("/users");
      toast.success("Utilisateurs chargés !");
      return data;
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors du chargement des utilisateurs");
      return null;
    }
  },

  // Récupérer un utilisateur par email
  fetchUserByEmail: async (email) => {
    try {
      const { data } = await api.get(`/users/${email}`);
      toast.success("Utilisateur trouvé !");
      return data;
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la recherche de l'utilisateur");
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

  // Login
  login: async (email, password) => {
    try {
      const { data, status } = await api.post("/users/login", { email, password });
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
      console.log(user)
      if (user.password == user.repeatPassord) {
        toast.error(data.error || "Mot de passes non identiques");
        return null;
      }
      console.log(user)
      const { data, status } = await api.post("/users", { ...user });
      if (status === 201) {
        toast.success("Compte créé !");
        await userService.login(user.email, user.password);
      }
    }  catch (err) {
      console.error(err);
      toast.error("Erreur lors de la création de compte");
      return null;
    }
  },

  logout: async () => {
    try {
      const { data, status } = await api.get("/users/logout");
    }  catch (err) {
      console.error(err);
      toast.error("Erreur lors de la création de compte");
      return null;
    }
  },

  fetchChildsByParentId: async (id) => {
    try {
      const { data, status } = await api.get(`/users/${id}/childs`);
      if (status === 200) {
        toast.success("Enfants récupérés !");
        return data;
      } else {
        toast.error(data.error || "Erreur lors de la récupération des enfants");
        return null;
      }
    } catch (err) {
      toast.error("Erreur lors de la récupération des enfants");
      return null;
    }
  },

  addChildOnParentId: async (id, child) => {
    try {
      const { data, status } = await api.post(`/users/${id}/childs`, child);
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

  fetchProfessorSubjectsById: async (id) => {
    try {
      const { data, status } = await api.get(`/users/${id}/subjects`);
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

    // Récupérer tous les professeurs
  fetchAllProfessors: async () => {
    try {
      const { data } = await api.get("/users/professors");
      toast.success("Professeurs chargés !");
      return data;
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors du chargement des professeurs");
      return null;
    }
  },
};
