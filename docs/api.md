# HopeLog API 仕様書

## ベースURL
`/api`

---

## GET /api/logs  
気分記録の一覧を取得する。

### レスポンス例
[
  {
    "id": 10,
    "mood": 5,
    "sleep_hours": 7,
    "stress": "バイト",
    "memo": "疲れた",
    "created_at": "2026-06-18T10:00:00Z"
  }
]

---

## POST /api/logs  
気分記録を1件追加する。

### リクエスト例
{
  "mood": 7,
  "sleep_hours": 6.5,
  "stress": "学校の課題",
  "memo": "今日は集中できた"
}

### レスポンス例
{
  "status": "ok",
  "id": 11
}

---

## GET /api/analysis/trend  
最近の気分傾向を返す。

### レスポンス例
{
  "average_mood": 6.7,
  "recent_trend": "上昇",
  "message": "最近少しずつ気分が上向いています。"
}
