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

  // Vérifier connexion existante (GET login)
  fetchLogin: async () => {
    try {
      const { data } = await api.get("/users/login");
      toast.success("Connexion récupérée !");
      return data.user;
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la récupération de la connexion");
      return null;
    }
  },
};
