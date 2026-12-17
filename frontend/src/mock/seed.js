// 演示版初始数据（字段名与真实后端完全一致）
// 首次加载时写入 localStorage，之后所有增删改在浏览器本地进行

const IMG = (prompt) =>
  `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=landscape_4_3`

const now = () => new Date()

// 账号（密码均为 123456，仅用于演示登录校验，不随接口暴露）
export const PASSWORDS = {
  admin: '123456',
  worker01: '123456',
  worker02: '123456',
  worker03: '123456',
  worker04: '123456',
  client01: '123456',
  client02: '123456',
  client03: '123456'
}

const users = [
  { id: 1, username: 'admin', realName: '系统管理员', role: 'ADMIN', phone: '13700000001', email: 'admin@smartgarden.com', avatar: null, deptId: 1, deptName: '智慧园林集团', clientId: null, clientName: null, status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 2, username: 'worker01', realName: '张师傅', role: 'WORKER', phone: '13800000001', email: 'zhang@smartgarden.com', avatar: null, deptId: 3, deptName: '城东养护一队', clientId: null, clientName: null, status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 3, username: 'worker02', realName: '李工', role: 'WORKER', phone: '13800000002', email: 'li@smartgarden.com', avatar: null, deptId: 3, deptName: '城东养护一队', clientId: null, clientName: null, status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 4, username: 'worker03', realName: '赵师傅', role: 'WORKER', phone: '13800000003', email: 'zhao@smartgarden.com', avatar: null, deptId: 4, deptName: '城西养护队', clientId: null, clientName: null, status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 5, username: 'worker04', realName: '周师傅', role: 'WORKER', phone: '13800000004', email: 'zhou@smartgarden.com', avatar: null, deptId: 5, deptName: '果园技术服务队', clientId: null, clientName: null, status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 6, username: 'client01', realName: '陈经理', role: 'CLIENT', phone: '13811110001', email: 'chen@demo.com', avatar: null, deptId: null, deptName: null, clientId: 1, clientName: '城东物业管理有限公司', status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 7, username: 'client02', realName: '刘场长', role: 'CLIENT', phone: '13811110002', email: 'liu@demo.com', avatar: null, deptId: null, deptName: null, clientId: 2, clientName: '城南果园种植合作社', status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 8, username: 'client03', realName: '孙主管', role: 'CLIENT', phone: '13811110003', email: 'sun@demo.com', avatar: null, deptId: null, deptName: null, clientId: 3, clientName: '城北物业管理处', status: 1, createTime: '2026-10-20 22:13:04' }
]

const clients = [
  { id: 1, clientName: '城东物业管理有限公司', contactName: '陈经理', contactPhone: '13811110001', address: '城东大道 1 号', userId: 6, status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 2, clientName: '城南果园种植合作社', contactName: '刘场长', contactPhone: '13811110002', address: '城南镇果园路 88 号', userId: 7, status: 1, createTime: '2026-10-20 22:13:04' },
  { id: 3, clientName: '城北物业管理处', contactName: '孙主管', contactPhone: '13811110003', address: '城北新区园林路 6 号', userId: 8, status: 1, createTime: '2026-10-20 22:13:04' }
]

const deptList = [
  { id: 1, parentId: 0, deptName: '智慧园林集团', deptType: 'DEPT', leader: '李总', phone: '13900000000', sort: 1, status: 1 },
  { id: 2, parentId: 1, deptName: '城东养护中心', deptType: 'DEPT', leader: '王主任', phone: '13900000002', sort: 1, status: 1 },
  { id: 3, parentId: 2, deptName: '城东养护一队', deptType: 'FLEET', leader: '张队长', phone: '13900000003', sort: 1, status: 1 },
  { id: 4, parentId: 1, deptName: '城西养护队', deptType: 'FLEET', leader: '赵队长', phone: '13900000004', sort: 2, status: 1 },
  { id: 5, parentId: 1, deptName: '果园技术服务队', deptType: 'FLEET', leader: '周队长', phone: '13900000005', sort: 3, status: 1 }
]

