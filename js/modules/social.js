/* ==================== 社交模块 ==================== */

// 动态/朋友圈
const Moments = {
  getMoments(treeId) {
    const all = Store.get('ft_moments') || [];
    return all.filter(m => m.treeId === treeId).sort((a, b) => b.createdAt - a.createdAt);
  },

  publish(treeId, content, images = [], visibility = 'all', branchId = null) {
    Store.update('ft_moments', moments => {
      moments.unshift({
        id: Store.genId(), treeId, content, images, visibility, branchId,
        authorId: Auth.getUser()?.id, authorName: Auth.getUser()?.name,
        likes: [], comments: [], pinned: false, createdAt: Date.now()
      });
    });
    NotificationManager.add(treeId, 'moment', `发布了新的家族动态`, Auth.getUser()?.id);
    UI.toast('发布成功', 'success');
  },

  like(momentId) {
    const userId = Auth.getUser()?.id;
    Store.update('ft_moments', moments => {
      const m = moments.find(x => x.id === momentId);
      if (!m) return;
      const idx = m.likes.indexOf(userId);
      if (idx >= 0) m.likes.splice(idx, 1); else m.likes.push(userId);
    });
  },

  comment(momentId, content) {
    Store.update('ft_moments', moments => {
      const m = moments.find(x => x.id === momentId);
      if (!m) return;
      m.comments.push({
        id: Store.genId(), content,
        authorId: Auth.getUser()?.id, authorName: Auth.getUser()?.name,
        createdAt: Date.now()
      });
    });
  },

  pin(momentId) {
    Store.update('ft_moments', moments => {
      const m = moments.find(x => x.id === momentId);
      if (m) m.pinned = !m.pinned;
    });
  },

  delete(momentId) {
    Store.update('ft_moments', moments => {
      return moments.filter(m => m.id !== momentId);
    });
  }
};

// 群聊
const ChatManager = {
  getRooms(treeId) {
    const tree = (Store.get('ft_trees') || []).find(t => t.id === treeId);
    if (!tree) return [];
    const rooms = [{ id: `all_${treeId}`, name: '全族群', type: 'all', treeId }];
    // 支系群
    const branches = tree.members?.filter(m => !m.parentId) || [];
    branches.forEach(b => {
      rooms.push({ id: `branch_${b.id}`, name: b.name + '支系群', type: 'branch', treeId, branchId: b.id });
    });
    return rooms;
  },

  getMessages(roomId) {
    const all = Store.get('ft_messages') || {};
    return (all[roomId] || []).sort((a, b) => a.createdAt - b.createdAt);
  },

  sendMessage(roomId, content, type = 'text') {
    Store.update('ft_messages', messages => {
      if (!messages[roomId]) messages[roomId] = [];
      messages[roomId].push({
        id: Store.genId(), content, type,
        authorId: Auth.getUser()?.id, authorName: Auth.getUser()?.name,
        createdAt: Date.now()
      });
    });
  },

  setAnnouncement(roomId, content) {
    Store.update('ft_messages', messages => {
      if (!messages[roomId]) messages[roomId] = [];
      messages[roomId].push({
        id: Store.genId(), content, type: 'announcement',
        authorId: Auth.getUser()?.id, authorName: Auth.getUser()?.name,
        createdAt: Date.now()
      });
    });
  }
};

// 通知系统
const NotificationManager = {
  add(treeId, type, content, fromUserId) {
    Store.update('ft_notifications', notifs => {
      notifs.unshift({
        id: Store.genId(), treeId, type, content,
        fromUserId, read: false, createdAt: Date.now()
      });
    });
  },

  getNotifications(treeId) {
    const all = Store.get('ft_notifications') || [];
    return treeId ? all.filter(n => n.treeId === treeId) : all;
  },

  getUnreadCount(treeId) {
    return this.getNotifications(treeId).filter(n => !n.read).length;
  },

  markRead(notifId) {
    Store.update('ft_notifications', notifs => {
      const n = notifs.find(x => x.id === notifId);
      if (n) n.read = true;
    });
  },

  markAllRead(treeId) {
    Store.update('ft_notifications', notifs => {
      notifs.forEach(n => { if (!treeId || n.treeId === treeId) n.read = true; });
    });
  }
};
