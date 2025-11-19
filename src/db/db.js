import {Pool} from 'pg';

const pool = new Pool({
    user: "postgres",
    password: "postgres",
    host: "postgres_db",
    port: 5432,
    database: "db_apprendsmoi",
})

export default pool;