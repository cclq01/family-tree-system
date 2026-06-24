/* ==================== 家族群聊页 ==================== */
const ChatPage = {
  currentRoom: null,

  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }

    const rooms = ChatManager.getRooms(treeId);
    if (!this.currentRoom && rooms.length) this.currentRoom = rooms[0].id;

    const messages = this.currentRoom ? ChatManager.getMessages(this.currentRoom) : [];
    const user = Auth.getUser();

    UI.setTitle(I18n.t('nav.chat'));
    UI.render(`
      <div class="chat-layout">
        <div class="chat-list">
          <div style="padding:var(--sp-md);font-weight:600;border-bottom:1px solid var(--border-light)">群聊列表</div>
          ${rooms.map(r => `
            <div class="chat-list-item ${this.currentRoom === r.id ? 'active' : ''}" onclick="ChatPage.selectRoom('${r.id}')">
              <div class="avatar">${r.type === 'all' ? '🏠' : '👥'}</div>
              <div>
                <div class="chat-room-name">${r.name}</div>
                <div class="chat-room-last">${this._getLastMsg(r.id)}</div>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="chat-main">
          <div class="chat-messages" id="chat-messages">
            ${messages.map(m => `
              <div class="chat-msg ${m.authorId === user?.id ? 'sent' : 'received'}">
                ${m.authorId !== user?.id ? `<div style="font-size:0.75rem;font-weight:600;margin-bottom:2px">${m.authorName}</div>` : ''}
                ${m.type === 'announcement' ? `<div style="background:var(--accent-light);padding:var(--sp-xs) var(--sp-sm);border-radius:var(--radius-sm);font-size:0.8rem">📢 群公告：${m.content}</div>` : m.content}
                <div class="chat-msg-meta">${UI.formatTime(m.createdAt)}</div>
              </div>
            `).join('') || '<div class="empty-state"><div class="empty-state-icon">💬</div><div class="empty-state-text">暂无消息</div></div>'}
          </div>
          <div class="chat-input-bar">
            <input id="chat-input" placeholder="${I18n.t('chat.type_msg')}" onkeydown="if(event.key==='Enter')ChatPage.send()">
            <button class="btn btn-primary btn-sm" onclick="ChatPage.send()">${I18n.t('chat.send')}</button>
            ${Auth.hasRole('branch_admin', treeId) ? `<button class="btn btn-outline btn-sm" onclick="ChatPage.setAnnouncement()">📢</button>` : ''}
          </div>
        </div>
      </div>
    `);

    this._scrollBottom();
  },

  selectRoom(roomId) {
    this.currentRoom = roomId;
    this.render();
  },

  send() {
    const input = document.getElementById('chat-input');
    const content = input.value.trim();
    if (!content || !this.currentRoom) return;
    ChatManager.sendMessage(this.currentRoom, content);
    input.value = '';
    this.render();
  },

  setAnnouncement() {
    UI.formModal({
      title: '设置群公告',
      fields: [{ name: 'content', label: '公告内容', type: 'textarea' }],
      onSubmit: (data, close) => {
        if (!data.content.trim()) return;
        ChatManager.setAnnouncement(this.currentRoom, data.content);
        close();
        this.render();
      }
    });
  },

  _getLastMsg(roomId) {
    const msgs = ChatManager.getMessages(roomId);
    const last = msgs[msgs.length - 1];
    if (!last) return '暂无消息';
    return `${last.authorName}: ${last.content.slice(0, 20)}`;
  },

  _scrollBottom() {
    const el = document.getElementById('chat-messages');
    if (el) el.scrollTop = el.scrollHeight;
  }
};
