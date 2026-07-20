/* Peanut Easy Admin · deep interactive prototype */
const STORAGE = {
  theme: 'pea.theme', remember: 'pea.remember', username: 'pea.username',
  session: 'pea.session', locked: 'pea.locked', data: 'pea.data', profile: 'pea.profile'
};
const DEMO = { username: 'admin', password: 'admin123' };

const DEFAULT_TABLES = () => ({
  users: {
    title: '用户管理', add: '新增用户', editable: true, statusIndex: 4, searchIndexes: [0, 1, 2, 3],
    columns: ['用户', '用户编码', '邮箱', '角色', '状态', '更新时间'],
    rows: [
      ['路明非', 'U10001', 'admin@peanut.dev', '超级管理员', '正常', '2026-07-20 09:42'],
      ['楚子航', 'U10002', 'chuzihang@peanut.dev', '系统管理员', '正常', '2026-07-19 18:12'],
      ['诺诺', 'U10003', 'nuonuo@peanut.dev', '运营人员', '正常', '2026-07-19 14:28'],
      ['芬格尔', 'U10004', 'finger@peanut.dev', '审计人员', '停用', '2026-07-18 10:03'],
      ['恺撒', 'U10005', 'caesar@peanut.dev', '运营人员', '正常', '2026-07-17 16:20'],
      ['零', 'U10006', 'zero@peanut.dev', '系统管理员', '正常', '2026-07-16 11:05']
    ]
  },
  accounts: {
    title: '账号管理', add: '新增账号', editable: true, statusIndex: 3, searchIndexes: [0, 1, 2],
    columns: ['登录标识', '账号类型', '所属用户', '状态', '最后登录', 'IP 地址'],
    rows: [
      ['admin', '用户名密码', '路明非', '正常', '2026-07-20 10:18', '127.0.0.1'],
      ['chuzihang', '用户名密码', '楚子航', '正常', '2026-07-19 21:36', '10.0.12.21'],
      ['nuonuo', '用户名密码', '诺诺', '正常', '2026-07-19 18:02', '10.0.12.37'],
      ['finger', '用户名密码', '芬格尔', '已锁定', '2026-07-18 10:22', '10.0.12.41'],
      ['caesar', '用户名密码', '恺撒', '正常', '2026-07-17 20:01', '10.0.12.55']
    ]
  },
  roles: {
    title: '角色管理', add: '新增角色', editable: true, statusIndex: 4, searchIndexes: [0, 1, 2, 5],
    columns: ['角色名称', '角色编码', '角色类型', '用户数', '状态', '说明'],
    rows: [
      ['超级管理员', 'super_admin', '系统内置', '12', '正常', '拥有全部系统权限'],
      ['系统管理员', 'system_admin', '系统角色', '8', '正常', '负责系统基础配置'],
      ['运营人员', 'operator', '业务角色', '21', '正常', '负责日常运营'],
      ['审计人员', 'auditor', '业务角色', '5', '正常', '只读审计权限']
    ]
  },
  dicts: {
    title: '数据字典', add: '新增字典', editable: true, statusIndex: 3, searchIndexes: [0, 1],
    columns: ['字典名称', '字典编码', '字典项数量', '状态', '更新时间'],
    rows: [
      ['用户状态', 'user_status', '2', '正常', '2026-07-12 12:00'],
      ['账号类型', 'account_type', '4', '正常', '2026-07-12 12:10'],
      ['菜单类型', 'menu_type', '3', '正常', '2026-07-12 12:20'],
      ['操作类型', 'operation_type', '6', '正常', '2026-07-12 12:30'],
      ['通用状态', 'common_status', '2', '正常', '2026-07-12 12:40'],
      ['性别', 'sys_gender', '3', '正常', '2026-07-12 13:00'],
      ['是否', 'sys_yes_no', '2', '正常', '2026-07-12 13:05'],
      ['通知渠道', 'sys_notify_channel', '3', '正常', '2026-07-12 13:10'],
      ['数据权限范围', 'sys_data_scope', '4', '正常', '2026-07-12 13:15'],
      ['登录结果', 'audit_login_result', '3', '正常', '2026-07-12 13:20'],
      ['操作结果', 'audit_op_result', '2', '正常', '2026-07-12 13:25'],
      ['工单优先级', 'biz_ticket_priority', '4', '正常', '2026-07-12 13:30'],
      ['工单状态', 'biz_ticket_status', '5', '正常', '2026-07-12 13:35'],
      ['审批结果', 'biz_approve_result', '3', '正常', '2026-07-12 13:40'],
      ['客户等级', 'biz_customer_level', '4', '正常', '2026-07-12 13:45'],
      ['支付方式', 'biz_pay_method', '4', '正常', '2026-07-12 13:50'],
      ['旧版开关', 'legacy_feature_flag', '2', '停用', '2026-07-12 14:00'],
      ['废弃渠道', 'legacy_channel', '2', '停用', '2026-07-12 14:05']
    ]
  },
  configs: {
    title: '参数配置', add: '新增参数', editable: true, statusIndex: 4, searchIndexes: [0, 1, 2],
    columns: ['参数名称', '参数键', '参数值', '值类型', '状态'],
    rows: [
      ['系统名称', 'system.name', 'Peanut Easy Admin', '字符串', '正常'],
      ['登录失败限制', 'system.login-failure-limit', '5', '数字', '正常'],
      ['密码最小长度', 'system.password-min-length', '8', '数字', '正常'],
      ['默认主题', 'system.default-theme', 'dark', '字符串', '正常']
    ]
  },
  operationLogs: {
    title: '操作日志', editable: false, statusIndex: 5, searchIndexes: [0, 1, 2, 4],
    columns: ['操作人', '模块', '操作类型', '请求方法', '请求地址', '结果', '耗时', '操作时间'],
    rows: [
      ['路明非', '用户管理', '新增用户', 'POST', '/api/system/users', '成功', '126 ms', '2026-07-20 09:42'],
      ['楚子航', '角色管理', '修改角色', 'PUT', '/api/system/roles/2', '成功', '88 ms', '2026-07-20 09:31'],
      ['诺诺', '参数配置', '修改参数', 'PUT', '/api/system/configs/4', '失败', '205 ms', '2026-07-20 09:12'],
      ['路明非', '菜单权限', '新增菜单', 'POST', '/api/system/menus', '成功', '96 ms', '2026-07-19 22:10'],
      ['楚子航', '用户管理', '停用用户', 'PUT', '/api/system/users/4', '成功', '74 ms', '2026-07-19 20:45'],
      ['诺诺', '数据字典', '新增字典项', 'POST', '/api/system/dicts/1/items', '成功', '61 ms', '2026-07-19 19:02']
    ]
  },
  loginLogs: {
    title: '登录日志', editable: false, statusIndex: 2, searchIndexes: [0, 1, 3],
    columns: ['登录账号', '用户', '登录结果', '登录 IP', '客户端', '登录时间'],
    rows: [
      ['admin', '路明非', '登录成功', '127.0.0.1', 'Chrome / Windows', '2026-07-20 10:18'],
      ['finger', '芬格尔', '密码错误', '10.0.12.41', 'Chrome / Windows', '2026-07-20 09:36'],
      ['chuzihang', '楚子航', '登录成功', '10.0.12.21', 'Edge / Windows', '2026-07-19 21:36'],
      ['nuonuo', '诺诺', '登录成功', '10.0.12.37', 'Chrome / macOS', '2026-07-19 18:02'],
      ['admin', '路明非', '登录成功', '127.0.0.1', 'Chrome / Windows', '2026-07-19 09:01']
    ]
  }
});

const DEFAULT_MENUS = () => ([
  {
    id: 'system', label: '系统管理', type: '目录', route: '/system', name: 'System', component: 'Layout', perm: '', sort: '10', icon: 'settings', desc: '系统基础能力管理入口',
    children: [
      {
        id: 'user', label: '用户管理', type: '菜单', route: '/system/users', name: 'SystemUsers', component: 'system/users/index', perm: 'system:user:list', sort: '1', icon: 'user', desc: '用户档案与角色分配',
        children: [
          { id: 'user-query', label: '查询用户', type: '按钮', route: '', name: '', component: '', perm: 'system:user:query', sort: '1', icon: '', desc: '查询用户' },
          { id: 'user-add', label: '新增用户', type: '按钮', route: '', name: '', component: '', perm: 'system:user:add', sort: '2', icon: '', desc: '创建用户' },
          { id: 'user-edit', label: '编辑用户', type: '按钮', route: '', name: '', component: '', perm: 'system:user:edit', sort: '3', icon: '', desc: '编辑用户' }
        ]
      },
      { id: 'account', label: '账号管理', type: '菜单', route: '/system/accounts', name: 'SystemAccounts', component: 'system/accounts/index', perm: 'system:account:list', sort: '2', icon: 'key', desc: '登录账号' },
      { id: 'role', label: '角色管理', type: '菜单', route: '/system/roles', name: 'SystemRoles', component: 'system/roles/index', perm: 'system:role:list', sort: '3', icon: 'shield', desc: '角色权限' },
      { id: 'menu', label: '菜单权限', type: '菜单', route: '/system/menus', name: 'SystemMenus', component: 'system/menus/index', perm: 'system:menu:list', sort: '4', icon: 'menu', desc: '菜单树' }
    ]
  },
  {
    id: 'audit', label: '审计中心', type: '目录', route: '/audit', name: 'Audit', component: 'Layout', perm: '', sort: '20', icon: 'audit', desc: '审计入口',
    children: [
      { id: 'oplog', label: '操作日志', type: '菜单', route: '/audit/operations', name: 'AuditOps', component: 'audit/operations/index', perm: 'audit:op:list', sort: '1', icon: 'log', desc: '操作追溯' },
      { id: 'loginlog', label: '登录日志', type: '菜单', route: '/audit/logins', name: 'AuditLogins', component: 'audit/logins/index', perm: 'audit:login:list', sort: '2', icon: 'login', desc: '登录记录' }
    ]
  }
]);

const DEFAULT_DICT_ITEMS = () => {
  const yn = (a, b) => [
    { label: a[0], value: a[1], sortNo: 10, status: '正常', cssClass: a[2] || 'success', isDefault: true },
    { label: b[0], value: b[1], sortNo: 20, status: '正常', cssClass: b[2] || 'danger', isDefault: false }
  ];
  const list = (arr) => arr.map((x, i) => ({
    label: x[0], value: x[1], sortNo: (i + 1) * 10, status: '正常',
    cssClass: x[2] || '', isDefault: !!x[3]
  }));
  return {
    user_status: yn(['正常', '1', 'success'], ['停用', '0', 'danger']),
    account_type: list([['用户名密码', 'password', '', 1], ['手机号', 'mobile'], ['邮箱', 'email'], ['第三方', 'oauth']]),
    menu_type: list([['目录', 'dir', 'gold'], ['菜单', 'menu', '', 1], ['按钮', 'button']]),
    operation_type: list([
      ['新增', 'create', 'success'], ['修改', 'update'], ['删除', 'delete', 'danger'],
      ['查询', 'query', '', 1], ['导出', 'export'], ['授权', 'auth', 'gold']
    ]),
    common_status: yn(['正常', '1', 'success'], ['停用', '0', 'danger']),
    sys_gender: list([['未知', '0'], ['男', '1', '', 1], ['女', '2']]),
    sys_yes_no: yn(['是', '1', 'success'], ['否', '0', '']),
    sys_notify_channel: list([['站内信', 'inbox', '', 1], ['邮件', 'email'], ['短信', 'sms']]),
    sys_data_scope: list([['全部', 'all', '', 1], ['本部门', 'dept'], ['本部门及以下', 'dept_tree'], ['仅本人', 'self']]),
    audit_login_result: list([['成功', 'ok', 'success', 1], ['密码错误', 'bad_pwd', 'danger'], ['账号锁定', 'locked', 'gold']]),
    audit_op_result: yn(['成功', 'ok', 'success'], ['失败', 'fail', 'danger']),
    biz_ticket_priority: list([['低', 'low'], ['中', 'mid', '', 1], ['高', 'high', 'gold'], ['紧急', 'urgent', 'danger']]),
    biz_ticket_status: list([['待受理', 'open', '', 1], ['处理中', 'doing'], ['待确认', 'confirm'], ['已关闭', 'closed', 'success'], ['已驳回', 'reject', 'danger']]),
    biz_approve_result: list([['待审', 'pending', 'gold', 1], ['通过', 'pass', 'success'], ['驳回', 'reject', 'danger']]),
    biz_customer_level: list([['普通', 'n', '', 1], ['银牌', 's'], ['金牌', 'g', 'gold'], ['钻石', 'd', 'success']]),
    biz_pay_method: list([['余额', 'balance', '', 1], ['微信', 'wechat'], ['支付宝', 'alipay'], ['对公转账', 'bank']]),
    legacy_feature_flag: yn(['开', 'on', 'success'], ['关', 'off', 'danger']),
    legacy_channel: list([['旧门户', 'old_portal'], ['旧 APP', 'old_app']])
  };
};

