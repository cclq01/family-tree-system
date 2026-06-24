/* ==================== 文化功能模块 ==================== */

// 活动管理
const ActivityManager = {
  getActivities(treeId) {
    const all = Store.get('ft_activities') || [];
    return all.filter(a => a.treeId === treeId).sort((a, b) => b.createdAt - a.createdAt);
  },

  create(treeId, data) {
    Store.update('ft_activities', acts => {
      acts.unshift({
        id: Store.genId(), treeId, ...data,
        createdBy: Auth.getUser()?.id,
        attendees: [], status: 'upcoming',
        createdAt: Date.now()
      });
    });
    NotificationManager.add(treeId, 'activity', `新活动：${data.name}`, Auth.getUser()?.id);
    UI.toast('活动发布成功', 'success');
  },

  signup(activityId) {
    const userId = Auth.getUser()?.id;
    Store.update('ft_activities', acts => {
      const a = acts.find(x => x.id === activityId);
      if (!a) return;
      if (!a.attendees.includes(userId)) a.attendees.push(userId);
    });
    UI.toast('报名成功', 'success');
  },

  cancelSignup(activityId) {
    const userId = Auth.getUser()?.id;
    Store.update('ft_activities', acts => {
      const a = acts.find(x => x.id === activityId);
      if (!a) return;
      a.attendees = a.attendees.filter(id => id !== userId);
    });
  },

  delete(activityId) {
    Store.update('ft_activities', acts => acts.filter(a => a.id !== activityId));
  },

  updateStatus(activityId, status) {
    Store.update('ft_activities', acts => {
      const a = acts.find(x => x.id === activityId);
      if (a) a.status = status;
    });
  }
};

// 纪念堂
const MemorialManager = {
  getMemorials(treeId) {
    const all = Store.get('ft_memorials') || [];
    return all.filter(m => m.treeId === treeId);
  },

  create(treeId, personId, personName) {
    Store.update('ft_memorials', mems => {
      mems.push({
        id: Store.genId(), treeId, personId, personName,
        offerings: [], messages: [],
        createdAt: Date.now()
      });
    });
  },

  offer(memorialId, type) {
    const user = Auth.getUser();
    Store.update('ft_memorials', mems => {
      const m = mems.find(x => x.id === memorialId);
      if (!m) return;
      m.offerings.push({
        id: Store.genId(), type,
        userId: user?.id, userName: user?.name,
        createdAt: Date.now()
      });
    });
  },

  leaveMessage(memorialId, content) {
    const user = Auth.getUser();
    Store.update('ft_memorials', mems => {
      const m = mems.find(x => x.id === memorialId);
      if (!m) return;
      m.messages.push({
        id: Store.genId(), content,
        userId: user?.id, userName: user?.name,
        createdAt: Date.now()
      });
    });
  },

  getMemorialDetail(memorialId) {
    const all = Store.get('ft_memorials') || [];
    return all.find(m => m.id === memorialId);
  }
};

// 荣誉墙
const HonorManager = {
  getHonors(treeId) {
    const all = Store.get('ft_honors') || [];
    return all.filter(h => h.treeId === treeId).sort((a, b) => b.createdAt - a.createdAt);
  },

  add(treeId, data) {
    Store.update('ft_honors', honors => {
      honors.push({
        id: Store.genId(), treeId, ...data,
        createdBy: Auth.getUser()?.id,
        createdAt: Date.now()
      });
    });
    UI.toast('荣誉已添加', 'success');
  },

  delete(honorId) {
    Store.update('ft_honors', honors => honors.filter(h => h.id !== honorId));
  }
};
