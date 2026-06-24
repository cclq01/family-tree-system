/* ==================== 仪表盘/我的族谱 ==================== */
const DashboardPage = {
  render() {
    const user = Auth.getUser();
    const trees = Store.get('ft_trees') || [];
    const myTrees = trees.filter(t => t.createdBy === user?.id || t.members?.some(m => m.id === user?.id) || Auth.isSuperAdmin());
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
      </div>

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
    `);
  },

  createTree() {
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
            members: [], permissions: [],
            createdBy: user.id, createdAt: Date.now(), updatedAt: Date.now()
          });
        });
        close();
        UI.toast('族谱创建成功', 'success');
        this.render();
      }
    });
  },

  openTree(treeId) {
    Store.set('ft_current_tree', treeId);
    Router.navigate('/tree/' + treeId);
  }
};
