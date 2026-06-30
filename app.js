// .env を読み込む
require("dotenv").config();

// 必要なモジュールを読み込む
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static('public'));

// PostgreSQL 接続設定（dotenv 版）
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

app.get('/', (req, res) =>{
    res.send('トップページです');
});

// ------------------------------
// GET /api/logs（一覧取得）
// ------------------------------
app.get("/api/logs", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM logs ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /api/logs error:", err);
    res.status(500).json({ error: "Failed to fetch logs" });
  }
});

// ------------------------------
// POST /api/logs（1件追加）
// ------------------------------
app.post("/api/logs", async (req, res) => {
  const { mood, sleep_hours, stress, memo } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO logs (mood, sleep_hours, stress, memo)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [mood, sleep_hours, stress, memo]
    );

    res.json({ status: "ok", id: result.rows[0].id });
  } catch (err) {
    console.error("POST /api/logs error:", err);
    res.status(500).json({ error: "Failed to add log" });
  }
});

// ------------------------------
// GET /api/analysis/trend（傾向分析）
// ------------------------------
app.get("/api/analysis/trend", async (req, res) => {
  try {
    const avgResult = await pool.query(
      "SELECT AVG(mood) AS avg_mood FROM logs"
    );

    const averageMood = Number(avgResult.rows[0].avg_mood || 0).toFixed(1);

    const recent = await pool.query(
      "SELECT mood FROM logs ORDER BY created_at DESC LIMIT 5"
    );

    let trend = "変化なし";
    if (recent.rows.length >= 2) {
      const first = recent.rows[recent.rows.length - 1].mood;
      const last = recent.rows[0].mood;

      if (last > first) trend = "上昇";
      else if (last < first) trend = "下降";
    }

    const message =
      trend === "上昇"
        ? "最近少しずつ気分が上向いています。"
        : trend === "下降"
        ? "最近気分が落ち気味です。無理しないでくださいね。"
        : "大きな変化はありません。";

    res.json({
      average_mood: Number(averageMood),
      recent_trend: trend,
      message: message,
    });
  } catch (err) {
    console.error("GET /api/analysis/trend error:", err);
    res.status(500).json({ error: "Failed to analyze trend" });
  }
});

// ------------------------------
// サーバー起動
// ------------------------------
app.listen(3000, () => {
  console.log("HopeLog backend running on http://localhost:3000");
});
