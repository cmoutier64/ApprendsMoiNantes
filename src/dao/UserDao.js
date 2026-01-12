import pool from "@/db/db";
import bcrypt from "bcrypt";

export const UserDAO = {
  // Récupère tous les utilisateurs
  getAllUsers: async () => {
    const result = await pool.query("SELECT * FROM users;");
    return result.rows;
  },

  // Récupère un utilisateur par ID
  getUserById: async (id) => {
    const result = await pool.query("SELECT * FROM users WHERE id = $1;", [id]);
    return result.rows[0];
  },

  // Modifie un utilisateur par ID
  updateUser: async (user) => {
    const result = await pool.query("UPDATE users SET firstname = $2, lastname = $3, email = $4, role = $5 WHERE id = $1;", [user.id, user.firstname, user.lastname, user.email, user.role]);
    return result.rows[0];
  },

  // Supprime un utilisateur par ID
  deleteUser: async (id) => {
    const result = await pool.query("DELETE FROM users where id = $1;", [id]);
    return result.rows[0];
  },

  // Récupère un utilisateur par email
  getUserByEmail: async (email) => {
    const result = await pool.query("SELECT * FROM users WHERE email = $1;", [email]);
    return result.rows[0];
  },

  // Crée un utilisateur
  createUser: async ({ email, password, firstname, lastname, role }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (email, password, firstname, lastname, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [email, hashedPassword, firstname, lastname, role]
    );
    return result.rows[0];
  },

  // Crée des users infos
  createUserInfos: async ({ city, address, code, tel, profile_pic }, id) => {
    const result = await pool.query(
      `INSERT INTO user_infos (user_id, city, address, code, tel, profile_pic)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, city, address, code, tel, profile_pic]
    );
    return result.rows[0];
  },

  // Vérifie login
  verifyLogin: async (email, password) => {
    const user = await UserDAO.getUserByEmail(email);
    if (!user) return null;

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return null;

    return user;
  },

  // Récupère les infos d'un utilisateur par ID
  getUserInfosById : async (id) => {
    const result = await pool.query("SELECT * FROM user_infos WHERE user_id = $1;", [id]);
    return result.rows[0];
  },

  // Modifie les infos d'un utilisateur par ID
  updateInfos: async (user) => {
    const result = await pool.query("UPDATE user_infos SET city = $2, address = $3, code = $4 , tel = $5, profile_pic = $6 WHERE user_id = $1;", [user.user_id, user.city, user.address, user.code, user.tel, user.profile_pic]);
    return result.rows[0];
  },

  // Retourne tous les professeurs
  getProfessors: async () => {
    const result = await pool.query("SELECT * FROM users WHERE role = 'PROFESSEUR';");
    return result.rows;
  },
};