const DICT_GROUP_OPTIONS = ['系统', '业务', '审计', '其他'];
const DICT_GROUP_PAGES = ['全部', ...DICT_GROUP_OPTIONS];
const DICT_TYPE_PAGE_SIZE = 8;

const DEFAULT_DICT_META = () => ({
  user_status: { group: '系统' },
  account_type: { group: '系统' },
  menu_type: { group: '系统' },
  operation_type: { group: '系统' },
  common_status: { group: '系统' },
  sys_gender: { group: '系统' },
  sys_yes_no: { group: '系统' },
  sys_notify_channel: { group: '系统' },
  sys_data_scope: { group: '系统' },
  audit_login_result: { group: '审计' },
  audit_op_result: { group: '审计' },
  biz_ticket_priority: { group: '业务' },
  biz_ticket_status: { group: '业务' },
  biz_approve_result: { group: '业务' },
  biz_customer_level: { group: '业务' },
  biz_pay_method: { group: '业务' },
  legacy_feature_flag: { group: '其他' },
  legacy_channel: { group: '其他' }
});

const ALL_PERMS = [
  'system:user:list', 'system:user:query', 'system:user:add', 'system:user:edit', 'system:user:remove',
  'system:account:list', 'system:role:list', 'system:role:auth', 'system:menu:list',
  'system:dict:list', 'system:config:list', 'audit:op:list', 'audit:login:list'
];

let tableConfigs = DEFAULT_TABLES();
let menuTree = DEFAULT_MENUS();
let dictItems = DEFAULT_DICT_ITEMS();
let dictMeta = DEFAULT_DICT_META();
let rolePerms = {
  super_admin: [...ALL_PERMS],
  system_admin: ALL_PERMS.filter(p => !p.includes('remove')),
  operator: ['system:user:list', 'system:user:query', 'system:dict:list', 'system:config:list'],
  auditor: ['audit:op:list', 'audit:login:list', 'system:user:query']
};

const pages = {
  dashboard: { title: '工作台', render: renderDashboard },
  users: { title: '用户管理', render: () => renderTable('users') },
  accounts: { title: '账号管理', render: () => renderTable('accounts') },
  roles: { title: '角色管理', render: () => renderTable('roles') },
  menus: { title: '菜单权限', render: renderMenus },
  dicts: { title: '数据字典', render: renderDictPage },
  configs: { title: '参数配置', render: () => renderTable('configs') },
  operationLogs: { title: '操作日志', render: () => renderTable('operationLogs') },
  loginLogs: { title: '登录日志', render: () => renderTable('loginLogs') }
};

/** 侧栏目录树：目录可展开，叶子对应页面 */
const navTree = [
  {
    id: 'nav-overview',
    title: '概览',
    icon: '⌂',
    children: [
      { id: 'dashboard', title: '工作台', icon: '▣', page: 'dashboard' }
    ]
  },
  {
    id: 'nav-system',
    title: '系统管理',
    icon: '⚙',
    children: [
      {
        id: 'nav-org',
        title: '组织权限',
        icon: '◎',
        children: [
          { id: 'users', title: '用户管理', icon: '◉', page: 'users' },
          { id: 'accounts', title: '账号管理', icon: '◌', page: 'accounts' },
          { id: 'roles', title: '角色管理', icon: '◇', page: 'roles' },
          { id: 'menus', title: '菜单权限', icon: '▦', page: 'menus' }
        ]
      },
      {
        id: 'nav-base',
        title: '基础配置',
        icon: '▤',
        children: [
          { id: 'dicts', title: '数据字典', icon: '≡', page: 'dicts' },
          { id: 'configs', title: '参数配置', icon: '⌘', page: 'configs' }
        ]
      }
    ]
  },
  {
    id: 'nav-audit',
    title: '审计中心',
    icon: '◫',
    children: [
      { id: 'operationLogs', title: '操作日志', icon: '☰', page: 'operationLogs' },
      { id: 'loginLogs', title: '登录日志', icon: '↪', page: 'loginLogs' }
    ]
  }
];

const state = {
  currentPage: 'dashboard',
  openTabs: ['dashboard'],
  filters: {},
  pageIndex: {},
  pageSize: {},
  sort: {},
  selected: {},
  selectedMenuId: 'system',
  menuExpanded: { system: true, user: true, audit: false },
  navExpanded: { 'nav-overview': true, 'nav-system': true, 'nav-org': true, 'nav-base': true, 'nav-audit': true },
  selectedDictIndex: 0,
  dictKeyword: '',
  dictItemKeyword: '',
  dictGroupFilter: '全部',
  dictStatusFilter: '全部',
  dictTypePage: 0,
  dictPinned: ['user_status', 'common_status', 'biz_ticket_status'],
  loginFails: 0,
  loginLockedUntil: 0,
  profile: { displayName: '路明非', loginName: 'admin' },
  notifications: [
    { id: 1, title: '权限配置待确认', desc: '有 3 项角色权限变更等待审核', time: '10 分钟前', unread: true, page: 'roles' },
    { id: 2, title: '登录异常提醒', desc: '账号 finger 连续密码错误 3 次', time: '1 小时前', unread: true, page: 'loginLogs' },
    { id: 3, title: '参数已更新', desc: 'system.default-theme 已改为 dark', time: '昨天', unread: false, page: 'configs' }
  ]
};

const loginView = document.getElementById('loginView');
const adminView = document.getElementById('adminView');
const content = document.getElementById('content');
const modalRoot = document.getElementById('modalRoot');
const drawerRoot = document.getElementById('drawerRoot');
const lockOverlay = document.getElementById('lockOverlay');

loadPersisted();
initTheme();
initLoginForm();
bindGlobalUi();
syncProfileUi();
maybeRestoreSession();
if (localStorage.getItem(STORAGE.locked) === '1' && localStorage.getItem(STORAGE.session) === '1') showLock();

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE.data);
    if (raw) {
      const d = JSON.parse(raw);
      if (d.tables) tableConfigs = d.tables;
      if (d.menus) menuTree = d.menus;
      if (d.dictItems) dictItems = normalizeAllDictItems(d.dictItems);
      if (d.dictMeta) dictMeta = { ...DEFAULT_DICT_META(), ...d.dictMeta };
      if (d.dictPinned) state.dictPinned = d.dictPinned;
      if (d.rolePerms) rolePerms = d.rolePerms;
      if (d.notifications) state.notifications = d.notifications;
      if (d.openTabs) state.openTabs = d.openTabs;
    }
    const p = localStorage.getItem(STORAGE.profile);
    if (p) state.profile = { ...state.profile, ...JSON.parse(p) };
  } catch (_) { /* ignore */ }
}

function persist() {
  localStorage.setItem(STORAGE.data, JSON.stringify({
    tables: tableConfigs, menus: menuTree, dictItems, dictMeta, dictPinned: state.dictPinned, rolePerms,
    notifications: state.notifications, openTabs: state.openTabs
  }));
  localStorage.setItem(STORAGE.profile, JSON.stringify(state.profile));
}

function resetDemoData() {
  openConfirm('重置演示数据', '将清空本地持久化的表格/菜单/字典/授权改动，并刷新页面。', () => {
    localStorage.removeItem(STORAGE.data);
    location.reload();
  });
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE.theme);
  if (saved === 'light' || saved === 'dark') document.body.dataset.theme = saved;
  syncThemeButtons();
}

function syncThemeButtons() {
  const dark = document.body.dataset.theme === 'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach(x => {
    x.textContent = dark ? '☾' : '☀';
    x.title = dark ? '切换浅色' : '切换暗色';
  });
}

function initLoginForm() {
  if (localStorage.getItem(STORAGE.remember) === '1') {
    document.getElementById('username').value = localStorage.getItem(STORAGE.username) || DEMO.username;
    document.getElementById('rememberMe').checked = true;
  }
}

function bindGlobalUi() {
  document.getElementById('loginBtn').onclick = attemptLogin;
  ['username', 'password'].forEach(id => {
    document.getElementById(id).addEventListener('keydown', e => { if (e.key === 'Enter') attemptLogin(); });
  });
  document.getElementById('passwordToggle').onclick = e => {
    const input = document.getElementById('password');
    input.type = input.type === 'password' ? 'text' : 'password';
    e.target.textContent = input.type === 'password' ? '显示' : '隐藏';
  };
  document.getElementById('forgotPassword').onclick = () => toast('请联系管理员重置，或使用 admin / admin123', 'warn');

  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.onclick = () => {
      document.body.dataset.theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(STORAGE.theme, document.body.dataset.theme);
      syncThemeButtons();
      toast(document.body.dataset.theme === 'dark' ? '已切换为暗色模式' : '已切换为浅色模式');
    };
  });

  document.getElementById('collapseBtn').onclick = () => {
    adminView.classList.toggle('collapsed');
    toast(adminView.classList.contains('collapsed') ? '侧边栏已折叠' : '侧边栏已展开');
  };

  document.getElementById('mobileBtn').onclick = () => openMobileSidebar(true);
  document.getElementById('sidebarOverlay').onclick = () => openMobileSidebar(false);

  renderSidebarNav();

  const openCmd = () => { if (!adminView.classList.contains('hidden')) openCommandPalette(); };
  document.getElementById('globalSearch').addEventListener('focus', openCmd);
  document.getElementById('globalSearch').addEventListener('click', openCmd);
  document.getElementById('openCommandBtn').addEventListener('click', openCmd);

  document.getElementById('notificationBtn').onclick = e => {
    e.stopPropagation();
    togglePopover('notificationPopover', renderNotificationPanel);
  };
  document.getElementById('userMenuBtn').onclick = e => {
    e.stopPropagation();
    togglePopover('userPopover', renderUserMenu);
  };
  document.getElementById('sidebarMoreBtn').onclick = e => {
    e.stopPropagation();
    togglePopover('sidebarPopover', renderSidebarMore, e.currentTarget);
  };

  document.getElementById('unlockBtn').onclick = tryUnlock;
  document.getElementById('lockPassword').addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });
  document.getElementById('lockLogoutBtn').onclick = () => { hideLock(); logout(); };

  document.getElementById('helpBtn')?.addEventListener('click', openShortcutsHelp);

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    }
    if (e.key === '?' && !isTypingTarget(e.target) && !adminView.classList.contains('hidden')) {
      e.preventDefault();
      openShortcutsHelp();
    }
    if (e.key === 'Escape') {
      closeModal(); closeDrawer(); closePopover(); closeCommandPalette(); closeTabMenu(); openMobileSidebar(false);
    }
  });
  document.addEventListener('click', () => {
    closePopover();
    closeTabMenu();
  });
}

function isTypingTarget(t) {
  return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
}

function openMobileSidebar(open) {
  adminView.classList.toggle('mobile-open', open);
}

