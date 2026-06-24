/* ==================== 用户管理页（管理员专用） ==================== */
const AdminUsersPage = {
  render() {
    if (!Auth.isSuperAdmin()) {
      UI.toast('无权限访问', 'error');
      Router.navigate('/dashboard');
      return;
    }

    const users = Auth.getUsers();
    const trees = Store.get('ft_trees') || [];
    const t = k => I18n.t(k);

    UI.setTitle('用户管理');
    UI.render(`
      <div style="max-width:960px">
        <!-- 待审批用户 -->
        <div class="card" style="margin-bottom:var(--sp-lg)">
          <div class="card-header"><h3>待审批用户</h3></div>
          <div class="card-body">
            ${users.filter(u => u.status === 'pending').length === 0 ?
              '<p style="color:var(--text-muted)">暂无待审批用户</p>' :
              users.filter(u => u.status === 'pending').map(u => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:var(--sp-md) 0;border-bottom:1px solid var(--border-light)">
                  <div>
                    <div><strong>${u.name}</strong> <span style="color:var(--text-muted)">@${u.username}</span></div>
                    <div style="font-size:0.85rem;color:var(--text-muted)">
                      ${u.phone ? '📞 ' + u.phone + ' | ' : ''}${u.address ? '📍 ' + u.address + ' | ' : ''}注册于 ${UI.formatTime(u.createdAt)}
                    </div>
                  </div>
                  <div style="display:flex;gap:var(--sp-sm)">
                    <button class="btn btn-primary btn-sm" onclick="AdminUsersPage.approveUser('${u.id}')">通过</button>
                    <button class="btn btn-danger btn-sm" onclick="AdminUsersPage.rejectUser('${u.id}')">拒绝</button>
                  </div>
                </div>
              `).join('')
            }
          </div>
        </div>

        <!-- 所有用户 -->
        <div class="card" style="margin-bottom:var(--sp-lg)">
          <div class="card-header"><h3>所有用户</h3></div>
          <div class="card-body">
            <table style="width:100%;border-collapse:collapse;font-size:0.9rem">
              <thead>
                <tr style="border-bottom:2px solid var(--border-light);text-align:left">
                  <th style="padding:var(--sp-sm)">用户</th>
                  <th style="padding:var(--sp-sm)">手机号</th>
                  <th style="padding:var(--sp-sm)">地址</th>
                  <th style="padding:var(--sp-sm)">角色</th>
                  <th style="padding:var(--sp-sm)">状态</th>
                  <th style="padding:var(--sp-sm)">操作</th>
                </tr>
              </thead>
              <tbody>
                ${users.map(u => `
                  <tr style="border-bottom:1px solid var(--border-light)">
                    <td style="padding:var(--sp-sm)">
                      <div><strong>${u.name}</strong></div>
                      <div style="font-size:0.8rem;color:var(--text-muted)">@${u.username}</div>
                    </td>
                    <td style="padding:var(--sp-sm)">${u.phone || '-'}</td>
                    <td style="padding:var(--sp-sm)">${u.address || '-'}</td>
                    <td style="padding:var(--sp-sm)">
                      <select class="form-select" style="width:auto;padding:2px 8px;font-size:0.8rem" onchange="AdminUsersPage.changeRole('${u.id}', this.value)" ${u.role === 'super_admin' ? 'disabled' : ''}>
                        <option value="member" ${u.role === 'member' ? 'selected' : ''}>普通成员</option>
                        <option value="branch_admin" ${u.role === 'branch_admin' ? 'selected' : ''}>支系管理员</option>
                        <option value="total_admin" ${u.role === 'total_admin' ? 'selected' : ''}>总族长</option>
                        <option value="super_admin" ${u.role === 'super_admin' ? 'selected' : ''}>超级管理员</option>
                      </select>
                    </td>
                    <td style="padding:var(--sp-sm)">
                      <span class="tag ${u.status === 'approved' ? 'tag-primary' : u.status === 'pending' ? 'tag-warning' : 'tag-danger'}">
                        ${u.status === 'approved' ? '已通过' : u.status === 'pending' ? '待审批' : '已拒绝'}
                      </span>
                    </td>
                    <td style="padding:var(--sp-sm)">
                      ${u.role !== 'super_admin' ? `
                        <button class="btn btn-danger btn-sm" onclick="AdminUsersPage.deleteUser('${u.id}')">删除</button>
                      ` : '<span style="color:var(--text-muted);font-size:0.8rem">超级管理员</span>'}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- 族谱加入申请 -->
        <div class="card">
          <div class="card-header"><h3>族谱加入申请</h3></div>
          <div class="card-body">
            ${this._renderTreeJoinRequests(trees)}
          </div>
        </div>
      </div>
    `);
  },

  _renderTreeJoinRequests(trees) {
    let hasRequests = false;
    let html = '';

    trees.forEach(tree => {
      const requests = Auth.getTreeJoinRequests(tree.id);
      if (requests.length > 0) {
        hasRequests = true;
        html += `
          <div style="margin-bottom:var(--sp-md)">
            <h4 style="margin-bottom:var(--sp-sm)">${tree.name || tree.surname + '氏族谱'}</h4>
            ${requests.map(r => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:var(--sp-sm) var(--sp-md);background:var(--bg-secondary);border-radius:var(--radius);margin-bottom:var(--sp-sm)">
                <div>
                  <strong>${r.userName}</strong>
                  <span style="color:var(--text-muted);font-size:0.85rem;margin-left:var(--sp-sm)">申请于 ${UI.formatTime(r.requestedAt)}</span>
                </div>
                <div style="display:flex;gap:var(--sp-sm)">
                  <button class="btn btn-primary btn-sm" onclick="AdminUsersPage.approveJoin('${tree.id}', '${r.userId}')">通过</button>
                  <button class="btn btn-danger btn-sm" onclick="AdminUsersPage.rejectJoin('${tree.id}', '${r.userId}')">拒绝</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }
    });

    return hasRequests ? html : '<p style="color:var(--text-muted)">暂无族谱加入申请</p>';
  },

  approveUser(userId) {
    Auth.approveUser(userId);
    UI.toast('已通过', 'success');
    this.render();
  },

  rejectUser(userId) {
    Auth.rejectUser(userId);
    UI.toast('已拒绝', 'info');
    this.render();
  },

  changeRole(userId, role) {
    Auth.setUserRole(userId, role);
    UI.toast('角色已更新', 'success');
  },

  async deleteUser(userId) {
    const ok = await UI.confirm('确定删除该用户？此操作不可恢复。');
    if (ok) {
      Auth.deleteUser(userId);
      UI.toast('已删除', 'success');
      this.render();
    }
  },

  approveJoin(treeId, userId) {
    Auth.approveJoinRequest(treeId, userId);
    UI.toast('已通过', 'success');
    this.render();
  },

  rejectJoin(treeId, userId) {
    Auth.rejectJoinRequest(treeId, userId);
    UI.toast('已拒绝', 'info');
    this.render();
  }
};
