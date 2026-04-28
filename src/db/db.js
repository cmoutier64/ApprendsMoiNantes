import {Pool} from 'pg';

/**
 * @module db
 * @description Pool de connexions PostgreSQL partagé par toute l'application.
 * Configuré pour se connecter au service `postgres_db` défini dans docker-compose.
 *
 * @example
 * import pool from '@/db/db';
 * const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
 */
const pool = new Pool({
    user: "postgres",
    password: "postgres",
    host: "postgres_db",
    port: 5432,
    database: "db_apprendsmoi",
})

export default pool;
