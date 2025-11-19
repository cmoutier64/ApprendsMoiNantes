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

  // Vérifie login
  verifyLogin: async (email, password) => {
    const user = await UserDAO.getUserByEmail(email);
    if (!user) return null;

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return null;

    return user;
  }
};
