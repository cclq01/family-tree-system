/* ==================== 仪表盘/我的族谱 ==================== */
const DashboardPage = {
  render() {
    const user = Auth.getUser();
    const trees = Store.get('ft_trees') || [];
    const myTrees = Auth.getUserTrees();
    const availableTrees = Auth.getAvailableTrees();
    const pendingRequests = Auth.getPendingUsers();
    const t = k => I18n.t(k);

    UI.setTitle(t('nav.dashboard'));
    UI.render(`
      <div class="dashboard-welcome">
        <h2>欢迎回来，${user?.name || '用户'}</h2>
        <p>管理您的家族族谱，传承家族记忆</p>
      </div>

      <div class="stat-cards" style="margin-bottom:var(--sp-xl)">
        <div class="stat-card">
          <div class="stat-value">${myTrees.length}</div>
          <div class="stat-label">我的族谱</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${myTrees.reduce((s, t) => s + (t.members?.length || 0), 0)}</div>
          <div class="stat-label">总族人数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${NotificationManager.getUnreadCount()}</div>
          <div class="stat-label">未读消息</div>
        </div>
        ${Auth.isSuperAdmin() ? `
        <div class="stat-card" onclick="Router.navigate('/admin/users')" style="cursor:pointer">
          <div class="stat-value">${pendingRequests.length}</div>
          <div class="stat-label">待审批用户</div>
        </div>
        ` : ''}
      </div>

      ${Auth.isSuperAdmin() ? `
      <!-- 管理员：创建族谱 -->
      <h3 style="margin-bottom:var(--sp-md)">我的族谱</h3>
      <div class="my-trees">
        <div class="tree-card tree-card-new" onclick="DashboardPage.createTree()">
          <div class="plus">＋</div>
          <div>${t('tree.new_tree')}</div>
        </div>
        ${myTrees.map(tree => `
          <div class="tree-card" onclick="DashboardPage.openTree('${tree.id}')">
            <div class="tree-card-title">${tree.name || tree.surname + '氏族谱'}</div>
            <div class="tree-card-info">
              <span>👥 ${tree.members?.length || 0}人</span>
              <span>📅 ${UI.formatTime(tree.updatedAt || tree.createdAt)}</span>
            </div>
            <div style="margin-top:var(--sp-sm);font-size:0.8rem;color:var(--text-muted)">
              ${tree.hallName ? '堂号：' + tree.hallName + ' | ' : ''}${tree.privacy === 'private' ? '🔒 私密' : '🌐 公开'}
            </div>
          </div>
        `).join('')}
      </div>
      ` : `
      <!-- 普通用户：已加入的族谱 -->
      <h3 style="margin-bottom:var(--sp-md)">我加入的族谱</h3>
      <div class="my-trees">
        ${myTrees.length === 0 ? `
          <div class="empty-state">
            <div class="empty-state-icon">🌳</div>
            <div class="empty-state-text">您还没有加入任何族谱</div>
          </div>
        ` : myTrees.map(tree => `
          <div class="tree-card" onclick="DashboardPage.openTree('${tree.id}')">
            <div class="tree-card-title">${tree.name || tree.surname + '氏族谱'}</div>
            <div class="tree-card-info">
              <span>👥 ${tree.members?.length || 0}人</span>
              <span>📅 ${UI.formatTime(tree.updatedAt || tree.createdAt)}</span>
            </div>
          </div>
        `).join('')}
      </div>

      ${availableTrees.length > 0 ? `
      <h3 style="margin:var(--sp-xl) 0 var(--sp-md)">可加入的族谱</h3>
      <div class="my-trees">
        ${availableTrees.map(tree => `
          <div class="tree-card">
            <div class="tree-card-title">${tree.name || tree.surname + '氏族谱'}</div>
            <div class="tree-card-info">
              <span>👥 ${tree.members?.length || 0}人</span>
              <span>📅 ${UI.formatTime(tree.updatedAt || tree.createdAt)}</span>
            </div>
            <div style="margin-top:var(--sp-sm)">
              <button class="btn btn-primary btn-sm" onclick="DashboardPage.requestJoin('${tree.id}', '${tree.name || tree.surname + '氏族谱'}')">申请加入</button>
            </div>
          </div>
        `).join('')}
      </div>
      ` : ''}
      `}

      ${Auth.isSuperAdmin() && pendingRequests.length > 0 ? `
      <h3 style="margin:var(--sp-xl) 0 var(--sp-md)">待审批用户 (${pendingRequests.length})</h3>
      <div class="card">
        <div class="card-body">
          ${pendingRequests.map(u => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:var(--sp-sm) 0;border-bottom:1px solid var(--border-light)">
              <div>
                <strong>${u.name}</strong>
                <span style="color:var(--text-muted);font-size:0.85rem;margin-left:var(--sp-sm)">@${u.username}</span>
                ${u.phone ? `<span style="color:var(--text-muted);font-size:0.85rem;margin-left:var(--sp-sm)">📞 ${u.phone}</span>` : ''}
              </div>
              <div style="display:flex;gap:var(--sp-sm)">
                <button class="btn btn-primary btn-sm" onclick="DashboardPage.approveUser('${u.id}')">通过</button>
                <button class="btn btn-danger btn-sm" onclick="DashboardPage.rejectUser('${u.id}')">拒绝</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      ` : ''}
    `);
  },

  createTree() {
    if (!Auth.isSuperAdmin()) {
      UI.toast('只有管理员才能创建族谱', 'warning');
      return;
    }
    UI.formModal({
      title: I18n.t('tree.new_tree'),
      fields: [
        { name: 'name', label: I18n.t('tree.tree_name'), placeholder: '如：张氏族谱', required: true },
        { name: 'surname', label: I18n.t('tree.surname'), placeholder: '如：张' },
        { name: 'hallName', label: I18n.t('tree.hall_name'), placeholder: '如：百忍堂' },
        { name: 'ancestor', label: I18n.t('tree.ancestor'), placeholder: '始祖名讳' },
        { name: 'privacy', label: I18n.t('tree.privacy'), type: 'select', options: [
          { value: 'public', label: I18n.t('tree.privacy_public') },
          { value: 'private', label: I18n.t('tree.privacy_private') },
          { value: 'branch', label: I18n.t('tree.privacy_branch') }
        ]},
        { name: 'intro', label: I18n.t('tree.intro'), type: 'textarea', placeholder: '简要描述族谱信息...' }
      ],
      onSubmit: (data, close) => {
        if (!data.name) { UI.toast('请输入族谱名称', 'warning'); return; }
        const user = Auth.getUser();
        Store.update('ft_trees', trees => {
          trees.push({
            id: Store.genId(), ...data,
            members: [], permissions: [], joinRequests: [],
            createdBy: user.id, createdAt: Date.now(), updatedAt: Date.now()
          });
        });
        close();
        UI.toast('族谱创建成功', 'success');
        this.render();
      }
    });
  },

  requestJoin(treeId, treeName) {
    UI.confirm(`确定申请加入 "${treeName}" 吗？管理员审批后即可查看。`).then(ok => {
      if (!ok) return;
      const result = Auth.requestJoinTree(treeId);
      if (result.success) {
        UI.toast('申请已提交，请等待管理员审批', 'success');
        this.render();
      } else {
        UI.toast(result.error, 'warning');
      }
    });
  },

  approveUser(userId) {
    Auth.approveUser(userId);
    UI.toast('已通过', 'success');
    this.render();
  },

  rejectUser(userId) {
    Auth.rejectUser(userId);
    UI.toast('已拒绝', 'info');
    this.render();
  },

  openTree(treeId) {
    Store.set('ft_current_tree', treeId);
    Router.navigate('/tree/' + treeId);
  }
};
