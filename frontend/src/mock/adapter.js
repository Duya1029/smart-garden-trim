import { loadDB, saveDB, nextId } from './db'
import { PASSWORDS } from './seed'

const ok = (data) => ({ code: 200, msg: '操作成功', data })
const fail = (code, msg) => ({ code, msg: msg || '操作失败', data: null })

const wrap = (body, config) =>
  Promise.resolve({
    data: body,
    status: 200,
    statusText: 'OK',
    headers: {},
    config
  })

function parseBody(config) {
  let body = config.data
  if (!body) return {}
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch (e) { body = {} }
  }
  if (body instanceof FormData) return {}
  return body || {}
}

function parseQuery(config) {
  const q = {}
  const url = config.url || ''
  const qs = url.includes('?') ? url.split('?')[1] : ''
  qs.split('&').forEach((kv) => {
    if (!kv) return
    const [k, v] = kv.split('=')
    if (k) q[decodeURIComponent(k)] = decodeURIComponent(v || '')
  })
  if (config.params) Object.assign(q, config.params)
  return q
}

function tokenOf(config) {
  const h = config.headers || {}
  const auth = h.Authorization || h.authorization || ''
  return String(auth).replace(/^Bearer\s+/i, '')
}

function currentUser(config) {
  const db = loadDB()
  const token = tokenOf(config)
  const m = /^demo-(\d+)$/.exec(token || '')
  if (!m) return null
  const id = Number(m[1])
  return db.users.find((u) => u.id === id) || null
}

function userInfo(u) {
  return {
    token: null,
    userId: u.id,
    username: u.username,
    realName: u.realName,
    role: u.role,
    phone: u.phone,
    avatar: u.avatar,
    deptId: u.deptId,
    deptName: u.deptName,
    clientId: u.clientId,
    clientName: u.clientName
  }
}

function paginate(list, query) {
  const pageNum = Number(query.pageNum) || 1
  const pageSize = Number(query.pageSize) || 10
  const sorted = [...list].sort((a, b) => (b.id || 0) - (a.id || 0))
  const start = (pageNum - 1) * pageSize
  return { total: sorted.length, list: sorted.slice(start, start + pageSize) }
}

function todayStr() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function monthKey(dateStr) {
  return String(dateStr || '').slice(0, 7)
}
function dayKey(dateStr) {
  return String(dateStr || '').slice(0, 10)
}

function isMatch(pattern, path) {
  const re = new RegExp('^' + pattern.replace(/:[^/]+/g, '([^/]+)') + '$')
  return re.exec(path)
}