function buildDeptTree() {
  const map = {}
  deptList.forEach((d) => { map[d.id] = { ...d, children: [] } })
  const roots = []
  deptList.forEach((d) => {
    if (d.parentId === 0 || !map[d.parentId]) roots.push(map[d.id])
    else map[d.parentId].children.push(map[d.id])
  })
  return roots
}

// 树木档案（16 棵，覆盖各片区/树种/健康状态）
const treeSpecs = [
  // [species, variety, area, location, lng, lat, age, plant, height, crown, health, clientId, deptId, lastTrim, trimCount, remark, image]
  ['香樟', '大叶樟', '城东片区', '城东大道 128 号绿化带', 116.4200, 39.9000, 12, '2014-03-10', 8.5, 6.2, 'HEALTHY', 1, 3, '2026-09-25 10:10:00', 1, '行道树，注意避让架空线', IMG('camphor tree in urban landscaping, daylight, realistic photo')],
  ['香樟', '小叶樟', '城东片区', '城东大道 210 号人行道', 116.4210, 39.9010, 14, '2012-03-08', 9.2, 7.0, 'HEALTHY', 1, 3, '2026-09-05 10:30:00', 2, null, null],
  ['法桐', '悬铃木', '城东片区', '城南路 56 号人行道', 116.4180, 39.8980, 15, '2011-03-12', 11.5, 8.5, 'SUB_HEALTHY', 1, 3, '2026-09-10 09:40:00', 1, '有枯枝掉落风险', null],
  ['桂花', '金桂', '城东片区', '城东公园北门广场', 116.4160, 39.8960, 8, '2018-04-05', 4.6, 3.8, 'HEALTHY', 1, 3, '2026-09-28 10:00:00', 1, '花前整形', IMG('osmanthus tree in city park with green leaves, realistic photo')],
  ['紫薇', '紫薇', '城东片区', '城东公园东侧步道', 116.4150, 39.8950, 6, '2020-04-10', 3.0, 2.4, 'SICK', 1, 3, null, 0, '叶子发黄，疑似虫害', null],
  ['银杏', '银杏', '城东片区', '城东大道 266 号庭院', 116.4230, 39.9030, 20, '2006-03-20', 12.0, 7.5, 'HEALTHY', 1, 3, null, 0, '古树，轻剪需备案', null],
  ['香樟', '小叶樟', '城西片区', '城西路 66 号绿化带', 116.3880, 39.9120, 13, '2013-03-10', 8.9, 6.5, 'HEALTHY', 1, 4, null, 0, null, null],
  ['法桐', '悬铃木', '城西片区', '城西路 118 号人行道', 116.3894, 39.9134, 16, '2010-03-12', 12.4, 9.1, 'SUB_HEALTHY', 1, 4, '2026-10-05 11:30:00', 1, '需要重剪', IMG('overgrown plane tree with dense canopy on city sidewalk, realistic photo')],
  ['桂花', '丹桂', '城西片区', '城西公园南门', 116.3887, 39.9127, 9, '2017-04-05', 5.1, 4.2, 'HEALTHY', 1, 4, null, 0, null, null],
  ['香樟', '大叶樟', '城南片区', '城南滨河路 30 号', 116.4050, 39.8850, 11, '2015-03-15', 7.8, 5.9, 'HEALTHY', 2, 5, null, 0, null, null],
  ['樱花', '染井吉野', '城南片区', '城南公园樱花园', 116.4060, 39.8860, 7, '2019-03-20', 4.2, 3.5, 'HEALTHY', 2, 5, null, 0, null, IMG('cherry blossom tree in park, realistic photo')],
  ['苹果树', '红富士', '果园基地', '果园基地 A 区 3 行', 116.4200, 39.8800, 9, '2017-03-01', 3.6, 3.1, 'HEALTHY', 2, 5, null, 0, '结果树，以通风透光为主', IMG('apple orchard tree in daylight, realistic photo')],
  ['苹果树', '红富士', '果园基地', '果园基地 A 区 5 行', 116.4207, 39.8807, 9, '2017-03-01', 3.7, 3.2, 'SUB_HEALTHY', 2, 5, '2026-09-20 09:20:00', 1, '内膛枝过密', null],
  ['桃树', '水蜜桃', '果园基地', '果园基地 B 区 2 行', 116.4214, 39.8814, 6, '2020-03-05', 2.8, 2.6, 'HEALTHY', 2, 5, null, 0, '幼树整形', null],
  ['桃树', '水蜜桃', '果园基地', '果园基地 B 区 4 行', 116.4221, 39.8821, 7, '2019-03-08', 3.1, 2.9, 'SICK', 2, 5, null, 0, '流胶病，需清除病枝', null],
  ['银杏', '银杏', '城北片区', '城北新区广场东侧', 116.4064, 39.9214, 17, '2009-03-25', 11.6, 6.4, 'HEALTHY', 3, 4, null, 0, null, IMG('ginkgo tree in city square, realistic photo')],
  ['法桐', '悬铃木', '城北片区', '城北新区园林路 44 号', 116.4057, 39.9207, 13, '2013-03-20', 10.8, 8.2, 'HEALTHY', 3, 4, '2026-09-15 11:00:00', 1, null, null],
  ['香樟', '小叶樟', '城北片区', '城北新区园林路 12 号', 116.4050, 39.9200, 11, '2015-03-18', 7.6, 5.6, 'HEALTHY', 3, 4, null, 0, '希望修剪成球形', null]
]

