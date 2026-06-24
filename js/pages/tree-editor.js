/* ==================== 世系树编辑页 ==================== */
const TreeEditorPage = {
  treeId: null,

  render(params) {
    this.treeId = params?.id || Store.get('ft_current_tree');
    if (!this.treeId) { Router.navigate('/dashboard'); return; }

    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === this.treeId);
    if (!tree) { Router.navigate('/dashboard'); return; }

    // 检查权限 - 非管理员需要是成员才能访问
    const user = Auth.getUser();
    if (!Auth.isSuperAdmin() && tree.createdBy !== user?.id && !tree.members?.some(m => m.userId === user?.id)) {
      UI.toast('您没有权限访问此族谱', 'error');
      Router.navigate('/dashboard');
      return;
    }

    Store.set('ft_current_tree', this.treeId);
    UI.setTitle(tree.name || tree.surname + '氏族谱');
    UI.render(`
      <div class="toolbar" style="margin-bottom:var(--sp-md)">
        <button class="btn btn-primary btn-sm" onclick="TreeEditorPage.addMember()">＋ 添加族人</button>
        <div class="toolbar-sep"></div>
        <button class="btn btn-outline btn-sm" onclick="GenealogyTree.zoomIn()">🔍＋</button>
        <button class="btn btn-outline btn-sm" onclick="GenealogyTree.zoomOut()">🔍－</button>
        <button class="btn btn-outline btn-sm" onclick="GenealogyTree.fitView()">⊞ 适应</button>
        <div class="toolbar-sep"></div>
        <button class="btn btn-outline btn-sm" onclick="TreeEditorPage.undo()">↩ 撤销</button>
        <div style="flex:1"></div>
        <span style="font-size:0.8rem;color:var(--text-muted)">👥 ${tree.members?.length || 0}人</span>
      </div>
      <div class="tree-container">
        <div id="tree-canvas" class="tree-canvas"></div>
        <div id="side-panel" class="side-panel">
          <div class="side-panel-header">
            <h3 id="panel-title">族人信息</h3>
            <button class="icon-btn" onclick="TreeEditorPage.closePanel()">✕</button>
          </div>
          <div class="side-panel-body" id="panel-body"></div>
        </div>
      </div>
    `);

    // 初始化树
    const canvas = document.getElementById('tree-canvas');
    GenealogyTree.init(canvas, this.treeId);
    GenealogyTree.onNodeSelect = id => this.onNodeSelect(id);

    // 显示加入申请（管理员可见）
    this.renderJoinRequests();
  },

  renderJoinRequests() {
    if (!Auth.isSuperAdmin()) return;
    const requests = Auth.getTreeJoinRequests(this.treeId);
    if (requests.length === 0) return;
    const container = document.getElementById('page-container');
    const div = document.createElement('div');
    div.className = 'card';
    div.style.marginBottom = 'var(--sp-md)';
    div.innerHTML = `
      <div class="card-header"><h3>加入申请 (${requests.length})</h3></div>
      <div class="card-body">
        ${requests.map(r => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:var(--sp-sm) 0;border-bottom:1px solid var(--border-light)">
            <div>
              <strong>${r.userName}</strong>
              <span style="color:var(--text-muted);font-size:0.85rem;margin-left:var(--sp-sm)">${UI.formatTime(r.requestedAt)}</span>
            </div>
            <div style="display:flex;gap:var(--sp-sm)">
              <button class="btn btn-primary btn-sm" onclick="TreeEditorPage.approveJoin('${r.userId}')">通过</button>
              <button class="btn btn-danger btn-sm" onclick="TreeEditorPage.rejectJoin('${r.userId}')">拒绝</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    container.insertBefore(div, container.firstChild);
  },

  approveJoin(userId) {
    Auth.approveJoinRequest(this.treeId, userId);
    UI.toast('已通过', 'success');
    this.render({ id: this.treeId });
  },

  rejectJoin(userId) {
    Auth.rejectJoinRequest(this.treeId, userId);
    UI.toast('已拒绝', 'info');
    this.render({ id: this.treeId });
  },

  onNodeSelect(id) {
    const panel = document.getElementById('side-panel');
    if (!id) { panel.classList.remove('open'); return; }

    const member = GenealogyTree.getMember(id);
    if (!member) return;

    panel.classList.add('open');
    document.getElementById('panel-title').textContent = member.name;
    document.getElementById('panel-body').innerHTML = `
      <div style="text-align:center;margin-bottom:var(--sp-lg)">
        <div class="avatar avatar-xl" style="margin:0 auto var(--sp-sm)">${member.gender === 'female' ? '👩' : '👨'}</div>
        <h3>${member.name}</h3>
        <div style="color:var(--text-muted);font-size:0.85rem">${member.generation ? '第' + member.generation + '世' : ''} ${member.gender === 'female' ? '女' : '男'}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:var(--sp-sm);font-size:0.9rem">
        ${member.birthDate ? `<div><strong>出生：</strong>${member.birthDate}</div>` : ''}
        ${member.deathDate ? `<div><strong>去世：</strong>${member.deathDate}</div>` : ''}
        ${member.birthPlace ? `<div><strong>籍贯：</strong>${member.birthPlace}</div>` : ''}
        ${member.currentCity ? `<div><strong>现居：</strong>${member.currentCity}</div>` : ''}
        ${member.bio ? `<div><strong>简介：</strong>${member.bio}</div>` : ''}
      </div>
      <div style="margin-top:var(--sp-lg);display:flex;gap:var(--sp-sm)">
        <button class="btn btn-primary btn-sm" onclick="TreeEditorPage.editMember('${id}')">编辑</button>
        <button class="btn btn-outline btn-sm" onclick="TreeEditorPage.addRelation('${id}')">添加关系</button>
        <button class="btn btn-danger btn-sm" onclick="TreeEditorPage.deleteMember('${id}')">删除</button>
      </div>
    `;
  },

  addMember(parentId = null) {
    UI.formModal({
      title: '添加族人',
      fields: [
        { name: 'name', label: '姓名', required: true },
        { name: 'gender', label: '性别', type: 'select', options: [{ value: 'male', label: '男' }, { value: 'female', label: '女' }] },
        { name: 'generation', label: '辈分', placeholder: '如：第十二世' },
        { name: 'birthDate', label: '出生日期', placeholder: '如：1990' },
        { name: 'deathDate', label: '去世日期', placeholder: '如需填写' },
        { name: 'birthPlace', label: '籍贯' },
        { name: 'currentCity', label: '现居地' },
        { name: 'bio', label: '简介', type: 'textarea' }
      ],
      onSubmit: (data, close) => {
        if (!data.name) { UI.toast('请输入姓名', 'warning'); return; }
        data.parentId = parentId;
        GenealogyTree.addMember(data);
        close();
      }
    });
  },

  addRelation(memberId) {
    UI.formModal({
      title: '添加亲属关系',
      fields: [
        { name: 'relationType', label: '关系类型', type: 'select', options: [
          { value: 'child', label: '添加子女' },
          { value: 'spouse', label: '添加配偶' }
        ]},
        { name: 'name', label: '姓名', required: true },
        { name: 'gender', label: '性别', type: 'select', options: [{ value: 'male', label: '男' }, { value: 'female', label: '女' }] },
        { name: 'birthDate', label: '出生日期' },
        { name: 'bio', label: '简介', type: 'textarea' }
      ],
      onSubmit: (data, close) => {
        if (!data.name) { UI.toast('请输入姓名', 'warning'); return; }
        const member = { ...data };
        if (data.relationType === 'child') {
          member.parentId = memberId;
        } else {
          member.spouseId = memberId;
        }
        delete member.relationType;
        GenealogyTree.addMember(member);
        close();
      }
    });
  },

  editMember(id) {
    const member = GenealogyTree.getMember(id);
    if (!member) return;
    UI.formModal({
      title: '编辑族人信息',
      fields: [
        { name: 'name', label: '姓名', required: true },
        { name: 'gender', label: '性别', type: 'select', options: [{ value: 'male', label: '男' }, { value: 'female', label: '女' }] },
        { name: 'generation', label: '辈分' },
        { name: 'birthDate', label: '出生日期' },
        { name: 'deathDate', label: '去世日期' },
        { name: 'birthPlace', label: '籍贯' },
        { name: 'currentCity', label: '现居地' },
        { name: 'bio', label: '简介', type: 'textarea' }
      ],
      values: member,
      onSubmit: (data, close) => {
        GenealogyTree.updateMember(id, data);
        close();
        this.onNodeSelect(id);
      }
    });
  },

  async deleteMember(id) {
    const member = GenealogyTree.getMember(id);
    const ok = await UI.confirm(`确定删除 "${member?.name}" 吗？其子女将自动挂到上一级。`);
    if (ok) GenealogyTree.deleteMember(id);
  },

  undo() {
    if (VersionManager.undo(this.treeId)) {
      GenealogyTree.loadTree();
      GenealogyTree.render();
      UI.toast('已撤销', 'success');
    } else {
      UI.toast('没有可撤销的操作', 'warning');
    }
  },

  closePanel() {
    document.getElementById('side-panel').classList.remove('open');
    GenealogyTree.selectedNode = null;
    GenealogyTree.render();
  }
};
