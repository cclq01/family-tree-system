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
    if (user.status === 'pending') return { success: false, error: '账号正在等待管理员审批，请耐心等待' };
    if (user.status === 'rejected') return { success: false, error: '账号已被管理员拒绝' };
    this.currentUser = { ...user };
    delete this.currentUser.password;
    localStorage.setItem('ft_current_user', JSON.stringify(this.currentUser));
    return { success: true };
  },

  register(username, password, name, extra = {}) {
    const users = Store.get('ft_users') || [];
    if (users.find(u => u.username === username)) return { success: false, error: '用户名已存在' };

    // 第一个注册的用户自动成为超级管理员
    const isFirstUser = users.length === 0;
    const newUser = {
      id: Store.genId(),
      username,
      password: Store._hash(password),
      name,
      avatar: '👤',
      role: isFirstUser ? 'super_admin' : 'member',
      status: isFirstUser ? 'approved' : 'pending', // 非管理员需要审批
      phone: extra.phone || '',
      address: extra.address || '',
      bio: extra.bio || '',
      createdAt: Date.now()
    };
    users.push(newUser);
    Store.set('ft_users', users);

    if (isFirstUser) {
      return { success: true, isFirstUser: true };
    }
    return { success: true, pending: true };
  },

  // 修改密码
  changePassword(oldPassword, newPassword) {
    const users = Store.get('ft_users') || [];
    const user = users.find(u => u.id === this.currentUser?.id);
    if (!user) return { success: false, error: '用户不存在' };
    if (user.password !== Store._hash(oldPassword)) return { success: false, error: '原密码错误' };
    if (newPassword.length < 6) return { success: false, error: '新密码至少6位' };
    user.password = Store._hash(newPassword);
    Store.set('ft_users', users);
    return { success: true };
  },

  // 更新用户资料
  updateProfile(data) {
    const users = Store.get('ft_users') || [];
    const user = users.find(u => u.id === this.currentUser?.id);
    if (!user) return { success: false, error: '用户不存在' };
    if (data.name) user.name = data.name;
    if (data.phone !== undefined) user.phone = data.phone;
    if (data.address !== undefined) user.address = data.address;
    if (data.bio !== undefined) user.bio = data.bio;
    if (data.avatar) user.avatar = data.avatar;
    Store.set('ft_users', users);
    // 更新当前用户缓存
    this.currentUser = { ...user };
    delete this.currentUser.password;
    localStorage.setItem('ft_current_user', JSON.stringify(this.currentUser));
    return { success: true };
  },

  logout() {
    this.currentUser = null;
    localStorage.removeItem('ft_current_user');
  },

  getUser() { return this.currentUser; },

  // 权限检查
  ROLES: {
    super_admin: { level: 100, label: '超级管理员' },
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

  // 检查用户是否已审批通过
  isApproved() {
    return this.currentUser?.status === 'approved' || this.currentUser?.role === 'super_admin';
  },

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

  // 管理员：获取所有用户
  getUsers() {
    const users = Store.get('ft_users') || [];
    return users.map(u => ({ ...u, password: undefined }));
  },

  // 管理员：获取待审批用户
  getPendingUsers() {
    const users = Store.get('ft_users') || [];
    return users.filter(u => u.status === 'pending').map(u => ({ ...u, password: undefined }));
  },

  // 管理员：审批用户
  approveUser(userId) {
    const users = Store.get('ft_users') || [];
    const user = users.find(u => u.id === userId);
    if (user) {
      user.status = 'approved';
      Store.set('ft_users', users);
      return { success: true };
    }
    return { success: false, error: '用户不存在' };
  },

  // 管理员：拒绝用户
  rejectUser(userId) {
    const users = Store.get('ft_users') || [];
    const user = users.find(u => u.id === userId);
    if (user) {
      user.status = 'rejected';
      Store.set('ft_users', users);
      return { success: true };
    }
    return { success: false, error: '用户不存在' };
  },

  // 管理员：删除用户
  deleteUser(userId) {
    const users = Store.get('ft_users') || [];
    const idx = users.findIndex(u => u.id === userId);
    if (idx >= 0) {
      users.splice(idx, 1);
      Store.set('ft_users', users);
      return { success: true };
    }
    return { success: false, error: '用户不存在' };
  },

  // 管理员：修改用户角色
  setUserRole(userId, role) {
    const users = Store.get('ft_users') || [];
    const user = users.find(u => u.id === userId);
    if (user) {
      user.role = role;
      Store.set('ft_users', users);
      return { success: true };
    }
    return { success: false, error: '用户不存在' };
  },

  // 用户：申请加入族谱
  requestJoinTree(treeId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree) return { success: false, error: '族谱不存在' };
    if (!tree.joinRequests) tree.joinRequests = [];
    if (tree.joinRequests.find(r => r.userId === this.currentUser?.id)) {
      return { success: false, error: '您已提交过申请，请等待审批' };
    }
    if (tree.members?.some(m => m.userId === this.currentUser?.id)) {
      return { success: false, error: '您已是该族谱成员' };
    }
    tree.joinRequests.push({
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      requestedAt: Date.now(),
      status: 'pending'
    });
    Store.set('ft_trees', trees);
    return { success: true };
  },

  // 管理员：获取族谱加入申请
  getTreeJoinRequests(treeId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    return tree?.joinRequests?.filter(r => r.status === 'pending') || [];
  },

  // 管理员：审批族谱加入申请
  approveJoinRequest(treeId, userId) {
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === treeId);
      if (!tree) return;
      const req = tree.joinRequests?.find(r => r.userId === userId);
      if (req) req.status = 'approved';
      // 添加到成员列表
      if (!tree.members) tree.members = [];
      if (!tree.members.find(m => m.userId === userId)) {
        tree.members.push({ userId, joinedAt: Date.now(), role: 'member' });
      }
    });
    return { success: true };
  },

  // 管理员：拒绝族谱加入申请
  rejectJoinRequest(treeId, userId) {
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === treeId);
      if (!tree) return;
      const req = tree.joinRequests?.find(r => r.userId === userId);
      if (req) req.status = 'rejected';
    });
    return { success: true };
  },

  // 获取用户已加入的族谱
  getUserTrees() {
    const user = this.currentUser;
    if (!user) return [];
    const trees = Store.get('ft_trees') || [];
    return trees.filter(t =>
      t.createdBy === user.id ||
      t.members?.some(m => m.userId === user.id) ||
      this.isSuperAdmin()
    );
  },

  // 获取可加入的族谱（管理员创建的公开族谱）
  getAvailableTrees() {
    const user = this.currentUser;
    if (!user) return [];
    const trees = Store.get('ft_trees') || [];
    return trees.filter(t =>
      t.privacy !== 'private' &&
      t.createdBy !== user.id &&
      !t.members?.some(m => m.userId === user.id)
    );
  }
};