const trees = treeSpecs.map((s, i) => {
  const id = i + 1
  const client = clients.find((c) => c.id === s[11])
  const dept = deptList.find((d) => d.id === s[12])
  return {
    id,
    treeCode: `TREE-2026${String(id).padStart(4, '0')}`,
    species: s[0], variety: s[1], area: s[2], location: s[3],
    longitude: s[4], latitude: s[5], treeAge: s[6], plantTime: s[7],
    height: s[8], crownDiameter: s[9], healthStatus: s[10],
    clientId: s[11], clientName: client?.clientName || null,
    deptId: s[12], deptName: dept?.deptName || null,
    imageUrl: s[16] || null,
    lastTrimTime: s[13] || null, trimCount: s[14] || 0,
    remark: s[15] || null,
    createTime: '2026-10-20 22:13:04'
  }
})

const tree = (id) => trees.find((t) => t.id === id)

const requests = [
  { id: 1, requestNo: 'TR202609010001', treeId: 2, treeCode: tree(2)?.treeCode, species: tree(2)?.species, clientId: 1, clientName: '城东物业管理有限公司', appointTime: '2026-09-05 09:00:00', location: tree(2)?.location, trimType: '整形修剪', remark: '树冠太密，遮挡路灯', status: 'COMPLETED', auditRemark: '同意，安排城东一队处理', createTime: '2026-09-01 10:20:00' },
  { id: 2, requestNo: 'TR202609020001', treeId: 3, treeCode: tree(3)?.treeCode, species: tree(3)?.species, clientId: 1, clientName: '城东物业管理有限公司', appointTime: '2026-09-10 08:30:00', location: tree(3)?.location, trimType: '枯枝清理', remark: '有枯枝掉落风险', status: 'COMPLETED', auditRemark: '同意', createTime: '2026-09-02 08:40:00' },
  { id: 3, requestNo: 'TR202609150001', treeId: 13, treeCode: tree(13)?.treeCode, species: tree(13)?.species, clientId: 2, clientName: '城南果园种植合作社', appointTime: '2026-09-20 08:00:00', location: tree(13)?.location, trimType: '疏枝', remark: '内膛枝过密影响着色', status: 'COMPLETED', auditRemark: '同意，安排果园队', createTime: '2026-09-15 09:30:00' },
  { id: 4, requestNo: 'TR202609100001', treeId: 18, treeCode: tree(18)?.treeCode, species: tree(18)?.species, clientId: 3, clientName: '城北物业管理处', appointTime: '2026-09-15 09:00:00', location: tree(18)?.location, trimType: '整形修剪', remark: '业主投诉遮挡采光', status: 'COMPLETED', auditRemark: '同意，安排城西队', createTime: '2026-09-10 11:00:00' },
  { id: 5, requestNo: 'TR202610080001', treeId: 5, treeCode: tree(5)?.treeCode, species: tree(5)?.species, clientId: 1, clientName: '城东物业管理有限公司', appointTime: '2026-10-20 09:00:00', location: tree(5)?.location, trimType: '病虫枝清除', remark: '叶子发黄，疑似虫害', status: 'AUDITED', auditRemark: '已审核，安排张师傅处理', createTime: '2026-10-08 09:00:00' },
  { id: 6, requestNo: 'TR202610150001', treeId: 19, treeCode: tree(19)?.treeCode, species: tree(19)?.species, clientId: 3, clientName: '城北物业管理处', appointTime: '2026-10-25 09:30:00', location: tree(19)?.location, trimType: '整形修剪', remark: '希望修剪成球形', status: 'PENDING', auditRemark: null, createTime: '2026-10-15 14:20:00' }
]

