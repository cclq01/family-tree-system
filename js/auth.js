/* ==================== 认证与权限系统 ==================== */
const Auth = {
  currentUser: null,

  init() {
    const saved = localStorage.getItem('ft_current_user');
    if (saved) {
      try { this.currentUser = JSON.parse(saved); } catch { this.currentUser = null; }
    }
  },

  isLoggedIn() { return !!this.currentUser; },

  login(username, password) {
    const users = Store.get('ft_users') || [];
    const user = users.find(u => u.username === username && u.password === Store._hash(password));
    if (!user) return { success: false, error: '用户名或密码错误' };
    this.currentUser = { ...user };
    delete this.currentUser.password;
    localStorage.setItem('ft_current_user', JSON.stringify(this.currentUser));
    return { success: true };
  },

  register(username, password, name) {
    const users = Store.get('ft_users') || [];
    if (users.find(u => u.username === username)) return { success: false, error: '用户名已存在' };
    const newUser = {
      id: Store.genId(), username, password: Store._hash(password),
      name, role: 'member', avatar: '👤', createdAt: Date.now()
    };
    users.push(newUser);
    Store.set('ft_users', users);
    return { success: true };
  },

  logout() {
    this.currentUser = null;
    localStorage.removeItem('ft_current_user');
  },

  getUser() { return this.currentUser; },

  // 权限检查
  ROLES: {
    super_admin: { level: 100, label: '平台管理员' },
    total_admin: { level: 80, label: '总族长' },
    branch_admin: { level: 60, label: '支系管理员' },
    member: { level: 20, label: '普通成员' },
    visitor: { level: 10, label: '访客' }
  },

  hasRole(requiredRole, treeId) {
    if (!this.currentUser) return false;
    const userRole = this.getUserRole(treeId);
    return (this.ROLES[userRole]?.level || 0) >= (this.ROLES[requiredRole]?.level || 0);
  },

  getUserRole(treeId) {
    if (!this.currentUser) return 'visitor';
    if (this.currentUser.role === 'super_admin') return 'super_admin';
    // 检查在特定族谱中的角色
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree) return 'visitor';
    if (tree.createdBy === this.currentUser.id) return 'total_admin';
    const perm = tree.permissions?.find(p => p.userId === this.currentUser.id);
    return perm ? perm.role : 'member';
  },

  isSuperAdmin() { return this.currentUser?.role === 'super_admin'; },

  // 获取用户在某支系的管理权限
  getBranchPerm(treeId, branchId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree) return null;
    return tree.permissions?.find(p => p.userId === this.currentUser?.id && p.branchId === branchId);
  },

  // 分配权限
  assignRole(treeId, userId, role, branchId = null) {
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === treeId);
      if (!tree) return;
      if (!tree.permissions) tree.permissions = [];
      const idx = tree.permissions.findIndex(p => p.userId === userId && p.branchId === branchId);
      if (idx >= 0) {
        tree.permissions[idx].role = role;
      } else {
        tree.permissions.push({ userId, role, branchId, assignedAt: Date.now() });
      }
    });
  },

  removeRole(treeId, userId, branchId = null) {
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === treeId);
      if (!tree?.permissions) return;
      tree.permissions = tree.permissions.filter(p => !(p.userId === userId && p.branchId === branchId));
    });
  },

  getUsers() {
    const users = Store.get('ft_users') || [];
    return users.map(u => ({ ...u, password: undefined }));
  }
};
