/* ==================== 家族动态页 ==================== */
const MomentsPage = {
  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }

    const moments = Moments.getMoments(treeId);
    const user = Auth.getUser();
    const t = k => I18n.t(k);

    UI.setTitle(t('moments.title'));
    UI.render(`
      <div class="moments-feed">
        <!-- 发布框 -->
        <div class="card" style="margin-bottom:var(--sp-lg)">
          <div class="card-body">
            <textarea id="moment-input" class="form-textarea" placeholder="${t('moments.placeholder')}" style="min-height:80px"></textarea>
            <div style="display:flex;align-items:center;gap:var(--sp-sm);margin-top:var(--sp-sm)">
              <select id="moment-visibility" class="form-select" style="width:auto">
                <option value="all">${t('moments.all_visible')}</option>
                <option value="branch">${t('moments.branch_only')}</option>
              </select>
              <div style="flex:1"></div>
              <button class="btn btn-primary btn-sm" onclick="MomentsPage.publish()">${t('moments.publish')}</button>
            </div>
          </div>
        </div>

        <!-- 动态列表 -->
        ${UI.renderList(moments, m => {
          const isLiked = m.likes?.includes(user?.id);
          const isAuthor = m.authorId === user?.id;
          return `
            <div class="moment-card">
              <div class="moment-header">
                <div class="avatar">${(m.authorName || '?')[0]}</div>
                <div>
                  <div class="moment-author">${m.authorName || '匿名'}</div>
                  <div class="moment-branch">${m.visibility === 'branch' ? '🔒 仅支系可见' : '🌐 全族可见'}</div>
                </div>
                <div class="moment-time">${UI.formatTime(m.createdAt)}</div>
              </div>
              <div class="moment-content">${this._formatContent(m.content)}</div>
              ${m.pinned ? '<div style="font-size:0.8rem;color:var(--accent);margin-bottom:var(--sp-sm)">📌 已置顶</div>' : ''}
              <div class="moment-actions">
                <button class="moment-action-btn ${isLiked ? 'liked' : ''}" onclick="MomentsPage.toggleLike('${m.id}')">
                  ${isLiked ? '❤️' : '🤍'} ${m.likes?.length || 0}
                </button>
                <button class="moment-action-btn" onclick="MomentsPage.showComments('${m.id}')">
                  💬 ${m.comments?.length || 0}
                </button>
                ${isAuthor || Auth.hasRole('branch_admin', treeId) ? `
                  <button class="moment-action-btn" onclick="MomentsPage.togglePin('${m.id}')">📌</button>
                  <button class="moment-action-btn" onclick="MomentsPage.deleteMoment('${m.id}')">🗑️</button>
                ` : ''}
              </div>
              ${m.comments?.length ? `
                <div style="margin-top:var(--sp-md);padding-top:var(--sp-sm);border-top:1px solid var(--border-light)">
                  ${m.comments.slice(-3).map(c => `
                    <div style="font-size:0.85rem;margin-bottom:4px">
                      <strong>${c.authorName}：</strong>${c.content}
                      <span style="color:var(--text-muted);font-size:0.75rem;margin-left:var(--sp-sm)">${UI.formatTime(c.createdAt)}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }, '还没有动态，发布第一条吧！')}
      </div>
    `);
  },

  publish() {
    const input = document.getElementById('moment-input');
    const vis = document.getElementById('moment-visibility');
    const content = input.value.trim();
    if (!content) { UI.toast('请输入内容', 'warning'); return; }
    Moments.publish(Store.get('ft_current_tree'), content, [], vis.value);
    this.render();
  },

  toggleLike(momentId) {
    Moments.like(momentId);
    this.render();
  },

  togglePin(momentId) {
    Moments.pin(momentId);
    this.render();
  },

  async deleteMoment(momentId) {
    const ok = await UI.confirm('确定删除这条动态吗？');
    if (ok) { Moments.delete(momentId); this.render(); }
  },

  showComments(momentId) {
    const moments = Store.get('ft_moments') || [];
    const m = moments.find(x => x.id === momentId);
    if (!m) return;

    const body = `
      <div style="max-height:300px;overflow-y:auto;margin-bottom:var(--sp-md)">
        ${(m.comments || []).map(c => `
          <div style="margin-bottom:var(--sp-sm);padding-bottom:var(--sp-sm);border-bottom:1px solid var(--border-light)">
            <strong>${c.authorName}</strong> <span style="color:var(--text-muted);font-size:0.75rem">${UI.formatTime(c.createdAt)}</span>
            <div style="margin-top:4px">${c.content}</div>
          </div>
        `).join('') || '<p style="color:var(--text-muted)">暂无评论</p>'}
      </div>
      <div style="display:flex;gap:var(--sp-sm)">
        <input class="form-input" id="comment-input" placeholder="写评论...">
        <button class="btn btn-primary btn-sm" onclick="MomentsPage.addComment('${momentId}')">发送</button>
      </div>
    `;
    UI.modal({ title: '评论', body, size: 'md' });
  },

  addComment(momentId) {
    const input = document.getElementById('comment-input');
    const content = input.value.trim();
    if (!content) return;
    Moments.comment(momentId, content);
    UI.closeModal();
    this.render();
  },

  _formatContent(text) {
    return text.replace(/\n/g, '<br>');
  }
};