const WNAME = (id) => users.find((u) => u.id === id)?.realName || null

const tasks = [
  { id: 1, taskNo: 'TK202609010001', requestId: 1, treeId: 2, treeCode: tree(2)?.treeCode, species: tree(2)?.species, area: tree(2)?.area, location: tree(2)?.location, workerId: 2, workerName: WNAME(2), clientId: 1, clientName: '城东物业管理有限公司', trimType: '整形修剪', planTime: '2026-09-05 09:00:00', finishTime: '2026-09-05 10:30:00', status: 'DONE', priority: 1, description: '疏除过密枝条，提升通透性', createTime: '2026-09-01 14:05:00', record: null },
  { id: 2, taskNo: 'TK202609020001', requestId: 2, treeId: 3, treeCode: tree(3)?.treeCode, species: tree(3)?.species, area: tree(3)?.area, location: tree(3)?.location, workerId: 2, workerName: WNAME(2), clientId: 1, clientName: '城东物业管理有限公司', trimType: '枯枝清理', planTime: '2026-09-10 08:30:00', finishTime: '2026-09-10 09:40:00', status: 'DONE', priority: 2, description: '清除所有枯死枝，注意行人安全', createTime: '2026-09-02 09:15:00', record: null },
  { id: 3, taskNo: 'TK202609100001', requestId: 4, treeId: 18, treeCode: tree(18)?.treeCode, species: tree(18)?.species, area: tree(18)?.area, location: tree(18)?.location, workerId: 4, workerName: WNAME(4), clientId: 3, clientName: '城北物业管理处', trimType: '整形修剪', planTime: '2026-09-15 09:00:00', finishTime: '2026-09-15 11:00:00', status: 'DONE', priority: 1, description: '降低树冠高度，减少遮光', createTime: '2026-09-10 15:05:00', record: null },
  { id: 4, taskNo: 'TK202609150001', requestId: 3, treeId: 13, treeCode: tree(13)?.treeCode, species: tree(13)?.species, area: tree(13)?.area, location: tree(13)?.location, workerId: 5, workerName: WNAME(5), clientId: 2, clientName: '城南果园种植合作社', trimType: '疏枝', planTime: '2026-09-20 08:00:00', finishTime: '2026-09-20 09:20:00', status: 'DONE', priority: 1, description: '疏除内膛枝，改善光照', createTime: '2026-09-15 16:25:00', record: null },
  { id: 5, taskNo: 'TK202609200001', requestId: null, treeId: 1, treeCode: tree(1)?.treeCode, species: tree(1)?.species, area: tree(1)?.area, location: tree(1)?.location, workerId: 2, workerName: WNAME(2), clientId: 1, clientName: '城东物业管理有限公司', trimType: '整形修剪', planTime: '2026-09-25 09:00:00', finishTime: '2026-09-25 10:10:00', status: 'DONE', priority: 1, description: '行道树常规整形', createTime: '2026-09-20 09:00:00', record: null },
  { id: 6, taskNo: 'TK202609260001', requestId: null, treeId: 4, treeCode: tree(4)?.treeCode, species: tree(4)?.species, area: tree(4)?.area, location: tree(4)?.location, workerId: 3, workerName: WNAME(3), clientId: 1, clientName: '城东物业管理有限公司', trimType: '整形修剪', planTime: '2026-09-28 09:00:00', finishTime: '2026-09-28 10:00:00', status: 'DONE', priority: 1, description: '桂花花前整形', createTime: '2026-09-26 09:00:00', record: null },
  { id: 7, taskNo: 'TK202610010001', requestId: null, treeId: 8, treeCode: tree(8)?.treeCode, species: tree(8)?.species, area: tree(8)?.area, location: tree(8)?.location, workerId: 4, workerName: WNAME(4), clientId: 1, clientName: '城东物业管理有限公司', trimType: '重剪', planTime: '2026-10-05 08:30:00', finishTime: '2026-10-05 11:30:00', status: 'SUBMITTED', priority: 2, description: '法桐重剪，控制树冠', createTime: '2026-10-01 09:00:00', record: null },
  { id: 8, taskNo: 'TK202610080001', requestId: 5, treeId: 5, treeCode: tree(5)?.treeCode, species: tree(5)?.species, area: tree(5)?.area, location: tree(5)?.location, workerId: 2, workerName: WNAME(2), clientId: 1, clientName: '城东物业管理有限公司', trimType: '病虫枝清除', planTime: '2026-10-20 09:00:00', finishTime: null, status: 'PROCESSING', priority: 2, description: '清除病枝并喷药', createTime: '2026-10-08 10:05:00', record: null },
  { id: 9, taskNo: 'TK202610090001', requestId: null, treeId: 15, treeCode: tree(15)?.treeCode, species: tree(15)?.species, area: tree(15)?.area, location: tree(15)?.location, workerId: 5, workerName: WNAME(5), clientId: 2, clientName: '城南果园种植合作社', trimType: '病虫枝清除', planTime: '2026-10-15 08:30:00', finishTime: null, status: 'ACCEPTED', priority: 2, description: '桃树流胶病枝清除', createTime: '2026-10-09 09:00:00', record: null },
  { id: 10, taskNo: 'TK202610120001', requestId: null, treeId: 6, treeCode: tree(6)?.treeCode, species: tree(6)?.species, area: tree(6)?.area, location: tree(6)?.location, workerId: 3, workerName: WNAME(3), clientId: 1, clientName: '城东物业管理有限公司', trimType: '整形修剪', planTime: '2026-10-22 09:00:00', finishTime: null, status: 'PENDING', priority: 1, description: '银杏古树轻剪，需备案', createTime: '2026-10-12 09:00:00', record: null },
  { id: 11, taskNo: 'TK202610130001', requestId: null, treeId: 9, treeCode: tree(9)?.treeCode, species: tree(9)?.species, area: tree(9)?.area, location: tree(9)?.location, workerId: 4, workerName: WNAME(4), clientId: 1, clientName: '城东物业管理有限公司', trimType: '整形修剪', planTime: '2026-10-23 09:00:00', finishTime: null, status: 'PENDING', priority: 1, description: '丹桂整形', createTime: '2026-10-13 09:00:00', record: null },
  { id: 12, taskNo: 'TK202610140001', requestId: null, treeId: 12, treeCode: tree(12)?.treeCode, species: tree(12)?.species, area: tree(12)?.area, location: tree(12)?.location, workerId: 5, workerName: WNAME(5), clientId: 2, clientName: '城南果园种植合作社', trimType: '疏枝', planTime: '2026-10-24 08:30:00', finishTime: null, status: 'PENDING', priority: 1, description: '苹果树疏枝，改善着色', createTime: '2026-10-14 09:00:00', record: null }
]