export function mockAdapter(config) {
  const db = loadDB()
  const full = (config.url || '').replace(/^https?:\/\/[^/]+/i, '')
  const path = full.split('?')[0].replace(/^\/api/, '')
  const method = (config.method || 'get').toLowerCase()
  const query = parseQuery(config)
  const body = parseBody(config)

  let result

  // ---------------- AUTH ----------------
  if (path === '/auth/login' && method === 'post') {
    const u = db.users.find((x) => x.username === body.username)
    if (!u || PASSWORDS[u.username] !== body.password) {
      return wrap(fail(500, '用户名或密码错误'), config)
    }
    const info = userInfo(u)
    info.token = `demo-${u.id}`
    result = ok(info)
  } else if (path === '/auth/info' && method === 'get') {
    const u = currentUser(config)
    if (!u) return wrap(fail(401, '未登录'), config)
    result = ok(userInfo(u))
  } else if (path === '/auth/logout' && method === 'post') {
    result = ok(null)
  } else if (path === '/auth/password' && method === 'post') {
    const u = currentUser(config)
    if (!u) return wrap(fail(401, '未登录'), config)
    if (PASSWORDS[u.username] && body.oldPassword && PASSWORDS[u.username] !== body.oldPassword) {
      return wrap(fail(500, '原密码不正确'), config)
    }
    if (body.newPassword) PASSWORDS[u.username] = body.newPassword
    result = ok(null)

  // ---------------- USERS ----------------
  } else if (path === '/users/page' && method === 'get') {
    let list = db.users
    if (query.role) list = list.filter((u) => u.role === query.role)
    if (query.deptId) list = list.filter((u) => Number(u.deptId) === Number(query.deptId))
    if (query.username) list = list.filter((u) => u.username.includes(query.username))
    result = ok(paginate(list, query))
  } else if (path === '/users/clients' && method === 'get') {
    result = ok(db.users.filter((u) => u.role === 'CLIENT'))
  } else if (method === 'get' && isMatch('/users/:id', path)) {
    const id = Number(isMatch('/users/:id', path)[1])
    result = ok(db.users.find((u) => u.id === id) || null)
  } else if (path === '/users' && method === 'post') {
    const u = {
      id: nextId(db, 'user'),
      username: body.username || `user${Date.now()}`,
      realName: body.realName || body.username,
      role: body.role || 'WORKER',
      phone: body.phone || '',
      email: body.email || '',
      avatar: null,
      deptId: body.deptId || null,
      deptName: body.deptName || (db.depts.find((d) => d.id === Number(body.deptId))?.deptName),
      clientId: body.clientId || null,
      clientName: body.clientName || null,
      status: 1,
      createTime: todayStr()
    }
    PASSWORDS[u.username] = body.password || '123456'
    db.users.push(u)
    saveDB(db)
    result = ok(u)
  } else if (path === '/users' && method === 'put') {
    const u = db.users.find((x) => x.id === Number(body.id))
    if (u) {
      Object.assign(u, body)
      if (body.deptId) u.deptName = db.depts.find((d) => d.id === Number(body.deptId))?.deptName || u.deptName
      if (body.password) PASSWORDS[u.username] = body.password
      saveDB(db)
    }
    result = ok(u || null)
  } else if (method === 'delete' && isMatch('/users/:id', path)) {
    const id = Number(isMatch('/users/:id', path)[1])
    db.users = db.users.filter((u) => u.id !== id)
    saveDB(db)
    result = ok(null)

  // ---------------- DEPTS ----------------
  } else if (path === '/depts/tree' && method === 'get') {
    result = ok(db.deptTree)
  } else if (path === '/depts/list' && method === 'get') {
    result = ok(db.depts)
  } else if (method === 'get' && isMatch('/depts/:id', path)) {
    const id = Number(isMatch('/depts/:id', path)[1])
    result = ok(db.depts.find((d) => d.id === id) || null)
  } else if (path === '/depts' && method === 'post') {
    const d = { id: nextId(db, 'dept'), parentId: body.parentId || 0, deptName: body.deptName, deptType: body.deptType || 'DEPT', leader: body.leader || '', phone: body.phone || '', sort: body.sort || 1, status: 1 }
    db.depts.push(d)
    saveDB(db)
    result = ok(d)
  } else if (path === '/depts' && method === 'put') {
    const d = db.depts.find((x) => x.id === Number(body.id))
    if (d) { Object.assign(d, body); saveDB(db) }
    result = ok(d || null)
  } else if (method === 'delete' && isMatch('/depts/:id', path)) {
    const id = Number(isMatch('/depts/:id', path)[1])
    db.depts = db.depts.filter((d) => d.id !== id)
    saveDB(db)
    result = ok(null)

  // ---------------- CLIENTS ----------------
  } else if (path === '/clients/page' && method === 'get') {
    let list = db.clients
    if (query.clientName) list = list.filter((c) => c.clientName.includes(query.clientName))
    result = ok(paginate(list, query))
  } else if (method === 'get' && isMatch('/clients/:id', path)) {
    const id = Number(isMatch('/clients/:id', path)[1])
    result = ok(db.clients.find((c) => c.id === id) || null)
  } else if (path === '/clients' && method === 'post') {
    const c = { id: nextId(db, 'client'), clientName: body.clientName, contactName: body.contactName || '', contactPhone: body.contactPhone || '', address: body.address || '', userId: body.userId || null, status: 1, createTime: todayStr() }
    db.clients.push(c)
    saveDB(db)
    result = ok(c)
  } else if (path === '/clients' && method === 'put') {
    const c = db.clients.find((x) => x.id === Number(body.id))
    if (c) { Object.assign(c, body); saveDB(db) }
    result = ok(c || null)
  } else if (method === 'delete' && isMatch('/clients/:id', path)) {
    const id = Number(isMatch('/clients/:id', path)[1])
    db.clients = db.clients.filter((c) => c.id !== id)
    saveDB(db)
    result = ok(null)

  // ---------------- TREES ----------------
  } else if (path === '/trees/page' && method === 'get') {
    let list = db.trees
    if (query.species) list = list.filter((t) => t.species.includes(query.species))
    if (query.area) list = list.filter((t) => t.area.includes(query.area))
    if (query.healthStatus) list = list.filter((t) => t.healthStatus === query.healthStatus)
    if (query.clientId) list = list.filter((t) => Number(t.clientId) === Number(query.clientId))
    result = ok(paginate(list, query))
  } else if (path === '/trees/my' && method === 'get') {
    const u = currentUser(config)
    const list = u && u.role === 'CLIENT' ? db.trees.filter((t) => Number(t.clientId) === Number(u.clientId)) : []
    result = ok([...list].sort((a, b) => b.id - a.id))
  } else if (method === 'get' && isMatch('/trees/:id/archive', path)) {
    const id = Number(isMatch('/trees/:id/archive', path)[1])
    const tree = db.trees.find((t) => t.id === id) || null
    const records = db.records.filter((r) => r.treeId === id).sort((a, b) => b.id - a.id)
    const map = {}
    records.forEach((r) => {
      const k = monthKey(r.actualTrimTime)
      if (!map[k]) map[k] = { scores: [] }
      if (r.score != null) map[k].scores.push(r.score)
    })
    const scoreTrend = Object.keys(map).sort().map((k) => ({
      month: k,
      avgScore: Number((map[k].scores.reduce((s, v) => s + v, 0) / (map[k].scores.length || 1)).toFixed(1))
    }))
    result = ok({ tree, records, scoreTrend })
  } else if (method === 'get' && isMatch('/trees/:id', path)) {
    const id = Number(isMatch('/trees/:id', path)[1])
    result = ok(db.trees.find((t) => t.id === id) || null)
  } else if (path === '/trees' && method === 'post') {
    const id = nextId(db, 'tree')
    const client = db.clients.find((c) => c.id === Number(body.clientId))
    const dept = db.depts.find((d) => d.id === Number(body.deptId))
    const t = {
      id, treeCode: `TREE-2026${String(id).padStart(4, '0')}`,
      species: body.species, variety: body.variety || body.species,
      area: body.area || '', location: body.location || '',
      longitude: body.longitude, latitude: body.latitude,
      treeAge: body.treeAge, plantTime: body.plantTime,
      height: body.height, crownDiameter: body.crownDiameter,
      healthStatus: body.healthStatus || 'HEALTHY',
      clientId: body.clientId, clientName: client?.clientName || null,
      deptId: body.deptId, deptName: dept?.deptName || null,
      imageUrl: body.imageUrl || null,
      lastTrimTime: null, trimCount: 0, remark: body.remark || null,
      createTime: todayStr()
    }
    db.trees.push(t)
    saveDB(db)
    result = ok(t)
  } else if (path === '/trees' && method === 'put') {
    const t = db.trees.find((x) => x.id === Number(body.id))
    if (t) {
      Object.assign(t, body)
      if (body.clientId) t.clientName = db.clients.find((c) => c.id === Number(body.clientId))?.clientName || t.clientName
      if (body.deptId) t.deptName = db.depts.find((d) => d.id === Number(body.deptId))?.deptName || t.deptName
      saveDB(db)
    }
    result = ok(t || null)
  } else if (method === 'delete' && isMatch('/trees/:id', path)) {
    const id = Number(isMatch('/trees/:id', path)[1])
    db.trees = db.trees.filter((t) => t.id !== id)
    saveDB(db)
    result = ok(null)

  // ---------------- TRIM REQUESTS ----------------
  } else if (path === '/trim-requests/page' && method === 'get') {
    let list = db.requests
    if (query.status) list = list.filter((r) => r.status === query.status)
    if (query.clientId) list = list.filter((r) => Number(r.clientId) === Number(query.clientId))
    result = ok(paginate(list, query))
  } else if (path === '/trim-requests/my' && method === 'get') {
    const u = currentUser(config)
    const list = u && u.role === 'CLIENT' ? db.requests.filter((r) => Number(r.clientId) === Number(u.clientId)) : []
    result = ok([...list].sort((a, b) => b.id - a.id))
  } else if (method === 'get' && isMatch('/trim-requests/:id', path)) {
    const id = Number(isMatch('/trim-requests/:id', path)[1])
    result = ok(db.requests.find((r) => r.id === id) || null)
  } else if (path === '/trim-requests' && method === 'post') {
    const u = currentUser(config)
    const tree = db.trees.find((t) => t.id === Number(body.treeId))
    const id = nextId(db, 'request')
    const r = {
      id, requestNo: `TR${todayStr().slice(0, 10).replace(/-/g, '')}${String(id).padStart(4, '0')}`,
      treeId: body.treeId, treeCode: tree?.treeCode, species: tree?.species,
      clientId: u?.clientId || body.clientId, clientName: u?.clientName || body.clientName,
      appointTime: body.appointTime, location: body.location || tree?.location,
      trimType: body.trimType, remark: body.remark || '',
      status: 'PENDING', auditRemark: null, createTime: todayStr()
    }
    db.requests.push(r)
    saveDB(db)
    result = ok(r)
  } else if (method === 'put' && isMatch('/trim-requests/:id/audit', path)) {
    const id = Number(isMatch('/trim-requests/:id/audit', path)[1])
    const r = db.requests.find((x) => x.id === id)
    if (r) {
      r.status = 'AUDITED'
      r.auditRemark = body.auditRemark || r.auditRemark
      // 派单：生成任务
      const taskId = nextId(db, 'task')
      const tree = db.trees.find((t) => t.id === r.treeId)
      const worker = db.users.find((u) => u.id === Number(body.workerId))
      db.tasks.push({
        id: taskId, taskNo: `TK${todayStr().slice(0, 10).replace(/-/g, '')}${String(taskId).padStart(4, '0')}`,
        requestId: r.id, treeId: r.treeId, treeCode: r.treeCode, species: r.species,
        area: tree?.area, location: r.location,
        workerId: body.workerId, workerName: worker?.realName,
        clientId: r.clientId, clientName: r.clientName,
        trimType: r.trimType, planTime: body.planTime || r.appointTime, finishTime: null,
        status: 'PENDING', priority: body.priority || 1,
        description: body.description || r.remark, createTime: todayStr(), record: null
      })
      saveDB(db)
    }
    result = ok(r || null)
  } else if (method === 'put' && isMatch('/trim-requests/:id/cancel', path)) {
    const id = Number(isMatch('/trim-requests/:id/cancel', path)[1])
    const r = db.requests.find((x) => x.id === id)
    if (r) { r.status = 'CANCELLED'; saveDB(db) }
    result = ok(r || null)
  } else if (method === 'delete' && isMatch('/trim-requests/:id', path)) {
    const id = Number(isMatch('/trim-requests/:id', path)[1])
    db.requests = db.requests.filter((r) => r.id !== id)
    saveDB(db)
    result = ok(null)

  // ---------------- TRIM TASKS ----------------
  } else if (path === '/trim-tasks/page' && method === 'get') {
    let list = db.tasks
    if (query.status) list = list.filter((t) => t.status === query.status)
    if (query.workerId) list = list.filter((t) => Number(t.workerId) === Number(query.workerId))
    result = ok(paginate(list, query))
  } else if (path === '/trim-tasks/my' && method === 'get') {
    const u = currentUser(config)
    const list = u && u.role === 'WORKER' ? db.tasks.filter((t) => Number(t.workerId) === Number(u.id)) : []
    result = ok([...list].sort((a, b) => b.id - a.id))
  } else if (method === 'get' && isMatch('/trim-tasks/:id', path)) {
    const id = Number(isMatch('/trim-tasks/:id', path)[1])
    const task = db.tasks.find((t) => t.id === id) || null
    if (task && !task.record) {
      const rec = db.records.find((r) => r.taskId === id)
      if (rec) task.record = rec
    }
    result = ok(task)
  } else if (path === '/trim-tasks' && method === 'post') {
    const id = nextId(db, 'task')
    const tree = db.trees.find((t) => t.id === Number(body.treeId))
    const worker = db.users.find((u) => u.id === Number(body.workerId))
    const t = {
      id, taskNo: `TK${todayStr().slice(0, 10).replace(/-/g, '')}${String(id).padStart(4, '0')}`,
      requestId: body.requestId || null, treeId: body.treeId, treeCode: tree?.treeCode, species: tree?.species,
      area: tree?.area, location: body.location || tree?.location,
      workerId: body.workerId, workerName: worker?.realName,
      clientId: tree?.clientId, clientName: tree?.clientName,
      trimType: body.trimType, planTime: body.planTime, finishTime: null,
      status: 'PENDING', priority: body.priority || 1,
      description: body.description || '', createTime: todayStr(), record: null
    }
    db.tasks.push(t)
    saveDB(db)
    result = ok(t)
  } else if (method === 'put' && isMatch('/trim-tasks/:id/accept', path)) {
    const id = Number(isMatch('/trim-tasks/:id/accept', path)[1])
    const t = db.tasks.find((x) => x.id === id)
    if (t) { t.status = 'ACCEPTED'; saveDB(db) }
    result = ok(t || null)
  } else if (method === 'put' && isMatch('/trim-tasks/:id/start', path)) {
    const id = Number(isMatch('/trim-tasks/:id/start', path)[1])
    const t = db.tasks.find((x) => x.id === id)
    if (t) { t.status = 'PROCESSING'; saveDB(db) }
    result = ok(t || null)
  } else if (method === 'post' && isMatch('/trim-tasks/:id/submit', path)) {
    const id = Number(isMatch('/trim-tasks/:id/submit', path)[1])
    const t = db.tasks.find((x) => x.id === id)
    if (t) {
      const recId = nextId(db, 'record')
      const rec = {
        id: recId, taskId: id, taskNo: t.taskNo, treeId: t.treeId, treeCode: t.treeCode,
        species: t.species, location: t.location, workerId: t.workerId, workerName: t.workerName,
        clientId: t.clientId, clientName: t.clientName, trimType: t.trimType,
        actualTrimTime: todayStr(), cutBranchCount: body.cutBranchCount || 0,
        keepBranchCount: body.keepBranchCount || 0, workContent: body.workContent || '',
        aiSuggestion: body.aiSuggestion || '', score: null, comment: null, evaluateTime: null,
        status: 'SUBMITTED', images: body.images || [], createTime: todayStr()
      }
      db.records.push(rec)
      t.status = 'SUBMITTED'
      t.record = rec
      saveDB(db)
    }
    result = ok(t || null)
  } else if (method === 'put' && isMatch('/trim-tasks/:id/reassign', path)) {
    const id = Number(isMatch('/trim-tasks/:id/reassign', path)[1])
    const t = db.tasks.find((x) => x.id === id)
    if (t) {
      const w = db.users.find((u) => u.id === Number(body.workerId))
      t.workerId = body.workerId; t.workerName = w?.realName; t.status = 'PENDING'
      saveDB(db)
    }
    result = ok(t || null)
  } else if (method === 'put' && isMatch('/trim-tasks/:id/finish', path)) {
    const id = Number(isMatch('/trim-tasks/:id/finish', path)[1])
    const t = db.tasks.find((x) => x.id === id)
    if (t) {
      t.status = 'DONE'; t.finishTime = todayStr()
      const tree = db.trees.find((x) => x.id === t.treeId)
      if (tree) { tree.lastTrimTime = t.finishTime; tree.trimCount = (tree.trimCount || 0) + 1 }
      saveDB(db)
    }
    result = ok(t || null)
  } else if (method === 'delete' && isMatch('/trim-tasks/:id', path)) {
    const id = Number(isMatch('/trim-tasks/:id', path)[1])
    db.tasks = db.tasks.filter((t) => t.id !== id)
    saveDB(db)
    result = ok(null)

  // ---------------- TRIM RECORDS ----------------
  } else if (path === '/trim-records/page' && method === 'get') {
    let list = db.records
    if (query.status) list = list.filter((r) => r.status === query.status)
    if (query.clientId) list = list.filter((r) => Number(r.clientId) === Number(query.clientId))
    if (query.workerId) list = list.filter((r) => Number(r.workerId) === Number(query.workerId))
    result = ok(paginate(list, query))
  } else if (path === '/trim-records/my' && method === 'get') {
    const u = currentUser(config)
    const list = u && u.role === 'CLIENT' ? db.records.filter((r) => Number(r.clientId) === Number(u.clientId)) : []
    result = ok([...list].sort((a, b) => b.id - a.id))
  } else if (method === 'get' && isMatch('/trim-records/:id', path)) {
    const id = Number(isMatch('/trim-records/:id', path)[1])
    result = ok(db.records.find((r) => r.id === id) || null)
  } else if (method === 'put' && isMatch('/trim-records/:id/evaluate', path)) {
    const id = Number(isMatch('/trim-records/:id/evaluate', path)[1])
    const r = db.records.find((x) => x.id === id)
    if (r) {
      r.score = body.score; r.comment = body.comment; r.evaluateTime = todayStr(); r.status = 'EVALUATED'
      saveDB(db)
    }
    result = ok(r || null)
  } else if (path === '/trim-records/my-trend' && method === 'get') {
    const u = currentUser(config)
    const months = Number(query.months) || 6
    const list = u && u.role === 'CLIENT' ? db.records.filter((r) => Number(r.clientId) === Number(u.clientId)) : []
    const map = {}
    list.forEach((r) => {
      const k = monthKey(r.actualTrimTime)
      if (!map[k]) map[k] = { count: 0, scores: [] }
      map[k].count += 1
      if (r.score != null) map[k].scores.push(r.score)
    })
    const keys = Object.keys(map).sort().slice(-months)
    result = ok(keys.map((k) => ({
      month: k, count: map[k].count,
      avgScore: Number((map[k].scores.reduce((s, v) => s + v, 0) / (map[k].scores.length || 1)).toFixed(1))
    })))

  // ---------------- STAT ----------------
  } else if (path === '/stat/overview' && method === 'get') {
    const taskDone = db.tasks.filter((t) => t.status === 'DONE').length
    const scores = db.records.filter((r) => r.score != null).map((r) => r.score)
    const avgScore = scores.length ? Number((scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(2)) : 0
    result = ok({
      treeTotal: db.trees.length,
      trimmedCount: db.trees.filter((t) => t.lastTrimTime).length,
      taskTotal: db.tasks.length,
      taskDone,
      taskPending: db.tasks.filter((t) => t.status === 'PENDING').length,
      taskProcessing: db.tasks.filter((t) => t.status === 'PROCESSING' || t.status === 'ACCEPTED').length,
      completionRate: db.tasks.length ? Number((taskDone / db.tasks.length * 100).toFixed(1)) : 0,
      avgScore,
      clientTotal: db.clients.length,
      workerTotal: db.users.filter((u) => u.role === 'WORKER').length
    })
  } else if (path === '/stat/area' && method === 'get') {
    const map = {}
    db.trees.forEach((t) => {
      const k = t.area || '未分区'
      if (!map[k]) map[k] = { area: k, treeCount: 0, trimmedCount: 0 }
      map[k].treeCount += 1
      if (t.lastTrimTime) map[k].trimmedCount += 1
    })
    result = ok(Object.values(map))
  } else if (path === '/stat/trend' && method === 'get') {
    const days = Number(query.days) || 30
    const arr = []
    const today = new Date()
    const dayMs = 86400000
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today.getTime() - i * dayMs)
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      arr.push({ date: k, count: db.records.filter((r) => dayKey(r.actualTrimTime) === k).length })
    }
    result = ok(arr)
  } else if (path === '/stat/species' && method === 'get') {
    const map = {}
    db.trees.forEach((t) => { map[t.species] = (map[t.species] || 0) + 1 })
    result = ok(Object.keys(map).map((species) => ({ species, count: map[species] })))
  } else if (path === '/stat/worker' && method === 'get') {
    result = ok(db.users.filter((u) => u.role === 'WORKER').map((u) => {
      const tasks = db.tasks.filter((t) => t.workerId === u.id)
      const done = tasks.filter((t) => t.status === 'DONE')
      const scores = db.records.filter((r) => r.workerId === u.id && r.score != null).map((r) => r.score)
      return {
        workerId: u.id, workerName: u.realName,
        taskCount: tasks.length,
        trimCount: done.length,
        avgScore: scores.length ? Number((scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(1)) : 0
      }
    }))

  // ---------------- FILES ----------------
  } else if (path === '/files/upload' && method === 'post') {
    const url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=' + encodeURIComponent('pruned tree garden landscape realistic photo') + '&image_size=landscape_4_3'
    result = ok(url)

  // ---------------- AI ----------------
  } else if (path === '/ai/analyze' && method === 'post') {
    const taskId = `ai-${Date.now()}`
    result = ok({
      taskId, status: 'DONE',
      result: {
        treeImage: body.imageUrl || null,
        healthyBranchCount: 14,
        diseasedBranchCount: 4,
        weedBranchCount: 3,
        crossBranchCount: 5,
        suggestion: '识别到病枝 4 根、交叉枝 5 根，建议优先清除病枝并修剪交叉重叠枝，保留健康主枝骨架，剪口涂抹愈合剂。'
      }
    })
  } else if (method === 'get' && isMatch('/ai/result/:taskId', path)) {
    result = ok({
      treeImage: null, healthyBranchCount: 14, diseasedBranchCount: 4, weedBranchCount: 3, crossBranchCount: 5,
      suggestion: '识别到病枝 4 根、交叉枝 5 根，建议优先清除病枝并修剪交叉重叠枝，保留健康主枝骨架。'
    })
  } else if (path === '/ai/suggestion' && method === 'get') {
    const sp = query.species || '该树种'
    result = ok({ suggestion: `针对${sp}的修剪建议：休眠期以整形为主，疏除过密枝、病虫枝与交叉枝，保持树冠通风透光；生长期轻剪摘心，避免重剪影响树势。` })

  // ---------------- FALLBACK ----------------
  } else {
    // 未匹配到的接口返回空成功，避免页面报错
    result = ok(null)
  }

  return wrap(result, config)
}
