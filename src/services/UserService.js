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
        userService.login(user.email, user.password);
      }
    }  catch (err) {
      console.error(err);
      toast.error("Erreur lors de la création de compte");
      return null;
    }
  }
};