const records = [
  {
    id: 1, taskId: 1, taskNo: 'TK202609010001', treeId: 2, treeCode: tree(2)?.treeCode, species: tree(2)?.species, location: tree(2)?.location,
    workerId: 2, workerName: WNAME(2), clientId: 1, clientName: '城东物业管理有限公司', trimType: '整形修剪',
    actualTrimTime: '2026-09-05 10:30:00', cutBranchCount: 18, keepBranchCount: 32,
    workContent: '疏除内膛过密枝 12 根、下垂枝 6 根，树冠通透性明显改善，剪口涂抹愈合剂。',
    aiSuggestion: '建议疏除交叉重叠的内膛枝，保留主枝延长枝。',
    score: 5, comment: '修剪到位，路灯光线明显好转', evaluateTime: '2026-09-06 10:00:00', status: 'EVALUATED',
    images: [
      { imageType: 'BEFORE', imageUrl: IMG('overgrown plane tree with dense canopy on city sidewalk, realistic photo') },
      { imageType: 'AFTER', imageUrl: IMG('freshly pruned street tree with open canopy on city sidewalk, realistic photo') }
    ],
    createTime: '2026-09-05 10:40:00'
  },
  {
    id: 2, taskId: 2, taskNo: 'TK202609020001', treeId: 3, treeCode: tree(3)?.treeCode, species: tree(3)?.species, location: tree(3)?.location,
    workerId: 2, workerName: WNAME(2), clientId: 1, clientName: '城东物业管理有限公司', trimType: '枯枝清理',
    actualTrimTime: '2026-09-10 09:40:00', cutBranchCount: 9, keepBranchCount: 28,
    workContent: '清除枯死枝 9 根，其中 3 根直径超过 5cm，作业时设置警戒区域确保行人安全。',
    aiSuggestion: '枯枝全部清除，注意剪口平滑。',
    score: 4, comment: '及时清理，消除了安全隐患', evaluateTime: '2026-09-11 09:20:00', status: 'EVALUATED',
    images: [{ imageType: 'SCENE', imageUrl: IMG('gardener cutting dead branches of a street tree with pruning saw, realistic photo') }],
    createTime: '2026-09-10 09:50:00'
  },
  {
    id: 3, taskId: 3, taskNo: 'TK202609100001', treeId: 18, treeCode: tree(18)?.treeCode, species: tree(18)?.species, location: tree(18)?.location,
    workerId: 4, workerName: WNAME(4), clientId: 3, clientName: '城北物业管理处', trimType: '整形修剪',
    actualTrimTime: '2026-09-15 11:00:00', cutBranchCount: 22, keepBranchCount: 40,
    workContent: '整体降低树冠高度约 1.5 米，疏除外围过密枝，减少对业主采光遮挡。',
    aiSuggestion: '建议降低树冠高度，疏除外围过密枝。',
    score: 5, comment: '采光改善明显，非常满意', evaluateTime: '2026-09-16 14:00:00', status: 'EVALUATED',
    images: [{ imageType: 'AFTER', imageUrl: IMG('trimmed tall plane tree lowered canopy in residential area, realistic photo') }],
    createTime: '2026-09-15 11:10:00'
  },
  {
    id: 4, taskId: 4, taskNo: 'TK202609150001', treeId: 13, treeCode: tree(13)?.treeCode, species: tree(13)?.species, location: tree(13)?.location,
    workerId: 5, workerName: WNAME(5), clientId: 2, clientName: '城南果园种植合作社', trimType: '疏枝',
    actualTrimTime: '2026-09-20 09:20:00', cutBranchCount: 26, keepBranchCount: 45,
    workContent: '疏除内膛枝 18 根、竞争枝 8 根，改善树冠通风透光条件，利于果实着色。',
    aiSuggestion: '疏除内膛枝与竞争枝，保留结果母枝。',
    score: 5, comment: '技术专业，果园光照好了很多', evaluateTime: '2026-09-21 08:30:00', status: 'EVALUATED',
    images: [{ imageType: 'SCENE', imageUrl: IMG('apple orchard tree interior branch thinning, sunlight through canopy, realistic photo') }],
    createTime: '2026-09-20 09:30:00'
  },
  {
    id: 5, taskId: 5, taskNo: 'TK202609200001', treeId: 1, treeCode: tree(1)?.treeCode, species: tree(1)?.species, location: tree(1)?.location,
    workerId: 2, workerName: WNAME(2), clientId: 1, clientName: '城东物业管理有限公司', trimType: '整形修剪',
    actualTrimTime: '2026-09-25 10:10:00', cutBranchCount: 15, keepBranchCount: 30,
    workContent: '行道树常规整形，剪除下垂枝 10 根、平行枝 5 根，保持树冠均匀。',
    aiSuggestion: '保持自然开心形，剪除下垂与平行枝。',
    score: 4, comment: '整体不错，希望下次注意剪口处理', evaluateTime: '2026-09-26 09:00:00', status: 'EVALUATED',
    images: [{ imageType: 'SCENE', imageUrl: IMG('camphor tree on urban boulevard daylight, realistic photo') }],
    createTime: '2026-09-25 10:20:00'
  },
  {
    id: 6, taskId: 6, taskNo: 'TK202609260001', treeId: 4, treeCode: tree(4)?.treeCode, species: tree(4)?.species, location: tree(4)?.location,
    workerId: 3, workerName: WNAME(3), clientId: 1, clientName: '城东物业管理有限公司', trimType: '整形修剪',
    actualTrimTime: '2026-09-28 10:00:00', cutBranchCount: 12, keepBranchCount: 25,
    workContent: '桂花花前整形，疏除细弱枝、病虫枝，保持内部通风，促进花芽分化。',
    aiSuggestion: '花前疏除细弱枝，避免重剪影响开花。',
    score: 5, comment: '修剪很专业，期待秋天开花', evaluateTime: '2026-09-29 10:30:00', status: 'EVALUATED',
    images: [{ imageType: 'SCENE', imageUrl: IMG('osmanthus tree in city park with green leaves, realistic photo') }],
    createTime: '2026-09-28 10:10:00'
  },
  {
    id: 7, taskId: 7, taskNo: 'TK202610010001', treeId: 8, treeCode: tree(8)?.treeCode, species: tree(8)?.species, location: tree(8)?.location,
    workerId: 4, workerName: WNAME(4), clientId: 1, clientName: '城东物业管理有限公司', trimType: '重剪',
    actualTrimTime: '2026-10-05 11:30:00', cutBranchCount: 35, keepBranchCount: 40,
    workContent: '法桐重剪，控制树冠高度与冠幅，剪除主枝上多余萌蘖，伤口涂抹愈合剂。',
    aiSuggestion: '重剪控制冠幅，注意保留主枝骨架。',
    score: null, comment: null, evaluateTime: null, status: 'SUBMITTED',
    images: [
      { imageType: 'BEFORE', imageUrl: IMG('plane tree with very dense large canopy before heavy pruning, realistic photo') },
      { imageType: 'AFTER', imageUrl: IMG('plane tree after heavy pruning with skeleton branches, realistic photo') }
    ],
    createTime: '2026-10-05 11:40:00'
  }
]

// 把已完成的记录回填到对应任务的 record 字段，保持与真实后端一致
records.forEach((r) => {
  const t = tasks.find((x) => x.id === r.taskId)
  if (t) t.record = r
})

export function createSeed() {
  return {
    users: JSON.parse(JSON.stringify(users)),
    clients: JSON.parse(JSON.stringify(clients)),
    depts: JSON.parse(JSON.stringify(deptList)),
    deptTree: buildDeptTree(),
    trees: JSON.parse(JSON.stringify(trees)),
    requests: JSON.parse(JSON.stringify(requests)),
    tasks: JSON.parse(JSON.stringify(tasks)),
    records: JSON.parse(JSON.stringify(records)),
    seq: {
      user: 9, client: 4, dept: 6, tree: trees.length + 1,
      request: 7, task: 13, record: records.length + 1
    }
  }
}

export { now }
