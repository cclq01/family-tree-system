/* ==================== 版本记录页 ==================== */
const VersionsPage = {
  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }

    const versions = VersionManager.getVersions(treeId);
    const users = Auth.getUsers();
    const t = k => I18n.t(k);

    UI.setTitle(t('versions.title'));
    UI.render(`
      <div class="card">
        <div class="card-header">
          <h3>${t('versions.title')}（共${versions.length}条）</h3>
          <button class="btn btn-outline btn-sm" onclick="ExportManager.exportVersionLog('${treeId}')">导出日志</button>
        </div>
        <div class="card-body">
          ${versions.length === 0 ? '<div class="empty-state"><div class="empty-state-icon">📋</div><div class="empty-state-text">暂无版本记录</div></div>' : `
            <div class="version-timeline">
              ${versions.map((v, i) => {
                const user = users.find(u => u.id === v.userId);
                return `
                  <div class="version-item ${i === 0 ? 'current' : ''}">
                    <div class="version-dot"></div>
                    <div class="version-card">
                      <div class="version-title">${i === 0 ? '📌 ' : ''}${v.description}</div>
                      <div class="version-meta">
                        ${user?.name || '系统'} · ${new Date(v.timestamp).toLocaleString('zh-CN')} · ${v.memberCount}人
                      </div>
                      ${i > 0 ? `<div style="margin-top:var(--sp-sm)"><button class="btn btn-outline btn-sm" onclick="VersionsPage.rollback('${v.id}')">↩ ${t('versions.rollback')}</button></div>` : '<div style="margin-top:var(--sp-xs)"><span class="tag tag-success">当前版本</span></div>'}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    `);
  },

  async rollback(versionId) {
    const treeId = Store.get('ft_current_tree');
    const ok = await UI.confirm(I18n.t('versions.rollback_confirm'));
    if (!ok) return;
    if (VersionManager.rollback(treeId, versionId)) {
      UI.toast('回滚成功', 'success');
      this.render();
    } else {
      UI.toast('回滚失败', 'error');
    }
  }
};