async function attemptLogin() {
  const btn = document.getElementById('loginBtn');
  const hint = document.getElementById('loginHint');
  const now = Date.now();
  if (now < state.loginLockedUntil) {
    const sec = Math.ceil((state.loginLockedUntil - now) / 1000);
    return toast(`登录已锁定，请 ${sec}s 后重试`, 'error');
  }
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value.trim();
  if (!u || !p) return toast('请输入用户名和密码', 'warn');

  btn.disabled = true;
  btn.classList.add('loading');
  btn.textContent = '登录中…';
  await sleep(700);
  btn.disabled = false;
  btn.classList.remove('loading');
  btn.textContent = '进入系统';

  if (u !== DEMO.username || p !== DEMO.password) {
    state.loginFails += 1;
    document.getElementById('password').value = '';
    pushLoginLog(u, '未知用户', '密码错误');
    if (state.loginFails >= 5) {
      state.loginLockedUntil = Date.now() + 30000;
      state.loginFails = 0;
      hint.textContent = '失败次数过多，已锁定 30 秒';
      toast('登录失败次数过多，已锁定 30 秒', 'error');
      tickLockHint();
    } else {
      hint.textContent = `账号或密码错误（还可尝试 ${5 - state.loginFails} 次）`;
      toast('用户名或密码错误', 'error');
    }
    return;
  }

  state.loginFails = 0;
  hint.textContent = '演示账号：admin / admin123';
  const remember = document.getElementById('rememberMe').checked;
  if (remember) {
    localStorage.setItem(STORAGE.remember, '1');
    localStorage.setItem(STORAGE.username, u);
  } else {
    localStorage.removeItem(STORAGE.remember);
    localStorage.removeItem(STORAGE.username);
  }
  localStorage.setItem(STORAGE.session, '1');
  pushLoginLog(u, state.profile.displayName, '登录成功');
  enterAdmin();
  toast('登录成功');
}

function tickLockHint() {
  const hint = document.getElementById('loginHint');
  const timer = setInterval(() => {
    const left = state.loginLockedUntil - Date.now();
    if (left <= 0) {
      clearInterval(timer);
      hint.textContent = '演示账号：admin / admin123';
      return;
    }
    hint.textContent = `登录锁定中… ${Math.ceil(left / 1000)}s`;
  }, 250);
}

function pushLoginLog(account, user, result) {
  tableConfigs.loginLogs.rows.unshift([account, user, result, '127.0.0.1', navigator.userAgent.split(' ').slice(-2).join(' '), nowStamp()]);
  persist();
}

function pushOpLog(module, action, method, path, result = '成功', cost = `${40 + Math.floor(Math.random() * 120)} ms`) {
  tableConfigs.operationLogs.rows.unshift([state.profile.displayName, module, action, method, path, result, cost, nowStamp()]);
  persist();
}

function enterAdmin() {
  loginView.classList.add('hidden');
  adminView.classList.remove('hidden');
  if (!state.openTabs.includes('dashboard')) state.openTabs = ['dashboard'];
  switchPage(state.openTabs.includes(state.currentPage) ? state.currentPage : 'dashboard');
  updateNotificationBadge();
  renderTabs();
}

function maybeRestoreSession() {
  if (localStorage.getItem(STORAGE.session) === '1') enterAdmin();
}

function logout() {
  localStorage.removeItem(STORAGE.session);
  localStorage.removeItem(STORAGE.locked);
  closePopover(); closeCommandPalette(); closeModal(); closeDrawer(); hideLock();
  openMobileSidebar(false);
  adminView.classList.add('hidden');
  loginView.classList.remove('hidden');
  toast('已退出登录');
}

function showLock() {
  localStorage.setItem(STORAGE.locked, '1');
  lockOverlay.classList.remove('hidden');
  document.getElementById('lockPassword').value = '';
  setTimeout(() => document.getElementById('lockPassword').focus(), 50);
}

function hideLock() {
  localStorage.removeItem(STORAGE.locked);
  lockOverlay.classList.add('hidden');
}

function tryUnlock() {
  const p = document.getElementById('lockPassword').value;
  if (p !== DEMO.password) return toast('解锁密码错误', 'error');
  hideLock();
  toast('已解锁');
}

function switchPage(key, opts = {}) {
  if (!pages[key]) return;
  state.currentPage = key;
  if (!state.openTabs.includes(key)) state.openTabs.push(key);
  closePopover(); closeCommandPalette();
  ensureNavPathExpanded(key);
  renderSidebarNav();
  updateBreadcrumb(key);
  document.getElementById('pageTitle').textContent = pages[key].title;
  renderTabs();
  pages[key].render();
  if (!opts.skipPersist) persist();
}

/** 根据页面找到目录路径（用于展开与面包屑） */
function findNavPath(pageKey, nodes = navTree, trail = []) {
  for (const node of nodes) {
    const next = [...trail, node];
    if (node.page === pageKey) return next;
    if (node.children) {
      const hit = findNavPath(pageKey, node.children, next);
      if (hit) return hit;
    }
  }
  return null;
}

function ensureNavPathExpanded(pageKey) {
  const path = findNavPath(pageKey);
  if (!path) return;
  path.forEach(node => {
    if (node.children?.length) state.navExpanded[node.id] = true;
  });
}

function updateBreadcrumb(pageKey) {
  const path = findNavPath(pageKey) || [{ title: pages[pageKey]?.title || pageKey }];
  const trail = document.getElementById('breadcrumbTrail');
  if (!trail) return;
  const parts = ['Peanut', ...path.map(n => n.title)];
  trail.innerHTML = parts.map((t, i) => {
    if (i === 0) return `<span class="crumb-root">Peanut</span>`;
    if (i === parts.length - 1) return `<span class="crumb-sep">/</span><span class="crumb-current" id="breadcrumb">${escapeHtml(t)}</span>`;
    return `<span class="crumb-sep">/</span><span class="crumb-dir">${escapeHtml(t)}</span>`;
  }).join('');
}

function renderSidebarNav() {
  const root = document.getElementById('sidebarNav');
  if (!root) return;
  root.innerHTML = '';

  const appendNodes = (nodes, depth, parentEl) => {
    nodes.forEach(node => {
      const hasChildren = !!node.children?.length;
      const expanded = !!state.navExpanded[node.id];
      const leaf = !!node.page;
      const on = leaf && node.page === state.currentPage;
      const subOn = hasChildren && isNavSubtreeActive(node);

      if (hasChildren) {
        const group = document.createElement('div');
        group.className = 'nav-group' + (expanded ? ' open' : '') + (subOn ? ' has-active' : '');
        group.style.setProperty('--nav-depth', String(depth));

        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'nav-dir' + (subOn ? ' active-dir' : '');
        toggle.title = node.title;
        toggle.innerHTML = `
          <span class="nav-ico">${node.icon || '▸'}</span>
          <b class="nav-text">${escapeHtml(node.title)}</b>
          <em class="nav-tag">目录</em>
          <i class="nav-caret">${expanded ? '▾' : '▸'}</i>`;
        toggle.onclick = () => {
          state.navExpanded[node.id] = !expanded;
          renderSidebarNav();
        };
        group.appendChild(toggle);

        const kids = document.createElement('div');
        kids.className = 'nav-children' + (expanded ? '' : ' collapsed');
        group.appendChild(kids);
        parentEl.appendChild(group);
        appendNodes(node.children, depth + 1, kids);
        return;
      }

      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'nav-item' + (on ? ' active' : '');
      item.dataset.page = node.page;
      item.style.setProperty('--nav-depth', String(depth));
      item.title = node.title;
      item.innerHTML = `<span class="nav-ico">${node.icon || '•'}</span><b class="nav-text">${escapeHtml(node.title)}</b>`;
      item.onclick = () => { switchPage(node.page); openMobileSidebar(false); };
      parentEl.appendChild(item);
    });
  };

  appendNodes(navTree, 0, root);
}

function isNavSubtreeActive(node) {
  if (node.page === state.currentPage) return true;
  return (node.children || []).some(isNavSubtreeActive);
}

function closeTab(key, e) {
  e?.stopPropagation();
  if (state.openTabs.length <= 1) return toast('至少保留一个页签', 'warn');
  const idx = state.openTabs.indexOf(key);
  if (idx < 0) return;
  state.openTabs.splice(idx, 1);
  closeTabMenu();
  if (state.currentPage === key) switchPage(state.openTabs[Math.max(0, idx - 1)]);
  else { renderTabs(); persist(); }
}

/** 关闭其他：保留指定页签 */
function closeOtherTabs(keepKey) {
  if (!state.openTabs.includes(keepKey)) return;
  if (state.openTabs.length <= 1) return toast('没有可关闭的其他页签', 'warn');
  state.openTabs = [keepKey];
  closeTabMenu();
  if (state.currentPage !== keepKey) switchPage(keepKey);
  else { renderTabs(); persist(); }
  toast('已关闭其他页签');
}

/** 关闭右侧：关闭指定页签右侧的全部页签 */
function closeRightTabs(fromKey) {
  const idx = state.openTabs.indexOf(fromKey);
  if (idx < 0) return;
  if (idx >= state.openTabs.length - 1) return toast('右侧没有可关闭的页签', 'warn');
  const closed = state.openTabs.splice(idx + 1);
  closeTabMenu();
  if (closed.includes(state.currentPage)) switchPage(fromKey);
  else { renderTabs(); persist(); }
  toast(`已关闭右侧 ${closed.length} 个页签`);
}

function closeTabMenu() {
  document.getElementById('tabContextMenu')?.remove();
}

function openTabMenu(key, x, y) {
  closeTabMenu();
  closePopover();
  const idx = state.openTabs.indexOf(key);
  const hasOthers = state.openTabs.length > 1;
  const hasRight = idx >= 0 && idx < state.openTabs.length - 1;
  const menu = document.createElement('div');
  menu.id = 'tabContextMenu';
  menu.className = 'tab-menu';
  menu.onclick = e => e.stopPropagation();
  menu.innerHTML = `
    <button type="button" class="tab-menu-item" data-act="current" ${state.openTabs.length <= 1 ? 'disabled' : ''}>关闭当前</button>
    <button type="button" class="tab-menu-item" data-act="others" ${hasOthers ? '' : 'disabled'}>关闭其他</button>
    <button type="button" class="tab-menu-item" data-act="right" ${hasRight ? '' : 'disabled'}>关闭右侧</button>
  `;
  document.body.appendChild(menu);
  const pad = 8;
  const rect = menu.getBoundingClientRect();
  let left = x;
  let top = y;
  if (left + rect.width > window.innerWidth - pad) left = window.innerWidth - rect.width - pad;
  if (top + rect.height > window.innerHeight - pad) top = window.innerHeight - rect.height - pad;
  menu.style.left = `${Math.max(pad, left)}px`;
  menu.style.top = `${Math.max(pad, top)}px`;
  menu.querySelectorAll('.tab-menu-item').forEach(btn => {
    btn.onclick = () => {
      if (btn.disabled) return;
      const act = btn.dataset.act;
      if (act === 'current') closeTab(key);
      if (act === 'others') closeOtherTabs(key);
      if (act === 'right') closeRightTabs(key);
    };
  });
}

function renderTabs() {
  const bar = document.getElementById('tabsBar');
  if (!bar) return;
  closeTabMenu();
  bar.innerHTML = `
    <div class="tabs-scroll" id="tabsScroll">
      ${state.openTabs.map(key => `
        <button type="button" class="tab ${key === state.currentPage ? 'active' : ''}" data-tab="${key}">
          <span>${escapeHtml(pages[key].title)}</span>
          <i data-close="${key}" title="关闭">×</i>
        </button>`).join('')}
    </div>
    <div class="tabs-actions">
      <button type="button" class="icon-btn tabs-more-btn" id="tabsMoreBtn" title="页签操作">⋯</button>
    </div>`;

  bar.querySelectorAll('.tab').forEach(tab => {
    const key = tab.dataset.tab;
    tab.onclick = e => {
      if (e.target.dataset.close) return closeTab(key, e);
      switchPage(key);
    };
    tab.oncontextmenu = e => {
      e.preventDefault();
      e.stopPropagation();
      openTabMenu(key, e.clientX, e.clientY);
    };
  });

  document.getElementById('tabsMoreBtn').onclick = e => {
    e.stopPropagation();
    const key = state.currentPage;
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    openTabMenu(key, rect.left, rect.bottom + 6);
  };
}

