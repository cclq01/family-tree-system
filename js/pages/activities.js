/* ==================== 家族活动页 ==================== */
const ActivitiesPage = {
  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }

    const activities = ActivityManager.getActivities(treeId);
    const user = Auth.getUser();

    UI.setTitle(I18n.t('nav.activities'));
    UI.render(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-lg)">
        <h3>家族活动</h3>
        ${Auth.hasRole('branch_admin', treeId) ? `<button class="btn btn-primary btn-sm" onclick="ActivitiesPage.create()">＋ 发布活动</button>` : ''}
      </div>
      <div class="activity-grid">
        ${UI.renderList(activities, a => {
          const isSigned = a.attendees?.includes(user?.id);
          const statusMap = { upcoming: '未开始', ongoing: '进行中', ended: '已结束' };
          const statusColor = { upcoming: 'info', ongoing: 'success', ended: 'muted' };
          const icons = ['🎉', '🙏', '🤝', '🎊', '🏆', '📅'];
          return `
            <div class="activity-card">
              <div class="activity-cover">${icons[Math.floor(Math.random() * icons.length)]}</div>
              <div class="activity-info">
                <div class="activity-title">${a.name}</div>
                <div class="activity-meta">
                  <span>📅 ${a.date || '待定'}</span>
                  <span>📍 ${a.location || '待定'}</span>
                  <span>👥 ${a.attendees?.length || 0} 人报名</span>
                  <span class="tag tag-${statusColor[a.status] || 'info'}">${statusMap[a.status] || a.status}</span>
                </div>
                <div style="margin-top:var(--sp-md);display:flex;gap:var(--sp-sm)">
                  ${a.status !== 'ended' ? (isSigned ?
                    `<button class="btn btn-outline btn-sm" onclick="ActivitiesPage.cancelSignup('${a.id}')">取消报名</button>` :
                    `<button class="btn btn-primary btn-sm" onclick="ActivitiesPage.signup('${a.id}')">报名参加</button>`
                  ) : ''}
                  ${a.createdBy === user?.id ? `<button class="btn btn-text btn-sm" onclick="ActivitiesPage.remove('${a.id}')">删除</button>` : ''}
                </div>
              </div>
            </div>
          `;
        }, '暂无活动')}
      </div>
    `);
  },

  create() {
    UI.formModal({
      title: '发布活动',
      fields: [
        { name: 'name', label: '活动名称', required: true },
        { name: 'date', label: '活动时间', placeholder: '如：2025年清明节' },
        { name: 'location', label: '活动地点' },
        { name: 'desc', label: '活动说明', type: 'textarea' }
      ],
      onSubmit: (data, close) => {
        if (!data.name) { UI.toast('请输入活动名称', 'warning'); return; }
        ActivityManager.create(Store.get('ft_current_tree'), data);
        close();
        this.render();
      }
    });
  },

  signup(id) { ActivityManager.signup(id); this.render(); },
  cancelSignup(id) { ActivityManager.cancelSignup(id); this.render(); },
  async remove(id) {
    const ok = await UI.confirm('确定删除此活动？');
    if (ok) { ActivityManager.delete(id); this.render(); }
  }
};
