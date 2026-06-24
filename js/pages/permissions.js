/* ==================== 权限管理页 ==================== */
const PermissionsPage = {
  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree) { Router.navigate('/dashboard'); return; }

    const users = Auth.getUsers();
    const perms = tree.permissions || [];
    const branches = tree.members?.filter(m => !m.parentId) || [];
    const t = k => I18n.t(k);

    UI.setTitle(t('perms.title'));
    UI.render(`
      <div class="card" style="margin-bottom:var(--sp-lg)">
        <div class="card-header">
          <h3>当前权限分配</h3>
          <button class="btn btn-primary btn-sm" onclick="PermissionsPage.assignPerm()">＋ 分配管理员</button>
        </div>
        <div class="card-body">
          <div class="table-wrap">
            <table>
              <thead><tr><th>用户</th><th>角色</th><th>管辖支系</th><th>分配时间</th><th>操作</th></tr></thead>
              <tbody>
                <tr>
                  <td>${tree.createdBy === Auth.getUser()?.id ? '我' : '创建者'}</td>
                  <td><span class="tag tag-primary">总族长</span></td>
                  <td>全部</td>
                  <td>${UI.formatDate(tree.createdAt)}</td>
                  <td>—</td>
                </tr>
                ${perms.map(p => {
                  const user = users.find(u => u.id === p.userId);
                  const branch = branches.find(b => b.id === p.branchId);
                  return `<tr>
                    <td>${user?.name || p.userId}</td>
                    <td><span class="tag tag-info">${Auth.ROLES[p.role]?.label || p.role}</span></td>
                    <td>${branch ? branch.name : '全部'}</td>
                    <td>${UI.formatTime(p.assignedAt)}</td>
                    <td><button class="btn btn-text btn-sm" onclick="PermissionsPage.removePerm('${p.userId}','${p.branchId || ''}')">移除</button></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>支系管理</h3></div>
        <div class="card-body">
          <p style="color:var(--text-secondary);margin-bottom:var(--sp-md)">每个支系可独立管理，支系管理员只能管理自己支系的成员和动态</p>
          <div class="perm-tree">
            ${branches.map(b => `
              <div class="perm-node">
                <div class="perm-node-info">
                  <div class="perm-node-name">${b.name}</div>
                  <div class="perm-node-role">${tree.members?.filter(m => m.parentId === b.id).length || 0} 名直系后代</div>
                </div>
                <span class="tag tag-success">支系</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `);
  },

  assignPerm() {
    const treeId = Store.get('ft_current_tree');
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    const users = Auth.getUsers().filter(u => u.id !== Auth.getUser()?.id);
    const branches = tree?.members?.filter(m => !m.parentId) || [];

    UI.formModal({
      title: '分配管理员',
      fields: [
        { name: 'userId', label: '选择用户', type: 'select', options: users.map(u => ({ value: u.id, label: u.name + ' (' + u.username + ')' })) },
        { name: 'role', label: '角色', type: 'select', options: [
          { value: 'branch_admin', label: '支系管理员' },
          { value: 'total_admin', label: '副总族长' }
        ]},
        { name: 'branchId', label: '管辖支系（可选）', type: 'select', options: [{ value: '', label: '全部' }, ...branches.map(b => ({ value: b.id, label: b.name }))] }
      ],
      onSubmit: (data, close) => {
        Auth.assignRole(treeId, data.userId, data.role, data.branchId || null);
        close();
        UI.toast('权限分配成功', 'success');
        this.render();
      }
    });
  },

  removePerm(userId, branchId) {
    const treeId = Store.get('ft_current_tree');
    Auth.removeRole(treeId, userId, branchId || null);
    UI.toast('已移除', 'success');
    this.render();
  }
};