function renderDashboard() {
  const unread = state.notifications.filter(n => n.unread).length;
  const userCount = tableConfigs.users.rows.length;
  const roleCount = tableConfigs.roles.rows.length;
  const menuCount = countMenus(menuTree);
  content.innerHTML = `
    <div class="hero">
      <div>
        <p>${formatToday()}</p>
        <h3>上午好，${escapeHtml(state.profile.displayName)}</h3>
        <p>系统运行正常，有 ${unread} 条未读通知。数据已本地持久化，可随时重置演示数据。</p>
      </div>
      <div class="hero-actions">
        <button class="btn" type="button" id="btnResetData">重置演示数据</button>
        <button class="btn primary" type="button" id="btnQuickUser">快速创建用户</button>
      </div>
    </div>
    <div class="stats">
      ${statCard('users', '用户总数', userCount, '点击进入用户管理', '◉')}
      ${statCard('roles', '角色总数', roleCount, '点击进入角色管理', '◇')}
      ${statCard('menus', '菜单节点', menuCount, '点击进入菜单权限', '▦')}
      ${statCard('loginLogs', '登录日志', tableConfigs.loginLogs.rows.length, '点击查看登录日志', '⌁', true)}
    </div>
    <div class="dashboard-grid">
      <div class="card panel">
        <div class="panel-title"><h3>访问趋势</h3><span>近 7 天（示意）</span></div>
        <div class="legend"><span><i></i>访问量</span><span><i class="alt"></i>IP 数</span></div>
        <div class="chart"><svg viewBox="0 0 620 230" preserveAspectRatio="none">
          <g stroke="var(--line)" stroke-width="1"><line x1="0" y1="190" x2="620" y2="190"/><line x1="0" y1="145" x2="620" y2="145"/><line x1="0" y1="100" x2="620" y2="100"/><line x1="0" y1="55" x2="620" y2="55"/></g>
          <polyline points="5,170 95,132 185,145 275,92 365,112 455,60 545,78 615,45" fill="none" stroke="#6366f1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="5,188 95,170 185,178 275,153 365,142 455,118 545,135 615,101" fill="none" stroke="#60a5fa" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg></div>
      </div>
      <div class="card panel">
        <div class="panel-title"><h3>最近操作</h3><button class="link" type="button" id="gotoOps">全部</button></div>
        <div class="activity-list">
          ${tableConfigs.operationLogs.rows.slice(0, 5).map((r, i) => `
            <button type="button" class="activity-item" data-i="${i}">
              <strong>${escapeHtml(r[2])}</strong>
              <span>${escapeHtml(r[0])} · ${escapeHtml(r[1])}</span>
              <small>${escapeHtml(r[7])} · ${escapeHtml(r[5])}</small>
            </button>`).join('')}
        </div>
      </div>
      <div class="card panel">
        <div class="panel-title"><h3>快捷操作</h3><span>常用</span></div>
        <div class="quick-list">
          <button type="button" data-q="users">◉ 新增用户</button>
          <button type="button" data-q="roles">◇ 角色授权</button>
          <button type="button" data-q="menus">▦ 菜单权限</button>
          <button type="button" data-q="cache">⌘ 清除会话缓存</button>
        </div>
      </div>
    </div>`;

  document.getElementById('btnResetData').onclick = resetDemoData;
  document.getElementById('btnQuickUser').onclick = () => openCreate('users');
  document.getElementById('gotoOps').onclick = () => switchPage('operationLogs');
  content.querySelectorAll('.stat[data-go]').forEach(el => el.onclick = () => switchPage(el.dataset.go));
  content.querySelectorAll('.activity-item').forEach(btn => {
    btn.onclick = () => openLogDetail('operationLogs', Number(btn.dataset.i));
  });
  content.querySelectorAll('[data-q]').forEach(btn => {
    btn.onclick = () => {
      const q = btn.dataset.q;
      if (q === 'users') openCreate('users');
      else if (q === 'roles') { switchPage('roles'); setTimeout(() => openRoleAuth(0), 50); }
      else if (q === 'menus') switchPage('menus');
      else openConfirm('清除会话缓存', '将退出登录并清除会话/锁屏标记（保留演示数据）。', () => {
        localStorage.removeItem(STORAGE.session);
        localStorage.removeItem(STORAGE.locked);
        logout();
      });
    };
  });
}

