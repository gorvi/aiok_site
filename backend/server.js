import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query, execute, getPageParams, ping } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// 统一响应封装
function ok(data = null, message = 'ok') {
  return { code: 0, message, data };
}

function err(message = 'error', code = 1) {
  return { code, message, data: null };
}

// 健康检查
app.get('/api/health', (req, res) => {
  res.json(ok({ time: new Date().toISOString() }));
});

// 数据库健康检查
app.get('/api/health/db', async (req, res) => {
  try {
    await ping();
    res.json(ok({ db: 'up' }));
  } catch (e) {
    res.status(500).json(err('db down'));
  }
});

// 分类列表（占位）
app.get('/api/categories', async (req, res) => {
  try {
    const rows = await query('SELECT id, name, icon, sort_order FROM categories ORDER BY sort_order DESC, id ASC');
    res.json(ok(rows));
  } catch (e) {
    res.status(500).json(err('failed to list categories'));
  }
});

// 游戏查询（占位）
app.get('/api/games', async (req, res) => {
  try {
    const { page, pageSize, offset } = getPageParams(req.query);
    const { keyword, categoryId, isFeatured } = req.query;

    const where = [];
    const params = [];
    if (keyword) {
      where.push('(title LIKE ? OR description LIKE ?)');
      params.push(`%${keyword}%`, `%${keyword}%`);
    }
    if (categoryId) {
      where.push('category_id = ?');
      params.push(Number(categoryId));
    }
    if (isFeatured === 'true') {
      where.push('is_featured = 1');
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const listSql = `SELECT id, title, thumbnail, category_id, play_count, is_featured, created_at
                     FROM games ${whereSql}
                     ORDER BY created_at DESC, id DESC
                     LIMIT ? OFFSET ?`;
    const totalSql = `SELECT COUNT(1) AS cnt FROM games ${whereSql}`;

    const list = await query(listSql, [...params, pageSize, offset]);
    const totalRows = await query(totalSql, params);
    const total = totalRows[0]?.cnt || 0;
    res.json(ok({ list, page, pageSize, total }));
  } catch (e) {
    res.status(500).json(err('failed to list games'));
  }
});

// 游戏详情（占位）
app.get('/api/games/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const rows = await query('SELECT * FROM games WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json(err('not found', 404));
    res.json(ok(rows[0]));
  } catch (e) {
    res.status(500).json(err('failed to get game detail'));
  }
});

// 播放计数自增
app.post('/api/games/:id/play', async (req, res) => {
  try {
    const id = Number(req.params.id);
    await execute('UPDATE games SET play_count = play_count + 1 WHERE id = ?', [id]);
    res.json(ok({ id }));
  } catch (e) {
    res.status(500).json(err('failed to increase play count'));
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`AIOK backend running at http://localhost:${PORT}`);
});


