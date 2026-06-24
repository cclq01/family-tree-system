/* ==================== 数据导出/备份页 ==================== */
const ExportPage = {
  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }

    const tree = (Store.get('ft_trees') || []).find(t => t.id === treeId);

    UI.setTitle(I18n.t('nav.export'));
    UI.render(`
      <div style="margin-bottom:var(--sp-xl)">
        <h3 style="margin-bottom:var(--sp-sm)">当前族谱：${tree?.name || '未选择'}</h3>
        <p style="color:var(--text-secondary)">👥 ${tree?.members?.length || 0}人 · 最后更新：${UI.formatTime(tree?.updatedAt)}</p>
      </div>

      <div class="export-grid">
        <div class="export-card" onclick="ExportManager.exportPNG('${treeId}')">
          <div class="export-icon">🖼️</div>
          <div class="export-title">${I18n.t('export.png')}</div>
          <div class="export-desc">${I18n.t('export.png_desc')}</div>
          <button class="btn btn-primary btn-sm">导出PNG</button>
        </div>

        <div class="export-card" onclick="ExportManager.exportExcel('${treeId}')">
          <div class="export-icon">📊</div>
          <div class="export-title">${I18n.t('export.excel')}</div>
          <div class="export-desc">${I18n.t('export.excel_desc')}</div>
          <button class="btn btn-primary btn-sm">导出Excel</button>
        </div>

        <div class="export-card" onclick="ExportManager.exportJSON('${treeId}')">
          <div class="export-icon">💾</div>
          <div class="export-title">${I18n.t('export.json_backup')}</div>
          <div class="export-desc">${I18n.t('export.json_backup_desc')}</div>
          <button class="btn btn-primary btn-sm">导出JSON</button>
        </div>

        <div class="export-card" onclick="ExportManager.exportText('${treeId}')">
          <div class="export-icon">📄</div>
          <div class="export-title">${I18n.t('export.text_export')}</div>
          <div class="export-desc">${I18n.t('export.text_export_desc')}</div>
          <button class="btn btn-primary btn-sm">导出文本</button>
        </div>

        <div class="export-card" onclick="ExportManager.exportVersionLog('${treeId}')">
          <div class="export-icon">📋</div>
          <div class="export-title">${I18n.t('export.version_log')}</div>
          <div class="export-desc">${I18n.t('export.version_log_desc')}</div>
          <button class="btn btn-primary btn-sm">导出日志</button>
        </div>

        <div class="export-card" onclick="ExportPage.importBackup()">
          <div class="export-icon">📥</div>
          <div class="export-title">${I18n.t('export.import')}</div>
          <div class="export-desc">${I18n.t('export.import_desc')}</div>
          <button class="btn btn-outline btn-sm">选择文件导入</button>
        </div>
      </div>

      <div style="margin-top:var(--sp-2xl)">
        <div class="card">
          <div class="card-header"><h3>⚠️ 数据安全提醒</h3></div>
          <div class="card-body">
            <ul style="font-size:0.9rem;color:var(--text-secondary);padding-left:var(--sp-lg);display:flex;flex-direction:column;gap:var(--sp-sm)">
              <li>建议定期导出JSON完整备份，以防数据丢失</li>
              <li>JSON备份包含所有版本历史，可随时完整恢复</li>
              <li>导入恢复会覆盖当前族谱数据，请谨慎操作</li>
              <li>Excel导出适合打印或分享给不使用系统的族人</li>
            </ul>
          </div>
        </div>
      </div>
    `);
  },

  importBackup() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async e => {
      if (e.target.files?.length) {
        await ExportManager.importJSON(e.target.files[0]);
        Router.navigate('/dashboard');
      }
    };
    input.click();
  }
};