function countMenus(nodes) {
  return nodes.reduce((n, x) => n + 1 + (x.children ? countMenus(x.children) : 0), 0);
}
function statCard(go, label, value, desc, icon, warn = false) {
  return `<button type="button" class="card stat" data-go="${go}"><div class="stat-top"><span>${label}</span><span>${icon}</span></div><strong>${value}</strong><span class="trend ${warn ? 'warn' : ''}">${desc}</span></button>`;
}
function formatToday() {
  const d = new Date();
  const w = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const m = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${w[d.getDay()]} · ${m[d.getMonth()]} ${d.getDate()}`;
}

function ensureFilter(type) {
  if (!state.filters[type]) state.filters[type] = { keyword: '', status: '全部状态' };
  if (state.pageIndex[type] == null) state.pageIndex[type] = 0;
  if (state.pageSize[type] == null) state.pageSize[type] = 5;
  if (!state.selected[type]) state.selected[type] = new Set();
  if (!state.sort[type]) state.sort[type] = { col: -1, dir: 'asc' };
  return state.filters[type];
}

function filteredRows(type) {
  const cfg = tableConfigs[type];
  const f = ensureFilter(type);
  const kw = f.keyword.trim().toLowerCase();
  let list = cfg.rows.map((row, index) => ({ row, index })).filter(({ row }) => {
    if (f.status && f.status !== '全部状态') {
      const s = row[cfg.statusIndex];
      if (f.status === '正常' && !['正常', '成功', '登录成功'].includes(s)) return false;
      if (f.status === '停用' && !['停用', '失败', '密码错误', '已锁定'].includes(s)) return false;
    }
    if (!kw) return true;
    return cfg.searchIndexes.some(i => String(row[i]).toLowerCase().includes(kw));
  });
  const sort = state.sort[type];
  if (sort.col >= 0) {
    list = [...list].sort((a, b) => {
      const av = String(a.row[sort.col]);
      const bv = String(b.row[sort.col]);
      const cmp = av.localeCompare(bv, 'zh');
      return sort.dir === 'asc' ? cmp : -cmp;
    });
  }
  return list;
}

function renderTable(type) {
  const cfg = tableConfigs[type];
  const f = ensureFilter(type);
  const filtered = filteredRows(type);
  const size = state.pageSize[type];
  const totalPages = Math.max(1, Math.ceil(filtered.length / size));
  if (state.pageIndex[type] >= totalPages) state.pageIndex[type] = totalPages - 1;
  const page = state.pageIndex[type];
  const slice = filtered.slice(page * size, page * size + size);
  const selected = state.selected[type];
  const editable = cfg.editable;
  const sort = state.sort[type];

  content.innerHTML = `
    <div class="toolbar">
      <div class="filters">
        <input class="control search" id="tableSearch" placeholder="搜索关键字" value="${escapeAttr(f.keyword)}" />
        <select class="control" id="tableStatus">
          <option>全部状态</option><option>正常</option><option>停用</option>
        </select>
        <button class="btn" type="button" id="resetFilter">重置</button>
      </div>
      <div class="filters">
        <button class="btn" type="button" id="exportCsv">导出 CSV</button>
        <button class="btn" type="button" id="refreshTable">刷新</button>
        ${cfg.add ? `<button class="btn primary" type="button" id="createRow">+ ${cfg.add}</button>` : ''}
      </div>
    </div>
    <div class="batch-bar ${selected.size ? '' : 'hidden'}" id="batchBar">
      <span>已选 <b id="selCount">${selected.size}</b> 项</span>
      ${editable ? `<button class="btn" type="button" data-batch="enable">批量启用</button>
      <button class="btn" type="button" data-batch="disable">批量停用</button>
      <button class="btn" type="button" data-batch="delete">批量删除</button>` : ''}
      <button class="btn" type="button" id="clearSel">取消选择</button>
    </div>
    <div class="card table-card">
      <div class="table-wrap"><table>
        <thead><tr>
          <th class="check-col"><input type="checkbox" id="checkAll" /></th>
          ${cfg.columns.map((c, i) => `<th class="sortable" data-col="${i}">${c}${sort.col === i ? (sort.dir === 'asc' ? ' ↑' : ' ↓') : ''}</th>`).join('')}
          <th>操作</th>
        </tr></thead>
        <tbody>
          ${slice.length ? slice.map(item => rowHtml(type, item.row, item.index, editable)).join('') : `<tr><td colspan="${cfg.columns.length + 2}" class="empty-cell">没有匹配的数据</td></tr>`}
        </tbody>
      </table></div>
      <div class="table-footer">
        <span>共 ${filtered.length} 条 · 第 ${page + 1}/${totalPages} 页</span>
        <div class="pager-wrap">
          <select class="control page-size" id="pageSize">
            ${[5, 10, 20].map(n => `<option value="${n}" ${size === n ? 'selected' : ''}>${n}/页</option>`).join('')}
          </select>
          <div class="pagination" id="pager"></div>
        </div>
      </div>
    </div>`;

  document.getElementById('tableStatus').value = f.status;
  let timer;
  document.getElementById('tableSearch').oninput = e => {
    clearTimeout(timer);
    timer = setTimeout(() => { f.keyword = e.target.value; state.pageIndex[type] = 0; renderTable(type); }, 180);
  };
  document.getElementById('tableStatus').onchange = e => { f.status = e.target.value; state.pageIndex[type] = 0; renderTable(type); };
  document.getElementById('resetFilter').onclick = () => {
    state.filters[type] = { keyword: '', status: '全部状态' };
    state.sort[type] = { col: -1, dir: 'asc' };
    state.pageIndex[type] = 0;
    selected.clear();
    renderTable(type);
    toast('筛选已重置');
  };
  document.getElementById('refreshTable').onclick = () => { renderTable(type); toast('已刷新'); };
  document.getElementById('exportCsv').onclick = () => exportCsv(type, filtered);
  const createBtn = document.getElementById('createRow');
  if (createBtn) createBtn.onclick = () => openCreate(type);
  document.getElementById('clearSel').onclick = () => { selected.clear(); renderTable(type); };
  content.querySelectorAll('[data-batch]').forEach(btn => {
    btn.onclick = () => runBatch(type, btn.dataset.batch);
  });
  document.getElementById('checkAll').onchange = e => {
    slice.forEach(({ index }) => e.target.checked ? selected.add(index) : selected.delete(index));
    renderTable(type);
  };
  document.getElementById('checkAll').checked = slice.length > 0 && slice.every(({ index }) => selected.has(index));
  content.querySelectorAll('.sortable').forEach(th => {
    th.onclick = () => {
      const col = Number(th.dataset.col);
      if (sort.col === col) sort.dir = sort.dir === 'asc' ? 'desc' : 'asc';
      else { sort.col = col; sort.dir = 'asc'; }
      renderTable(type);
    };
  });
  document.getElementById('pageSize').onchange = e => {
    state.pageSize[type] = Number(e.target.value);
    state.pageIndex[type] = 0;
    renderTable(type);
  };

  content.querySelector('tbody')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    const cb = e.target.closest('input[data-sel]');
    if (cb) {
      const idx = Number(cb.dataset.sel);
      cb.checked ? selected.add(idx) : selected.delete(idx);
      document.getElementById('selCount').textContent = selected.size;
      document.getElementById('batchBar').classList.toggle('hidden', selected.size === 0);
      return;
    }
    if (!btn) return;
    const act = btn.dataset.act;
    const idx = Number(btn.dataset.index);
    if (act === 'detail') openDetail(type, idx);
    if (act === 'edit') openEdit(type, idx);
    if (act === 'delete') confirmDelete(type, idx);
    if (act === 'toggle') toggleStatus(type, idx);
    if (act === 'unlock') unlockAccount(idx);
    if (act === 'auth') openRoleAuth(idx);
    if (act === 'items') openDictItems(idx);
    if (act === 'log') openLogDetail(type, idx);
  });

  const pager = document.getElementById('pager');
  const prev = document.createElement('button');
  prev.type = 'button'; prev.className = 'page'; prev.textContent = '‹';
  prev.disabled = page <= 0;
  prev.onclick = () => { state.pageIndex[type] = Math.max(0, page - 1); renderTable(type); };
  pager.appendChild(prev);
  for (let i = 0; i < totalPages; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'page' + (i === page ? ' active' : ''); b.textContent = String(i + 1);
    b.onclick = () => { state.pageIndex[type] = i; renderTable(type); };
    pager.appendChild(b);
  }
  const next = document.createElement('button');
  next.type = 'button'; next.className = 'page'; next.textContent = '›';
  next.disabled = page >= totalPages - 1;
  next.onclick = () => { state.pageIndex[type] = Math.min(totalPages - 1, page + 1); renderTable(type); };
  pager.appendChild(next);
}

function rowHtml(type, row, index, editable) {
  const selected = state.selected[type];
  const cells = row.map((v, i) => {
    if (type === 'users' && i === 0) {
      return `<td><div class="cell-user"><div class="avatar">${escapeHtml(v[0])}</div><div><strong>${escapeHtml(v)}</strong><small>${escapeHtml(row[2])}</small></div></div></td>`;
    }
    if (['正常', '成功', '登录成功'].includes(v)) return `<td><span class="tag">${v}</span></td>`;
    if (['停用', '失败', '密码错误', '已锁定'].includes(v)) return `<td><span class="tag red">${v}</span></td>`;
    if (['系统内置', '系统角色'].includes(v)) return `<td><span class="tag gold">${v}</span></td>`;
    return `<td>${escapeHtml(v)}</td>`;
  }).join('');

  let ops = '';
  if (!editable) {
    ops = `<button class="link" type="button" data-act="log" data-index="${index}">详情</button>`;
  } else {
    ops = `<button class="link" type="button" data-act="detail" data-index="${index}">详情</button>
      <button class="link" type="button" data-act="edit" data-index="${index}">编辑</button>`;
    if (['users', 'roles', 'dicts', 'configs'].includes(type)) {
      ops += `<button class="link" type="button" data-act="toggle" data-index="${index}">${row[tableConfigs[type].statusIndex] === '正常' ? '停用' : '启用'}</button>`;
    }
    if (type === 'accounts' && row[3] === '已锁定') {
      ops += `<button class="link" type="button" data-act="unlock" data-index="${index}">解锁</button>`;
    }
    if (type === 'roles') ops += `<button class="link" type="button" data-act="auth" data-index="${index}">授权</button>`;
    if (type === 'dicts') ops += `<button class="link" type="button" data-act="items" data-index="${index}">字典项</button>`;
    ops += `<button class="link danger" type="button" data-act="delete" data-index="${index}">删除</button>`;
  }

  return `<tr>
    <td class="check-col"><input type="checkbox" data-sel="${index}" ${selected.has(index) ? 'checked' : ''} /></td>
    ${cells}<td class="ops">${ops}</td></tr>`;
}

function runBatch(type, action) {
  const selected = [...state.selected[type]];
  if (!selected.length) return;
  const cfg = tableConfigs[type];
  if (action === 'delete') {
    return openConfirm('批量删除', `确定删除选中的 ${selected.length} 条记录？`, () => {
      selected.sort((a, b) => b - a).forEach(i => cfg.rows.splice(i, 1));
      state.selected[type].clear();
      pushOpLog(cfg.title, '批量删除', 'DELETE', `/api/system/${type}`, '成功');
      persist(); renderTable(type); toast('批量删除完成');
    });
  }
  const status = action === 'enable' ? '正常' : (type === 'accounts' ? '停用' : '停用');
  selected.forEach(i => {
    if (cfg.rows[i]) {
      if (type === 'accounts' && action === 'enable') cfg.rows[i][3] = '正常';
      else cfg.rows[i][cfg.statusIndex] = status;
    }
  });
  state.selected[type].clear();
  pushOpLog(cfg.title, action === 'enable' ? '批量启用' : '批量停用', 'PUT', `/api/system/${type}/batch`);
  persist(); renderTable(type); toast('批量操作完成');
}

function toggleStatus(type, index) {
  const cfg = tableConfigs[type];
  const row = cfg.rows[index];
  const cur = row[cfg.statusIndex];
  row[cfg.statusIndex] = cur === '正常' ? '停用' : '正常';
  if (type === 'users' || type === 'roles') row[row.length - 1] = nowStamp();
  pushOpLog(cfg.title, row[cfg.statusIndex] === '正常' ? '启用' : '停用', 'PUT', `/api/system/${type}/${index + 1}`);
  persist(); renderTable(type); toast(`已${row[cfg.statusIndex] === '正常' ? '启用' : '停用'}`);
}

function unlockAccount(index) {
  tableConfigs.accounts.rows[index][3] = '正常';
  pushOpLog('账号管理', '解锁账号', 'PUT', `/api/system/accounts/${index + 1}/unlock`);
  persist(); renderTable('accounts'); toast('账号已解锁');
}

function confirmDelete(type, index) {
  const name = tableConfigs[type].rows[index][0];
  openConfirm('确认删除', `确定删除「${name}」？`, () => {
    tableConfigs[type].rows.splice(index, 1);
    state.selected[type]?.delete(index);
    pushOpLog(tableConfigs[type].title, '删除', 'DELETE', `/api/system/${type}/${index + 1}`);
    persist(); renderTable(type); toast('已删除');
  });
}

function exportCsv(type, filtered) {
  const cfg = tableConfigs[type];
  const lines = [cfg.columns.join(',')];
  filtered.forEach(({ row }) => {
    lines.push(row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(','));
  });
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${type}-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
  pushOpLog(cfg.title, '导出 CSV', 'GET', `/api/system/${type}/export`);
  toast('CSV 已导出');
}

function openLogDetail(type, index) {
  const cfg = tableConfigs[type];
  const row = cfg.rows[index];
  const extra = type === 'operationLogs'
    ? `<div class="field full"><label>请求参数</label><pre class="code-block">${escapeHtml(JSON.stringify({ id: index + 1, demo: true, operator: row[0] }, null, 2))}</pre></div>
       <div class="field full"><label>响应摘要</label><pre class="code-block">${escapeHtml(JSON.stringify({ code: row[5] === '成功' ? 0 : 50000, message: row[5] }, null, 2))}</pre></div>`
    : `<div class="field full"><label>User-Agent</label><pre class="code-block">${escapeHtml(navigator.userAgent)}</pre></div>`;
  openModal('日志详情', `<div class="form-grid">${cfg.columns.map((c, i) => field(c, row[i])).join('')}${extra}</div>`, false);
}

function openRoleAuth(index) {
  const row = tableConfigs.roles.rows[index];
  const code = row[1];
  const current = new Set(rolePerms[code] || []);
  openModal(`角色授权 · ${row[0]}`, `
    <p class="confirm-text">勾选权限后保存。超级管理员默认拥有全部权限。</p>
    <div class="perm-grid">
      ${ALL_PERMS.map(p => `<label class="perm-item"><input type="checkbox" data-perm="${p}" ${current.has(p) ? 'checked' : ''}/> <span>${p}</span></label>`).join('')}
    </div>`, true, () => {
    rolePerms[code] = [...modalRoot.querySelectorAll('[data-perm]:checked')].map(x => x.dataset.perm);
    pushOpLog('角色管理', '分配权限', 'PUT', `/api/system/roles/${code}/perms`);
    persist();
    toast('权限已保存');
    return true;
  });
}

function normalizeDictItem(it, i = 0) {
  return {
    label: it.label ?? String(it),
    value: it.value ?? String(it),
    sortNo: Number(it.sortNo ?? (i + 1) * 10),
    status: it.status === '停用' ? '停用' : '正常',
    cssClass: it.cssClass || '',
    isDefault: !!it.isDefault
  };
}

function normalizeAllDictItems(map) {
  const out = {};
  Object.keys(map || {}).forEach(code => {
    out[code] = (map[code] || []).map((it, i) => normalizeDictItem(it, i));
  });
  return out;
}

function syncDictCounts() {
  tableConfigs.dicts.rows.forEach(row => {
    const code = row[1];
    if (!dictItems[code]) dictItems[code] = [];
    row[2] = String(dictItems[code].length);
  });
}

function sortedDictItems(code) {
  if (!dictItems[code]) dictItems[code] = [];
  return [...dictItems[code]].sort((a, b) => a.sortNo - b.sortNo || String(a.value).localeCompare(String(b.value)));
}

function dictBadge(it) {
  const cls = it.cssClass === 'success' || it.cssClass === 'danger' || it.cssClass === 'gold'
    ? it.cssClass : '';
  return `<span class="badge ${cls}">${escapeHtml(it.label)}</span>`;
}

function getDictGroup(code) {
  return dictMeta[code]?.group || '其他';
}

function setDictGroup(code, group) {
  if (!dictMeta[code]) dictMeta[code] = {};
  dictMeta[code].group = group || '其他';
}

function isDictPinned(code) {
  return state.dictPinned.includes(code);
}

function toggleDictPin(code) {
  if (isDictPinned(code)) state.dictPinned = state.dictPinned.filter(c => c !== code);
  else state.dictPinned = [code, ...state.dictPinned.filter(c => c !== code)].slice(0, 12);
  persist();
}

function filterDictEntries() {
  const rows = tableConfigs.dicts.rows;
  const kw = (state.dictKeyword || '').trim().toLowerCase();
  const group = state.dictGroupFilter || '全部';
  const status = state.dictStatusFilter || '全部';
  return rows.map((r, i) => ({ r, i, code: r[1], group: getDictGroup(r[1]) }))
    .filter(({ r, group: g }) => {
      if (group !== '全部' && g !== group) return false;
      if (status !== '全部' && r[3] !== status) return false;
      if (!kw) return true;
      return r[0].toLowerCase().includes(kw) || r[1].toLowerCase().includes(kw);
    })
    .sort((a, b) => {
      const pa = isDictPinned(a.code) ? 0 : 1;
      const pb = isDictPinned(b.code) ? 0 : 1;
      if (pa !== pb) return pa - pb;
      if (a.group !== b.group) return a.group.localeCompare(b.group, 'zh');
      return a.r[0].localeCompare(b.r[0], 'zh');
    });
}

function shiftDictGroup(dir) {
  let i = DICT_GROUP_PAGES.indexOf(state.dictGroupFilter);
  if (i < 0) i = 0;
  i = (i + dir + DICT_GROUP_PAGES.length) % DICT_GROUP_PAGES.length;
  state.dictGroupFilter = DICT_GROUP_PAGES[i];
  state.dictTypePage = 0;
  renderDictPage();
}

function renderDictPage() {
  syncDictCounts();
  const rows = tableConfigs.dicts.rows;
  if (!rows.length) state.selectedDictIndex = -1;
  else if (state.selectedDictIndex < 0 || state.selectedDictIndex >= rows.length) state.selectedDictIndex = 0;

  const filtered = filterDictEntries();
  const groupCounts = { 全部: rows.length, ...DICT_GROUP_OPTIONS.reduce((acc, g) => {
    acc[g] = rows.filter(r => getDictGroup(r[1]) === g).length;
    return acc;
  }, {}) };
  const currentGroup = state.dictGroupFilter || '全部';
  const groupIdx = Math.max(0, DICT_GROUP_PAGES.indexOf(currentGroup));
  const typePages = Math.max(1, Math.ceil(filtered.length / DICT_TYPE_PAGE_SIZE));
  if (state.dictTypePage >= typePages) state.dictTypePage = typePages - 1;
  if (state.dictTypePage < 0) state.dictTypePage = 0;
  const pageStart = state.dictTypePage * DICT_TYPE_PAGE_SIZE;
  const pageItems = filtered.slice(pageStart, pageStart + DICT_TYPE_PAGE_SIZE);

  content.innerHTML = `
    <div class="toolbar">
      <div class="filters dict-toolbar-filters">
        <input class="control search" id="dictSearch" placeholder="搜索名称 / 编码" value="${escapeAttr(state.dictKeyword || '')}" />
        <select class="control" id="dictStatusFilter">
          <option value="全部" ${state.dictStatusFilter === '全部' ? 'selected' : ''}>状态：全部</option>
          <option value="正常" ${state.dictStatusFilter === '正常' ? 'selected' : ''}>仅正常</option>
          <option value="停用" ${state.dictStatusFilter === '停用' ? 'selected' : ''}>仅停用</option>
        </select>
        <span class="muted">匹配 ${filtered.length} / ${rows.length} · 置顶常用优先</span>
      </div>
      <button class="btn primary" type="button" id="addDict">+ 新增字典</button>
    </div>
    <div class="tree-layout dict-layout">
      <div class="card panel tree-card dict-side">
        <div class="dict-group-pager">
          <button type="button" class="page" id="dictGroupPrev" title="上一分组">‹</button>
          <div class="dict-group-current">
            <strong>${escapeHtml(currentGroup)}</strong>
            <span class="muted">${groupCounts[currentGroup] || 0} 个 · ${groupIdx + 1}/${DICT_GROUP_PAGES.length}</span>
          </div>
          <button type="button" class="page" id="dictGroupNext" title="下一分组">›</button>
        </div>
        <div class="panel-title" style="margin-top:10px"><h3>字典类型</h3><span>${filtered.length} 个</span></div>
        <div class="dict-type-list" id="dictTypeList">
          ${pageItems.map(({ r, i, code, group }) => `
            <div class="dict-type-row ${i === state.selectedDictIndex ? 'active' : ''}" data-idx="${i}">
              <button type="button" class="dict-type-item" data-idx="${i}">
                <div class="dict-type-main">
                  <strong>${isDictPinned(code) ? '★ ' : ''}${escapeHtml(r[0])}</strong>
                  <code>${escapeHtml(code)}</code>
                </div>
                <div class="dict-type-meta">
                  <span class="badge">${escapeHtml(group)}</span>
                  <span class="badge ${r[3] === '正常' ? 'success' : 'danger'}">${escapeHtml(r[3])}</span>
                  <span class="muted">${escapeHtml(r[2])} 项</span>
                </div>
              </button>
              <button type="button" class="dict-pin-btn ${isDictPinned(code) ? 'on' : ''}" data-pin="${escapeAttr(code)}" title="${isDictPinned(code) ? '取消置顶' : '置顶常用'}">${isDictPinned(code) ? '★' : '☆'}</button>
            </div>`).join('') || '<div class="empty-cell">无匹配字典，试试切换分组或清空搜索</div>'}
        </div>
        <div class="dict-type-pager">
          <button type="button" class="page" id="dictTypePrev" ${state.dictTypePage <= 0 ? 'disabled' : ''}>‹</button>
          <span class="muted">${filtered.length ? state.dictTypePage + 1 : 0} / ${filtered.length ? typePages : 0}</span>
          <button type="button" class="page" id="dictTypeNext" ${state.dictTypePage >= typePages - 1 || !filtered.length ? 'disabled' : ''}>›</button>
        </div>
      </div>
      <div class="card panel" id="dictDetail"></div>
    </div>`;

  const keepFocus = id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.focus();
    if (el.setSelectionRange && typeof el.value === 'string') {
      const n = el.value.length;
      try { el.setSelectionRange(n, n); } catch (_) { /* ignore */ }
    }
  };

  document.getElementById('dictSearch').oninput = e => {
    state.dictKeyword = e.target.value;
    state.dictTypePage = 0;
    renderDictPage();
    keepFocus('dictSearch');
  };
  document.getElementById('dictStatusFilter').onchange = e => {
    state.dictStatusFilter = e.target.value;
    state.dictTypePage = 0;
    renderDictPage();
  };
  document.getElementById('dictGroupPrev').onclick = () => shiftDictGroup(-1);
  document.getElementById('dictGroupNext').onclick = () => shiftDictGroup(1);
  document.getElementById('dictTypePrev').onclick = () => {
    if (state.dictTypePage <= 0) return;
    state.dictTypePage -= 1;
    renderDictPage();
  };
  document.getElementById('dictTypeNext').onclick = () => {
    if (state.dictTypePage >= typePages - 1) return;
    state.dictTypePage += 1;
    renderDictPage();
  };
  document.getElementById('addDict').onclick = () => openCreate('dicts');
  document.querySelectorAll('#dictTypeList [data-pin]').forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      toggleDictPin(btn.dataset.pin);
      renderDictPage();
      toast(isDictPinned(btn.dataset.pin) ? '已置顶' : '已取消置顶');
    };
  });
  document.querySelectorAll('#dictTypeList .dict-type-item').forEach(btn => {
    btn.onclick = () => {
      state.selectedDictIndex = Number(btn.dataset.idx);
      state.dictItemKeyword = '';
      paintDictDetail();
      document.querySelectorAll('#dictTypeList .dict-type-row').forEach(x => {
        x.classList.toggle('active', Number(x.dataset.idx) === state.selectedDictIndex);
      });
    };
  });
  paintDictDetail();
}

function paintDictDetail() {
  const host = document.getElementById('dictDetail');
  if (!host) return;
  const rows = tableConfigs.dicts.rows;
  const idx = state.selectedDictIndex;
  if (idx < 0 || !rows[idx]) {
    host.innerHTML = `<div class="empty-cell" style="padding:40px">请选择左侧字典类型，或新增一个字典</div>`;
    return;
  }
  const row = rows[idx];
  const code = row[1];
  if (!dictItems[code]) dictItems[code] = [];
  const itemKw = (state.dictItemKeyword || '').trim().toLowerCase();
  const items = sortedDictItems(code).filter(it => {
    if (!itemKw) return true;
    return it.label.toLowerCase().includes(itemKw) || String(it.value).toLowerCase().includes(itemKw);
  });
  const enabled = sortedDictItems(code).filter(it => it.status === '正常');
  const def = enabled.find(it => it.isDefault) || enabled[0];

  host.innerHTML = `
    <div class="panel-title">
      <div>
        <h3>${escapeHtml(row[0])}</h3>
        <div class="muted" style="margin-top:4px">编码 <code>${escapeHtml(code)}</code> · 分组 ${escapeHtml(getDictGroup(code))} · 更新 ${escapeHtml(row[4])}</div>
      </div>
      <div class="filters">
        <button class="btn" type="button" id="editDictType">编辑类型</button>
        <button class="btn" type="button" id="toggleDictType">${row[3] === '正常' ? '停用类型' : '启用类型'}</button>
        <button class="btn danger" type="button" id="delDictType">删除</button>
      </div>
    </div>
    <div class="dict-preview">
      <div class="field" style="margin:0;min-width:200px">
        <label>前端预览（仅启用项）</label>
        <select class="control" id="dictPreviewSelect">
          ${enabled.map(it => `<option value="${escapeAttr(it.value)}" ${def && it.value === def.value ? 'selected' : ''}>${escapeHtml(it.label)}</option>`).join('') || '<option>无可用项</option>'}
        </select>
      </div>
      <div class="dict-preview-tags">${enabled.map(it => dictBadge(it)).join('') || '<span class="muted">无启用项</span>'}</div>
    </div>
    <div class="toolbar" style="margin:14px 0 10px;padding:0">
      <div class="filters">
        <input class="control search" id="dictItemSearch" placeholder="筛选标签 / 值" value="${escapeAttr(state.dictItemKeyword || '')}" />
      </div>
      <button class="btn primary" type="button" id="addDictItem">+ 新增字典项</button>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>排序</th><th>标签</th><th>值</th><th>样式</th><th>默认</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          ${items.map(it => {
            const realIdx = dictItems[code].indexOf(it);
            return `<tr class="${it.status === '停用' ? 'row-muted' : ''}">
              <td>${it.sortNo}</td>
              <td>${dictBadge(it)}</td>
              <td><code>${escapeHtml(it.value)}</code></td>
              <td>${escapeHtml(it.cssClass || '—')}</td>
              <td>${it.isDefault ? '<span class="badge gold">默认</span>' : '—'}</td>
              <td><span class="badge ${it.status === '正常' ? 'success' : 'danger'}">${escapeHtml(it.status)}</span></td>
              <td class="ops">
                <button class="link" type="button" data-act="edit" data-i="${realIdx}">编辑</button>
                <button class="link" type="button" data-act="up" data-i="${realIdx}">上移</button>
                <button class="link" type="button" data-act="down" data-i="${realIdx}">下移</button>
                <button class="link" type="button" data-act="def" data-i="${realIdx}">设默认</button>
                <button class="link" type="button" data-act="toggle" data-i="${realIdx}">${it.status === '正常' ? '停用' : '启用'}</button>
                <button class="link danger" type="button" data-act="del" data-i="${realIdx}">删除</button>
              </td>
            </tr>`;
          }).join('') || '<tr><td colspan="7" class="empty-cell">暂无字典项</td></tr>'}
        </tbody>
      </table>
    </div>`;

  document.getElementById('editDictType').onclick = () => openEdit('dicts', idx);
  document.getElementById('toggleDictType').onclick = () => {
    row[3] = row[3] === '正常' ? '停用' : '正常';
    row[4] = nowStamp();
    pushOpLog('数据字典', row[3] === '正常' ? '启用' : '停用', 'PUT', `/api/system/dicts/${code}/status`);
    persist(); renderDictPage(); toast(`字典类型已${row[3]}`);
  };
  document.getElementById('delDictType').onclick = () => {
    openConfirm('删除字典', `确认删除「${row[0]}」及其全部字典项？`, () => {
      delete dictItems[code];
      delete dictMeta[code];
      state.dictPinned = state.dictPinned.filter(c => c !== code);
      tableConfigs.dicts.rows.splice(idx, 1);
      state.selectedDictIndex = Math.min(idx, tableConfigs.dicts.rows.length - 1);
      pushOpLog('数据字典', '删除', 'DELETE', `/api/system/dicts/${code}`);
      persist(); renderDictPage(); toast('字典已删除');
    });
  };
  document.getElementById('dictItemSearch').oninput = e => {
    state.dictItemKeyword = e.target.value;
    paintDictDetail();
    document.getElementById('dictItemSearch')?.focus();
  };
  document.getElementById('addDictItem').onclick = () => openDictItemModal(code, -1);
  host.querySelectorAll('[data-act]').forEach(btn => {
    const i = Number(btn.dataset.i);
    const act = btn.dataset.act;
    btn.onclick = () => {
      if (act === 'edit') return openDictItemModal(code, i);
      if (act === 'del') {
        return openConfirm('删除字典项', `确认删除「${dictItems[code][i].label}」？`, () => {
          dictItems[code].splice(i, 1);
          touchDictType(idx);
          pushOpLog('数据字典', '删除字典项', 'DELETE', `/api/system/dicts/${code}/items/${i}`);
          persist(); renderDictPage(); toast('已删除');
        });
      }
      if (act === 'toggle') {
        dictItems[code][i].status = dictItems[code][i].status === '正常' ? '停用' : '正常';
        touchDictType(idx);
        persist(); paintDictDetail(); toast('状态已更新');
        return;
      }
      if (act === 'def') {
        dictItems[code].forEach((it, j) => { it.isDefault = j === i; });
        touchDictType(idx);
        persist(); paintDictDetail(); toast('已设为默认');
        return;
      }
      if (act === 'up' || act === 'down') {
        const ordered = sortedDictItems(code);
        const cur = dictItems[code][i];
        const pos = ordered.indexOf(cur);
        const swapWith = ordered[pos + (act === 'up' ? -1 : 1)];
        if (!swapWith) return toast('已到边界', 'warn');
        const tmp = cur.sortNo; cur.sortNo = swapWith.sortNo; swapWith.sortNo = tmp;
        touchDictType(idx);
        persist(); paintDictDetail();
      }
    };
  });
}

function touchDictType(idx) {
  const row = tableConfigs.dicts.rows[idx];
  if (!row) return;
  const code = row[1];
  row[2] = String((dictItems[code] || []).length);
  row[4] = nowStamp();
}

function openDictItemModal(code, index) {
  const isNew = index < 0;
  const it = isNew
    ? { label: '', value: '', sortNo: ((dictItems[code]?.length || 0) + 1) * 10, status: '正常', cssClass: '', isDefault: false }
    : { ...dictItems[code][index] };
  const body = `<div class="form-grid">
    ${field('标签', it.label, 'label')}
    ${field('值', it.value, 'value')}
    ${field('排序号', String(it.sortNo), 'sortNo')}
    <div class="field"><label>样式类</label>
      <select data-key="cssClass">
        <option value="" ${!it.cssClass ? 'selected' : ''}>无</option>
        <option value="success" ${it.cssClass === 'success' ? 'selected' : ''}>success</option>
        <option value="danger" ${it.cssClass === 'danger' ? 'selected' : ''}>danger</option>
        <option value="gold" ${it.cssClass === 'gold' ? 'selected' : ''}>gold</option>
      </select>
    </div>
    <div class="field"><label>状态</label>
      <select data-key="status"><option ${it.status === '正常' ? 'selected' : ''}>正常</option><option ${it.status === '停用' ? 'selected' : ''}>停用</option></select>
    </div>
    <div class="field"><label>默认项</label>
      <select data-key="isDefault"><option value="0" ${!it.isDefault ? 'selected' : ''}>否</option><option value="1" ${it.isDefault ? 'selected' : ''}>是</option></select>
    </div>
  </div>`;
  openModal(isNew ? '新增字典项' : '编辑字典项', body, true, () => {
    const label = val('label'); const value = val('value');
    if (!label || !value) { toast('请填写标签与值', 'warn'); return false; }
    const dup = dictItems[code].findIndex((x, j) => x.value === value && j !== index);
    if (dup >= 0) { toast('字典值已存在', 'warn'); return false; }
    const next = normalizeDictItem({
      label, value,
      sortNo: Number(val('sortNo') || 0),
      status: val('status'),
      cssClass: val('cssClass'),
      isDefault: val('isDefault') === '1'
    });
    if (next.isDefault) dictItems[code].forEach(x => { x.isDefault = false; });
    if (isNew) dictItems[code].push(next);
    else dictItems[code][index] = next;
    const typeIdx = tableConfigs.dicts.rows.findIndex(r => r[1] === code);
    touchDictType(typeIdx);
    pushOpLog('数据字典', isNew ? '新增字典项' : '修改字典项', isNew ? 'POST' : 'PUT', `/api/system/dicts/${code}/items`);
    persist();
    if (state.currentPage === 'dicts') renderDictPage();
    toast(isNew ? '字典项已添加' : '字典项已更新');
    return true;
  });
}

function openDictItems(index) {
  state.selectedDictIndex = index;
  state.dictItemKeyword = '';
  if (state.currentPage !== 'dicts') switchPage('dicts');
  else renderDictPage();
}

function closeDrawer() { drawerRoot.innerHTML = ''; }

function renderMenus() {
  content.innerHTML = `
    <div class="toolbar">
      <div class="filters">
        <input class="control search" id="menuSearch" placeholder="搜索菜单或权限标识" />
        <button class="btn" type="button" id="expandAll">展开全部</button>
        <button class="btn" type="button" id="collapseAll">全部收起</button>
      </div>
      <button class="btn primary" type="button" id="addMenu">+ 新增菜单</button>
    </div>
    <div class="tree-layout">
      <div class="card panel tree-card">
        <div class="panel-title"><h3>菜单结构</h3><span>共 ${countMenus(menuTree)} 个节点</span></div>
        <div id="menuTree" class="menu-tree"></div>
      </div>
      <div class="card panel" id="menuDetail"></div>
    </div>`;
  document.getElementById('expandAll').onclick = () => {
    walkMenus(menuTree, n => { if (n.children?.length) state.menuExpanded[n.id] = true; });
    paintMenuTree(); toast('已展开全部');
  };
  document.getElementById('collapseAll').onclick = () => {
    walkMenus(menuTree, n => { state.menuExpanded[n.id] = false; });
    paintMenuTree(); toast('已全部收起');
  };
  document.getElementById('addMenu').onclick = () => openModal('新增菜单', `
    <div class="form-grid">${field('菜单名称', '', 'name')}${field('菜单类型', '菜单', 'type')}${field('路由地址', '', 'route')}${field('权限标识', '', 'perm')}</div>`, true, () => {
    const label = val('name'); if (!label) { toast('请填写菜单名称', 'warn'); return false; }
    menuTree[0].children.push({
      id: 'm' + Date.now(), label, type: val('type') || '菜单', route: val('route'), name: '', component: '', perm: val('perm'), sort: '99', icon: '', desc: '新建菜单', children: []
    });
    pushOpLog('菜单权限', '新增菜单', 'POST', '/api/system/menus');
    persist(); paintMenuTree(); toast('菜单已创建'); return true;
  });
  document.getElementById('menuSearch').oninput = e => paintMenuTree(e.target.value.trim().toLowerCase());
  paintMenuDetail();
  paintMenuTree();
}

function walkMenus(nodes, fn) { nodes.forEach(n => { fn(n); if (n.children) walkMenus(n.children, fn); }); }
function findMenu(id, nodes = menuTree) {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.children) { const h = findMenu(id, n.children); if (h) return h; }
  }
  return null;
}

function paintMenuTree(keyword = '') {
  const root = document.getElementById('menuTree');
  if (!root) return;
  root.innerHTML = '';
  const walk = (nodes, depth) => {
    nodes.forEach(node => {
      const match = !keyword || node.label.toLowerCase().includes(keyword) || (node.perm || '').toLowerCase().includes(keyword);
      const hasChildren = !!node.children?.length;
      const expanded = !!state.menuExpanded[node.id];
      const childMatch = hasChildren && node.children.some(function has(n) {
        return (!keyword || n.label.toLowerCase().includes(keyword) || (n.perm || '').toLowerCase().includes(keyword)) || (n.children || []).some(has);
      });
      if (!match && !childMatch && keyword) return;
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'tree-node' + (state.selectedMenuId === node.id ? ' active' : '');
      row.style.paddingLeft = `${10 + depth * 14}px`;
      row.innerHTML = `<span class="caret">${hasChildren ? (expanded || keyword ? '▾' : '▸') : '·'}</span><span>${escapeHtml(node.label)}</span><small>${escapeHtml(node.type)}</small>`;
      row.onclick = () => { state.selectedMenuId = node.id; paintMenuTree(keyword); paintMenuDetail(); };
      row.querySelector('.caret').onclick = e => {
        if (!hasChildren) return;
        e.stopPropagation();
        state.menuExpanded[node.id] = !state.menuExpanded[node.id];
        paintMenuTree(keyword);
      };
      root.appendChild(row);
      if (hasChildren && (expanded || keyword)) walk(node.children, depth + 1);
    });
  };
  walk(menuTree, 0);
}

function paintMenuDetail() {
  const panel = document.getElementById('menuDetail');
  if (!panel) return;
  const node = findMenu(state.selectedMenuId) || menuTree[0];
  panel.innerHTML = `
    <div class="panel-title"><h3>菜单详情</h3><span class="tag">${escapeHtml(node.type)}</span></div>
    <div class="form-grid" id="menuFormFields">
      ${field('菜单名称', node.label, 'name')}${field('菜单类型', node.type, 'type')}
      ${field('路由地址', node.route || '', 'route')}${field('路由名称', node.name || '', 'routeName')}
      ${field('组件路径', node.component || '', 'component')}${field('权限标识', node.perm || '', 'perm')}
      ${field('排序值', node.sort || '', 'sort')}${field('图标', node.icon || '', 'icon')}
      <div class="field full"><label>说明</label><textarea rows="4" data-key="desc">${escapeHtml(node.desc || '')}</textarea></div>
    </div>
    <div class="actions">
      <button class="btn" type="button" id="moveUp">上移</button>
      <button class="btn" type="button" id="moveDown">下移</button>
      <button class="btn primary" type="button" id="saveMenu">保存修改</button>
    </div>`;
  document.getElementById('saveMenu').onclick = () => {
    node.label = qs('name') || node.label;
    node.type = qs('type') || node.type;
    node.route = qs('route'); node.name = qs('routeName'); node.component = qs('component');
    node.perm = qs('perm'); node.sort = qs('sort'); node.icon = qs('icon'); node.desc = qs('desc');
    pushOpLog('菜单权限', '修改菜单', 'PUT', `/api/system/menus/${node.id}`);
    persist(); paintMenuTree(document.getElementById('menuSearch')?.value.trim().toLowerCase() || ''); paintMenuDetail();
    toast('菜单配置已保存');
  };
  document.getElementById('moveUp').onclick = () => moveMenu(node.id, -1);
  document.getElementById('moveDown').onclick = () => moveMenu(node.id, 1);
  function qs(k) { return document.querySelector(`#menuFormFields [data-key="${k}"]`)?.value.trim() || ''; }
}

