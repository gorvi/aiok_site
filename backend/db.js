import mysql from 'mysql2/promise';

const MAX_PAGE_SIZE = 50;

function getEnv(name, fallback = '') {
  return process.env[name] && process.env[name].trim() !== ''
    ? process.env[name]
    : fallback;
}

const pool = mysql.createPool({
  host: getEnv('MYSQL_HOST', '127.0.0.1'),
  port: Number(getEnv('MYSQL_PORT', '3306')),
  user: getEnv('MYSQL_USER', ''),
  password: getEnv('MYSQL_PASSWORD', ''),
  database: getEnv('MYSQL_DATABASE', ''),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
});

export function getPageParams(query) {
  const page = Math.max(1, Number(query.page || 1));
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(query.pageSize || 10)));
  const offset = (page - 1) * pageSize;
  return { page, pageSize, offset };
}

export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function execute(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result;
}

export async function ping() {
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
  return true;
}

export default pool;


