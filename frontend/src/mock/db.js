import { createSeed } from './seed'

const DB_KEY = 'smart_garden_demo_db_v2'
// 旧版本 key 残留的数据可能字段缺失（如 status 为 null），读取时清理掉
const OLD_KEYS = ['smart_garden_demo_db_v1']

// 归一化：status 只允许 1 / 0，其余（含 null/undefined）按真值转成 1，避免 UI 组件告警
function normalizeStatus(db) {
  const to01 = (v) => (v === 0 || v === '0' || v === false ? 0 : 1)
  ;(db.users || []).forEach((u) => { u.status = to01(u.status) })
  ;(db.clients || []).forEach((c) => { c.status = to01(c.status) })
  ;(db.depts || []).forEach((d) => { d.status = to01(d.status) })
  return db
}

export function loadDB() {
  try { OLD_KEYS.forEach((k) => localStorage.removeItem(k)) } catch (e) {}
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const db = JSON.parse(raw)
      if (db && db.users && db.trees) return normalizeStatus(db)
    }
  } catch (e) {
    // ignore parse error, fall back to seed
  }
  const seed = normalizeStatus(createSeed())
  saveDB(seed)
  return seed
}

export function saveDB(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch (e) {
    // storage full / disabled — ignore
  }
}

export function resetDB() {
  try { localStorage.removeItem(DB_KEY) } catch (e) {}
  return loadDB()
}

export function nextId(db, key) {
  const id = db.seq[key]
  db.seq[key] = id + 1
  return id
}
