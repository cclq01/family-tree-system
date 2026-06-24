/* ==================== 荣誉墙页 ==================== */
const HonorsPage = {
  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }

    const honors = HonorManager.getHonors(treeId);
    const catIcons = { academic: '🎓', career: '💼', good_deeds: '❤️', special: '🌟' };
    const catLabels = { academic: '学业', career: '事业', good_deeds: '善行', special: '特别荣誉' };

    UI.setTitle(I18n.t('nav.honors'));
    UI.render(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-lg)">
        <h3>🏆 家族荣誉墙</h3>
        <button class="btn btn-primary btn-sm" onclick="HonorsPage.add()">＋ 添加荣誉</button>
      </div>
      <div class="honors-grid">
        ${UI.renderList(honors, h => `
          <div class="honor-card">
            <div class="honor-icon">${catIcons[h.category] || '🌟'}</div>
            <div>
              <div class="honor-title">${h.title}</div>
              <div class="honor-person">${h.personName} · <span class="tag tag-info">${catLabels[h.category] || h.category}</span></div>
              ${h.description ? `<div class="honor-desc">${h.description}</div>` : ''}
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px">${UI.formatTime(h.createdAt)}</div>
            </div>
          </div>
        `, '暂无荣誉记录')}
      </div>
    `);
  },

  add() {
    const treeId = Store.get('ft_current_tree');
    const tree = (Store.get('ft_trees') || []).find(t => t.id === treeId);
    const members = tree?.members || [];

    UI.formModal({
      title: '添加荣誉',
      fields: [
        { name: 'personId', label: '族人', type: 'select', options: members.map(m => ({ value: m.id, label: m.name })) },
        { name: 'personName', label: '姓名（可手动输入）' },
        { name: 'category', label: '类别', type: 'select', options: [
          { value: 'academic', label: '学业' },
          { value: 'career', label: '事业' },
          { value: 'good_deeds', label: '善行' },
          { value: 'special', label: '特别荣誉' }
        ]},
        { name: 'title', label: '荣誉标题', required: true },
        { name: 'description', label: '描述', type: 'textarea' }
      ],
      onSubmit: (data, close) => {
        if (!data.title) { UI.toast('请输入荣誉标题', 'warning'); return; }
        const member = members.find(m => m.id === data.personId);
        data.personName = data.personName || member?.name || '';
        HonorManager.add(treeId, data);
        close();
        this.render();
      }
    });
  }
};
