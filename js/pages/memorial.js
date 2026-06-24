/* ==================== 线上祭祖/纪念堂页 ==================== */
const MemorialPage = {
  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }

    const memorials = MemorialManager.getMemorials(treeId);
    const tree = (Store.get('ft_trees') || []).find(t => t.id === treeId);
    const deceased = tree?.members?.filter(m => m.deathDate) || [];

    UI.setTitle(I18n.t('nav.memorial'));
    UI.render(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-lg)">
        <h3>🕯️ 数字纪念堂</h3>
        <button class="btn btn-outline btn-sm" onclick="MemorialPage.create()">＋ 创建纪念页</button>
      </div>
      <div class="memorial-grid">
        ${UI.renderList(memorials, m => `
          <div class="memorial-card" onclick="MemorialPage.view('${m.id}')">
            <div class="memorial-avatar">${m.personName?.[0] || '🕯'}</div>
            <div class="memorial-name">${m.personName}</div>
            <div class="memorial-dates">${deceased.find(d => d.id === m.personId)?.birthDate || ''} - ${deceased.find(d => d.id === m.personId)?.deathDate || ''}</div>
            <div class="memorial-offerings">
              <span>🌸 ${m.offerings?.filter(o => o.type === 'flower').length || 0}</span>
              <span>🪔 ${m.offerings?.filter(o => o.type === 'incense').length || 0}</span>
              <span>🍎 ${m.offerings?.filter(o => o.type === 'food').length || 0}</span>
            </div>
          </div>
        `, '暂无纪念页，点击右上角创建')}
      </div>
    `);
  },

  create() {
    const treeId = Store.get('ft_current_tree');
    const tree = (Store.get('ft_trees') || []).find(t => t.id === treeId);
    const members = tree?.members || [];

    UI.formModal({
      title: '创建纪念页',
      fields: [
        { name: 'personId', label: '选择先人', type: 'select', options: members.map(m => ({ value: m.id, label: m.name + (m.deathDate ? ' (' + m.birthDate + ' - ' + m.deathDate + ')' : '') })) },
        { name: 'personName', label: '先人姓名（可手动输入）' }
      ],
      onSubmit: (data, close) => {
        const member = members.find(m => m.id === data.personId);
        MemorialManager.create(treeId, data.personId, data.personName || member?.name || '先人');
        close();
        this.render();
      }
    });
  },

  view(memorialId) {
    const memorial = MemorialManager.getMemorialDetail(memorialId);
    if (!memorial) return;

    const body = `
      <div style="text-align:center;padding:var(--sp-lg) 0">
        <div class="memorial-avatar" style="width:100px;height:100px;font-size:2.5rem;margin:0 auto var(--sp-md)">${memorial.personName?.[0] || '🕯'}</div>
        <h2 style="font-family:var(--font-serif)">${memorial.personName}</h2>
        <p style="color:var(--text-muted);margin-top:var(--sp-sm)">愿先人安息</p>
      </div>
      <div style="display:flex;justify-content:center;gap:var(--sp-xl);margin:var(--sp-lg) 0">
        <button class="offering-btn" onclick="MemorialPage.offer('${memorialId}','flower')" title="献花">🌸</button>
        <button class="offering-btn" onclick="MemorialPage.offer('${memorialId}','incense')" title="上香">🪔</button>
        <button class="offering-btn" onclick="MemorialPage.offer('${memorialId}','food')" title="供品">🍎</button>
      </div>
      <div style="text-align:center;margin-bottom:var(--sp-lg)">
        <span>🌸 ${memorial.offerings?.filter(o => o.type === 'flower').length || 0}</span>
        <span style="margin:0 var(--sp-md)">🪔 ${memorial.offerings?.filter(o => o.type === 'incense').length || 0}</span>
        <span>🍎 ${memorial.offerings?.filter(o => o.type === 'food').length || 0}</span>
      </div>
      <h4 style="margin-bottom:var(--sp-sm)">留言</h4>
      <div style="max-height:200px;overflow-y:auto;margin-bottom:var(--sp-md)">
        ${(memorial.messages || []).map(m => `
          <div style="padding:var(--sp-sm) 0;border-bottom:1px solid var(--border-light);font-size:0.9rem">
            <strong>${m.userName}</strong>: ${m.content}
            <div style="font-size:0.75rem;color:var(--text-muted)">${UI.formatTime(m.createdAt)}</div>
          </div>
        `).join('') || '<p style="color:var(--text-muted)">暂无留言</p>'}
      </div>
      <div style="display:flex;gap:var(--sp-sm)">
        <input class="form-input" id="memorial-msg" placeholder="写下您的思念...">
        <button class="btn btn-primary btn-sm" onclick="MemorialPage.leaveMsg('${memorialId}')">留言</button>
      </div>
    `;
    UI.modal({ title: '🕯️ ' + memorial.personName, body, size: 'lg' });
  },

  offer(memorialId, type) {
    MemorialManager.offer(memorialId, type);
    UI.closeModal();
    this.view(memorialId);
  },

  leaveMsg(memorialId) {
    const input = document.getElementById('memorial-msg');
    const content = input.value.trim();
    if (!content) return;
    MemorialManager.leaveMessage(memorialId, content);
    UI.closeModal();
    this.view(memorialId);
  }
};
