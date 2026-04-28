import pool from "@/db/db";
import bcrypt from "bcrypt";

/**
 * @module UserDAO
 * @description Couche d'accès aux données pour la table `users` et `user_infos`.
 * Toutes les méthodes exécutent des requêtes SQL paramétrées via le pool PostgreSQL.
 */
export const UserDAO = {
  /**
   * Récupère tous les utilisateurs de la base de données.
   * @returns {Promise<Array>} Liste de tous les utilisateurs.
   */
  getAllUsers: async () => {
    const result = await pool.query("SELECT * FROM users;");
    return result.rows;
  },

  /**
   * Récupère un utilisateur par son identifiant.
   * @param {number} id - L'identifiant de l'utilisateur.
   * @returns {Promise<Object|undefined>} L'utilisateur trouvé, ou `undefined` s'il n'existe pas.
   */
  getUserById: async (id) => {
    const result = await pool.query("SELECT * FROM users WHERE id = $1;", [id]);
    return result.rows[0];
  },

  /**
   * Met à jour les informations d'un utilisateur.
   * @param {Object} user - L'objet utilisateur avec les nouvelles valeurs.
   * @param {number} user.id - L'identifiant de l'utilisateur à modifier.
   * @param {string} user.firstname - Nouveau prénom.
   * @param {string} user.lastname - Nouveau nom de famille.
   * @param {string} user.email - Nouvel email.
   * @param {string} user.role - Nouveau rôle.
   * @returns {Promise<Object|undefined>} L'utilisateur mis à jour.
   */
  updateUser: async (user) => {
    const result = await pool.query("UPDATE users SET firstname = $2, lastname = $3, email = $4, role = $5 WHERE id = $1;", [user.id, user.firstname, user.lastname, user.email, user.role]);
    return result.rows[0];
  },

  /**
   * Supprime un utilisateur par son identifiant.
   * @param {number} id - L'identifiant de l'utilisateur à supprimer.
   * @returns {Promise<Object|undefined>} L'utilisateur supprimé.
   */
  deleteUser: async (id) => {
    const result = await pool.query("DELETE FROM users where id = $1;", [id]);
    return result.rows[0];
  },

  /**
   * Récupère un utilisateur par son adresse email.
   * @param {string} email - L'adresse email à rechercher.
   * @returns {Promise<Object|undefined>} L'utilisateur trouvé, ou `undefined`.
   */
  getUserByEmail: async (email) => {
    const result = await pool.query("SELECT * FROM users WHERE email = $1;", [email]);
    return result.rows[0];
  },

  /**
   * Crée un nouvel utilisateur. Le mot de passe est haché avec bcrypt (10 rounds).
   * @param {Object} param0 - Les données de l'utilisateur.
   * @param {string} param0.email - Adresse email (unique).
   * @param {string} param0.password - Mot de passe en clair (sera haché).
   * @param {string} param0.firstname - Prénom.
   * @param {string} param0.lastname - Nom de famille.
   * @returns {Promise<Object>} L'utilisateur créé.
   */
  createUser: async ({ email, password, firstname, lastname }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("test")
    const result = await pool.query(
      `INSERT INTO users (email, password, firstname, lastname)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [email, hashedPassword, firstname, lastname]
    );
    return result.rows[0];
  },

  /**
   * Crée les informations complémentaires d'un utilisateur dans `user_infos`.
   * @param {Object} param0 - Les informations à enregistrer.
   * @param {string} param0.city - Ville de résidence.
   * @param {string} param0.address - Adresse postale.
   * @param {string} param0.code - Code postal.
   * @param {string} param0.tel - Numéro de téléphone.
   * @param {number} id - L'identifiant de l'utilisateur propriétaire.
   * @returns {Promise<Object>} Les informations créées.
   */
  createUserInfos: async ({ city, address, code, tel }, id) => {
    const result = await pool.query(
      `INSERT INTO user_infos (user_id, city, address, code, tel, parental_pin)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, city || "", address || "", code || "", tel || "", null]
    );
    return result.rows[0];
  },

  /**
   * Vérifie les identifiants de connexion d'un utilisateur.
   * Compare le mot de passe fourni au hash stocké en base via bcrypt.
   * @param {string} email - L'adresse email de l'utilisateur.
   * @param {string} password - Le mot de passe en clair à vérifier.
   * @returns {Promise<Object|null>} L'utilisateur si les identifiants sont corrects, `null` sinon.
   */
  verifyLogin: async (email, password) => {
    const user = await UserDAO.getUserByEmail(email);
    if (!user) return null;

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return null;

    return user;
  },

  /**
   * Récupère les informations complémentaires d'un utilisateur.
   * @param {number} id - L'identifiant de l'utilisateur.
   * @returns {Promise<Object|undefined>} Les infos de l'utilisateur (ville, adresse, PIN parental, etc.).
   */
  getUserInfosById: async (id) => {
    const result = await pool.query("SELECT * FROM user_infos WHERE user_id = $1;", [id]);
    return result.rows[0];
  },

  /**
   * Met à jour les informations complémentaires d'un utilisateur.
   * @param {Object} user - Les nouvelles informations.
   * @param {number} user.user_id - L'identifiant de l'utilisateur.
   * @param {string} user.city - Nouvelle ville.
   * @param {string} user.address - Nouvelle adresse.
   * @param {string} user.code - Nouveau code postal.
   * @param {string} user.tel - Nouveau numéro de téléphone.
   * @param {string|null} user.parental_pin - Nouveau code PIN parental.
   * @returns {Promise<Object|undefined>} Les informations mises à jour.
   */
  updateInfos: async (user) => {
    const result = await pool.query("UPDATE user_infos SET city = $2, address = $3, code = $4 , tel = $5, parental_pin = $6 WHERE user_id = $1;", [user.user_id, user.city, user.address, user.code, user.tel, user.parental_pin]);
    return result.rows[0];
  },

  /**
   * Récupère tous les utilisateurs enrichis de leurs profils et du nombre de profils associés.
   * Utilisé par le tableau de bord administrateur pour la modération des comptes.
   * @returns {Promise<Array>} Liste des utilisateurs avec `profiles` (array), `status`, `created_at`.
   */
  getAllUsersWithProfiles: async () => {
    const result = await pool.query(`
      SELECT
        u.id,
        u.email,
        u.firstname,
        u.lastname,
        u.status,
        u.created_at,
        COALESCE(
          json_agg(
            json_build_object('id', p.id, 'role', p.role, 'firstname', p.firstname, 'level', l.name)
            ORDER BY p.role, p.firstname
          ) FILTER (WHERE p.id IS NOT NULL),
          '[]'
        ) AS profiles
      FROM users u
      LEFT JOIN profiles p ON p.owner_id = u.id
      LEFT JOIN levels l ON p.level_id = l.id
      GROUP BY u.id
      ORDER BY u.created_at DESC;
    `);
    return result.rows;
  },

  /**
   * Met à jour le statut de compte d'un utilisateur (modération admin).
   * @param {number} id - L'identifiant de l'utilisateur.
   * @param {'ACTIF'|'SUSPENDU'|'EN_ATTENTE'} status - Le nouveau statut.
   * @returns {Promise<Object>} L'utilisateur avec le statut mis à jour.
   */
  updateStatus: async (id, status) => {
    const result = await pool.query(
      `UPDATE users SET status = $2 WHERE id = $1 RETURNING id, email, firstname, lastname, status, created_at;`,
      [id, status]
    );
    return result.rows[0];
  },
};