function moveMenu(id, dir) {
  const moveIn = nodes => {
    const i = nodes.findIndex(n => n.id === id);
    if (i >= 0) {
      const j = i + dir;
      if (j < 0 || j >= nodes.length) return true;
      [nodes[i], nodes[j]] = [nodes[j], nodes[i]];
      return true;
    }
    return nodes.some(n => n.children && moveIn(n.children));
  };
  if (moveIn(menuTree)) { persist(); paintMenuTree(); paintMenuDetail(); toast(dir < 0 ? '已上移' : '已下移'); }
}

function field(label, value = '', key = '') {
  return `<div class="field"><label>${label}</label><input data-key="${key}" value="${escapeAttr(value)}" /></div>`;
}
function userForm(row = ['', '', '', '超级管理员', '正常', '']) {
  return `<div class="form-grid">${field('姓名', row[0], 'name')}${field('用户编码', row[1], 'code')}${field('邮箱', row[2], 'email')}
    <div class="field"><label>角色</label><select data-key="role">${['超级管理员', '系统管理员', '运营人员', '审计人员'].map(r => `<option ${row[3] === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
    <div class="field"><label>状态</label><select data-key="status"><option ${row[4] === '正常' ? 'selected' : ''}>正常</option><option ${row[4] === '停用' ? 'selected' : ''}>停用</option></select></div></div>`;
}
function roleForm(row = ['', '', '业务角色', '0', '正常', '']) {
  return `<div class="form-grid">${field('角色名称', row[0], 'name')}${field('角色编码', row[1], 'code')}
    <div class="field"><label>类型</label><select data-key="type"><option>业务角色</option><option>系统角色</option><option>系统内置</option></select></div>
    <div class="field"><label>状态</label><select data-key="status"><option>正常</option><option>停用</option></select></div>
    <div class="field full"><label>说明</label><textarea rows="3" data-key="desc">${escapeHtml(row[5] || '')}</textarea></div></div>`;
}
function accountForm(row = ['', '用户名密码', '', '正常', '', '']) {
  return `<div class="form-grid">${field('所属用户', row[2], 'user')}${field('登录标识', row[0], 'login')}${field('账号类型', row[1], 'type')}${field('初始密码', '', 'pwd')}
    <div class="field"><label>状态</label><select data-key="status"><option>正常</option><option>已锁定</option><option>停用</option></select></div></div>`;
}
function dictForm(row = ['', '', '0', '正常', ''], group = '系统') {
  const g = group || getDictGroup(row[1]) || '系统';
  return `<div class="form-grid">${field('字典名称', row[0], 'name')}${field('字典编码', row[1], 'code')}
    <div class="field"><label>业务分组</label>
      <select data-key="group">${DICT_GROUP_OPTIONS.map(x => `<option ${x === g ? 'selected' : ''}>${x}</option>`).join('')}</select>
    </div>
    <div class="field"><label>状态</label><select data-key="status"><option ${row[3] === '正常' ? 'selected' : ''}>正常</option><option ${row[3] === '停用' ? 'selected' : ''}>停用</option></select></div>
    <p class="field full muted" style="margin:0">分组用于字典过多时按模块筛选；不参与编码唯一性。</p></div>`;
}
function configForm(row = ['', '', '', '字符串', '正常']) {
  return `<div class="form-grid">${field('参数名称', row[0], 'name')}${field('参数键', row[1], 'key')}${field('参数值', row[2], 'value')}
    <div class="field"><label>值类型</label><select data-key="type"><option>字符串</option><option>数字</option><option>布尔</option></select></div></div>`;
}

function openCreate(type) {
  const map = {
    users: ['新增用户', userForm(), () => collect(['name', 'code'], r => [r.name, r.code, r.email || `${r.code}@peanut.dev`, r.role, r.status, nowStamp()])],
    accounts: ['新增账号', accountForm(), () => collect(['login', 'user'], r => [r.login, r.type || '用户名密码', r.user, r.status, nowStamp(), '127.0.0.1'])],
    roles: ['新增角色', roleForm(), () => collect(['name', 'code'], r => [r.name, r.code, r.type, '0', r.status, r.desc])],
    dicts: ['新增字典', dictForm(), () => collect(['name', 'code'], r => {
      if (tableConfigs.dicts.rows.some(x => x[1] === r.code)) { toast('字典编码已存在', 'warn'); return null; }
      dictItems[r.code] = [];
      setDictGroup(r.code, r.group || '其他');
      return [r.name, r.code, '0', r.status, nowStamp()];
    })],
    configs: ['新增参数', configForm(), () => collect(['name', 'key'], r => [r.name, r.key, r.value, r.type, '正常'])]
  };
  const [title, body, collector] = map[type];
  openModal(title, body, true, () => {
    const row = collector(); if (!row) return false;
    tableConfigs[type].rows.unshift(row);
    state.pageIndex[type] = 0;
    pushOpLog(tableConfigs[type].title, '新增', 'POST', `/api/system/${type}`);
    persist();
    if (type === 'dicts') {
      state.selectedDictIndex = 0;
      if (state.currentPage === 'dicts') renderDictPage(); else switchPage('dicts');
    } else if (state.currentPage === type) renderTable(type);
    else switchPage(type);
    toast('保存成功'); return true;
  });
}

function openEdit(type, index) {
  const row = tableConfigs[type].rows[index];
  const map = {
    users: ['编辑用户', userForm(row), () => collect(['name', 'code'], r => [r.name, r.code, r.email, r.role, r.status, nowStamp()])],
    accounts: ['编辑账号', accountForm(row), () => collect(['login', 'user'], r => [r.login, r.type, r.user, r.status, row[4], row[5]])],
    roles: ['编辑角色', roleForm(row), () => collect(['name', 'code'], r => [r.name, r.code, r.type, row[3], r.status, r.desc])],
    dicts: ['编辑字典', dictForm(row, getDictGroup(row[1])), () => collect(['name', 'code'], r => {
      const oldCode = row[1];
      if (r.code !== oldCode) {
        if (tableConfigs.dicts.rows.some((x, i) => i !== index && x[1] === r.code)) {
          toast('字典编码已存在', 'warn');
          return null;
        }
        dictItems[r.code] = dictItems[oldCode] || [];
        delete dictItems[oldCode];
        dictMeta[r.code] = { ...(dictMeta[oldCode] || {}), group: r.group || '其他' };
        delete dictMeta[oldCode];
        state.dictPinned = state.dictPinned.map(c => c === oldCode ? r.code : c);
      } else {
        setDictGroup(r.code, r.group || '其他');
      }
      return [r.name, r.code, String((dictItems[r.code] || []).length), r.status, nowStamp()];
    })],
    configs: ['编辑参数', configForm(row), () => collect(['name', 'key'], r => [r.name, r.key, r.value, r.type, '正常'])]
  };
  const [title, body, collector] = map[type];
  openModal(title, body, true, () => {
    const next = collector(); if (!next) return false;
    tableConfigs[type].rows[index] = next;
    pushOpLog(tableConfigs[type].title, '修改', 'PUT', `/api/system/${type}/${index + 1}`);
    persist();
    if (type === 'dicts') renderDictPage();
    else renderTable(type);
    toast('已更新'); return true;
  });
}

function openDetail(type, index) {
  const cfg = tableConfigs[type];
  openModal('详情信息', `<div class="form-grid">${cfg.columns.map((c, i) => field(c, cfg.rows[index][i])).join('')}</div>`, false);
}

function collect(required, builder) {
  const data = {};
  modalRoot.querySelectorAll('[data-key]').forEach(el => { data[el.dataset.key] = el.value.trim(); });
  for (const k of required) {
    if (!data[k]) { toast(`请填写必填项`, 'warn'); return null; }
  }
  return builder(data);
}

function val(key) {
  return modalRoot.querySelector(`[data-key="${key}"]`)?.value.trim() || '';
}

function openModal(title, body, save = true, onSave = null) {
  modalRoot.innerHTML = `<div class="modal-overlay" id="modalOverlay"><div class="modal" role="dialog">
    <div class="modal-head"><h3>${escapeHtml(title)}</h3><button class="icon-btn" type="button" id="modalClose">×</button></div>
    <div class="modal-body">${body}</div>
    <div class="actions"><button class="btn" type="button" id="modalCancel">取消</button>
      ${save ? '<button class="btn primary" type="button" id="modalSave">保存</button>' : ''}</div>
  </div></div>`;
  document.getElementById('modalOverlay').onclick = e => { if (e.target.id === 'modalOverlay') closeModal(); };
  document.getElementById('modalClose').onclick = closeModal;
  document.getElementById('modalCancel').onclick = closeModal;
  const saveBtn = document.getElementById('modalSave');
  if (saveBtn) saveBtn.onclick = () => {
    if (onSave && onSave() === false) return;
    if (!onSave) toast('保存成功');
    closeModal();
  };
  setTimeout(() => modalRoot.querySelector('input,select,textarea')?.focus(), 20);
}
function closeModal() { modalRoot.innerHTML = ''; }
function openConfirm(title, message, onOk) {
  openModal(title, `<p class="confirm-text">${escapeHtml(message)}</p>`, true, () => { onOk(); return true; });
  const s = document.getElementById('modalSave'); if (s) s.textContent = '确认';
}

function openShortcutsHelp() {
  openModal('快捷键', `<div class="shortcut-list">
    <div><kbd>Ctrl/⌘</kbd> + <kbd>K</kbd><span>命令面板</span></div>
    <div><kbd>?</kbd><span>打开本帮助</span></div>
    <div><kbd>Esc</kbd><span>关闭弹窗 / 浮层 / 侧栏</span></div>
  </div>`, false);
}

function openProfileModal() {
  openModal('个人资料', `<div class="form-grid">${field('显示名称', state.profile.displayName, 'displayName')}${field('登录名', state.profile.loginName, 'loginName')}</div>`, true, () => {
    const name = val('displayName'); if (!name) { toast('显示名称不能为空', 'warn'); return false; }
    state.profile.displayName = name;
    state.profile.loginName = val('loginName') || state.profile.loginName;
    persist(); syncProfileUi(); toast('资料已保存'); return true;
  });
}

function syncProfileUi() {
  const n = state.profile.displayName;
  const avatar = n[0] || '路';
  ['sidebarDisplayName'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = n; });
  ['sidebarAvatar', 'topAvatar'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = avatar; });
  const top = document.getElementById('topUsername'); if (top) top.textContent = state.profile.loginName;
}

function togglePopover(id, renderer, anchor) {
  if (document.getElementById(id)) { document.getElementById(id).remove(); return; }
  closePopover();
  const el = document.createElement('div');
  el.id = id; el.className = 'popover'; el.onclick = e => e.stopPropagation();
  renderer(el); document.body.appendChild(el);
  const btn = anchor || document.getElementById(id === 'notificationPopover' ? 'notificationBtn' : id === 'sidebarPopover' ? 'sidebarMoreBtn' : 'userMenuBtn');
  const rect = btn.getBoundingClientRect();
  el.style.top = `${rect.bottom + 8}px`;
  el.style.right = `${Math.max(12, window.innerWidth - rect.right)}px`;
}
function closePopover() { ['notificationPopover', 'userPopover', 'sidebarPopover'].forEach(id => document.getElementById(id)?.remove()); }

function renderNotificationPanel(el) {
  el.innerHTML = `<div class="popover-head"><strong>通知</strong><button type="button" class="link" id="markAllRead">全部已读</button></div>
    <div class="popover-list">${state.notifications.map(n => `
      <button type="button" class="notify-item ${n.unread ? 'unread' : ''}" data-id="${n.id}">
        <strong>${escapeHtml(n.title)}</strong><span>${escapeHtml(n.desc)}</span><small>${escapeHtml(n.time)}</small>
      </button>`).join('')}</div>
    <div class="popover-foot">未读 ${state.notifications.filter(n => n.unread).length} 条</div>`;
  el.querySelector('#markAllRead').onclick = () => {
    state.notifications.forEach(n => { n.unread = false; });
    persist(); updateNotificationBadge(); renderNotificationPanel(el); toast('已全部已读');
  };
  el.querySelectorAll('.notify-item').forEach(btn => {
    btn.onclick = () => {
      const item = state.notifications.find(n => n.id === Number(btn.dataset.id));
      if (!item) return;
      item.unread = false; persist(); updateNotificationBadge(); closePopover();
      if (item.page) switchPage(item.page);
      toast(`已查看：${item.title}`);
    };
  });
}

function renderUserMenu(el) {
  el.innerHTML = `<div class="popover-head"><strong>${escapeHtml(state.profile.loginName)}</strong><span>超级管理员</span></div>
    <button type="button" class="popover-action" data-act="profile">个人资料</button>
    <button type="button" class="popover-action" data-act="lock">锁定屏幕</button>
    <button type="button" class="popover-action" data-act="reset">重置演示数据</button>
    <button type="button" class="popover-action danger" data-act="logout">退出登录</button>`;
  el.querySelectorAll('.popover-action').forEach(btn => {
    btn.onclick = () => {
      const a = btn.dataset.act; closePopover();
      if (a === 'logout') logout();
      if (a === 'lock') showLock();
      if (a === 'profile') openProfileModal();
      if (a === 'reset') resetDemoData();
    };
  });
}

function renderSidebarMore(el) {
  el.innerHTML = `<button type="button" class="popover-action" data-act="lock">锁定屏幕</button>
    <button type="button" class="popover-action danger" data-act="logout">退出登录</button>`;
  el.querySelectorAll('.popover-action').forEach(btn => {
    btn.onclick = () => { closePopover(); btn.dataset.act === 'logout' ? logout() : showLock(); };
  });
}

function updateNotificationBadge() {
  const badge = document.querySelector('#notificationBtn i');
  if (badge) badge.style.display = state.notifications.some(n => n.unread) ? 'block' : 'none';
}

function openCommandPalette() {
  if (document.getElementById('commandPalette')) { document.getElementById('commandInput')?.focus(); return; }
  const wrap = document.createElement('div');
  wrap.id = 'commandPalette'; wrap.className = 'command-overlay';
  wrap.innerHTML = `<div class="command-panel"><div class="command-search"><span>⌕</span><input id="commandInput" placeholder="搜索菜单、用户..." autocomplete="off" /></div>
    <div class="command-list" id="commandList"></div>
    <div class="command-hint"><span>↑↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span></div></div>`;
  document.body.appendChild(wrap);
  wrap.onclick = e => { if (e.target === wrap) closeCommandPalette(); };
  const input = document.getElementById('commandInput');
  const list = document.getElementById('commandList');
  let active = 0;
  const itemsOf = () => {
    const kw = input.value.trim().toLowerCase();
    const nav = Object.entries(pages).map(([key, p]) => ({ kind: 'page', key, title: p.title, group: '页面' }))
      .filter(x => !kw || x.title.toLowerCase().includes(kw) || x.key.includes(kw));
    const users = tableConfigs.users.rows
      .map((r, i) => ({ kind: 'user', key: 'users', title: r[0], group: '用户', code: r[1], index: i }))
      .filter(x => kw && (x.title.toLowerCase().includes(kw) || String(x.code).toLowerCase().includes(kw)));
    return [...nav, ...users];
  };
  const renderList = () => {
    const items = itemsOf();
    if (!items.length) { list.innerHTML = '<div class="command-empty">无匹配结果</div>'; return; }
    if (active >= items.length) active = 0;
    list.innerHTML = items.map((x, i) => `<button type="button" class="command-item ${i === active ? 'active' : ''}" data-i="${i}">
      <strong>${escapeHtml(x.title)}</strong><span>${escapeHtml(x.group)}</span></button>`).join('');
    list.querySelectorAll('.command-item').forEach((btn, i) => {
      btn.onmouseenter = () => { active = i; renderList(); };
      btn.onclick = () => activate(items[i]);
    });
  };
  const activate = item => {
    closeCommandPalette();
    if (item.kind === 'page') switchPage(item.key);
    else { switchPage('users'); toast(`已定位用户：${item.title}`); }
  };
  input.oninput = () => { active = 0; renderList(); };
  input.onkeydown = e => {
    const items = itemsOf();
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(items.length - 1, active + 1); renderList(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); renderList(); }
    if (e.key === 'Enter') { e.preventDefault(); if (items[active]) activate(items[active]); }
  };
  renderList(); setTimeout(() => input.focus(), 20);
}
function closeCommandPalette() { document.getElementById('commandPalette')?.remove(); }

let toastTimer;
function toast(text, type = 'info') {
  const el = document.getElementById('toast');
  el.textContent = text; el.dataset.type = type; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function nowStamp() {
  const d = new Date(); const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function escapeHtml(s) {
  return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
function escapeAttr(s) { return escapeHtml(s).replaceAll("'", '&#39;'); }
