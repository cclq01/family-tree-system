/* ==================== 多语言系统 ==================== */
const I18n = {
  currentLang: 'zh-CN',
  translations: {
    'zh-CN': {
      app_name: '族谱管理系统',
      nav: {
        dashboard: '我的族谱', tree: '世系树', permissions: '权限管理',
        versions: '版本记录', moments: '家族动态', chat: '家族群聊',
        activities: '家族活动', memorial: '线上祭祖', honors: '荣誉墙',
        ai_tools: 'AI工具', export: '数据导出', settings: '设置'
      },
      groups: { main: '核心功能', social: '家族社交', culture: '家族文化', tools: '工具' },
      auth: { login: '登录', register: '注册', username: '用户名', password: '密码', name: '姓名', login_btn: '登 录', reg_btn: '注 册', no_account: '没有账号？', has_account: '已有账号？', reg_success: '注册成功，请登录' },
      common: {
        save: '保存', cancel: '取消', confirm: '确认', delete: '删除', edit: '编辑',
        add: '添加', search: '搜索', loading: '加载中...', no_data: '暂无数据',
        success: '操作成功', error: '操作失败', confirm_delete: '确定删除吗？',
        back: '返回', more: '更多', all: '全部', close: '关闭'
      },
      tree: {
        new_tree: '新建族谱', tree_name: '族谱名称', surname: '姓氏', hall_name: '堂号',
        ancestor: '始祖', intro: '简介', privacy: '隐私设置', privacy_public: '公开',
        privacy_private: '私密', privacy_branch: '仅支系可见',
        add_person: '添加族人', edit_person: '编辑信息', delete_person: '删除族人',
        name: '姓名', gender: '性别', male: '男', female: '女',
        birth_date: '出生日期', death_date: '去世日期', birth_place: '籍贯',
        current_city: '现居地', generation: '辈分', bio: '简介',
        relation_type: '关系类型', relation_spouse: '配偶', relation_child: '子女',
        relation_adopted: '过继', relation_married_in: '入赘',
        zoom_in: '放大', zoom_out: '缩小', fit_view: '适应屏幕', expand_all: '展开全部', collapse_all: '折叠全部'
      },
      perms: {
        title: '权限管理', assign: '分配管理员', branch_admin: '支系管理员',
        total_admin: '总族长', member: '普通成员', visitor: '访客',
        select_branch: '选择支系', select_user: '选择用户'
      },
      versions: {
        title: '版本记录', current: '当前版本', rollback: '回滚到此版本',
        version_id: '版本号', modified_by: '修改人', modified_at: '修改时间',
        changes: '变更内容', rollback_confirm: '确定回滚到此版本吗？当前修改将生成新版本记录。'
      },
      moments: {
        title: '家族动态', publish: '发布动态', placeholder: '分享家族故事...',
        like: '点赞', comment: '评论', pin: '置顶', branch_only: '仅支系可见',
        all_visible: '全族可见'
      },
      chat: {
        title: '家族群聊', send: '发送', type_msg: '输入消息...',
        all_chat: '全族群', branch_chat: '支系群', announcement: '群公告'
      },
      activities: {
        title: '家族活动', create: '发布活动', name: '活动名称',
        date: '活动时间', location: '活动地点', desc: '活动说明',
        signup: '报名', signed: '已报名', cancel_signup: '取消报名',
        attendees: '报名人数', status_upcoming: '未开始', status_ongoing: '进行中', status_ended: '已结束'
      },
      memorial: {
        title: '线上祭祖', digital_memorial: '数字纪念堂',
        offer_flower: '献花', offer_incense: '上香', offer_food: '供品',
        leave_message: '留言', tribute_log: '祭拜记录'
      },
      honors: {
        title: '荣誉墙', add_honor: '添加荣誉', category: '类别',
        cat_academic: '学业', cat_career: '事业', cat_good_deeds: '善行',
        cat_special: '特别荣誉', person: '获奖人', description: '描述'
      },
      ai: {
        title: 'AI智能修谱', ocr_scan: '老族谱OCR识别', ocr_desc: '上传老族谱照片，AI自动识别繁体/手写文字，批量导入族人',
        logic_check: '世系逻辑校验', logic_check_desc: 'AI自动检查辈分错误、时间冲突、关系矛盾',
        genzi_write: '字辈智能续写', genzi_write_desc: '根据现有字辈，AI生成多套续写方案及寓意',
        text_gen: '族谱文案生成', text_gen_desc: '自动生成族谱序言、修谱凡例、家族简介、人物小传',
        relation_calc: '亲属关系计算', relation_calc_desc: '输入两人，AI自动计算关系并输出标准称谓',
        translate: '多语言翻译', translate_desc: '族谱内容自动翻译为中文繁体、英文等',
        root_search: '全网寻根', root_search_desc: '根据字辈、始祖、堂号匹配同源宗亲',
        generating: 'AI生成中...'
      },
      export: {
        title: '数据导出与备份', png: '族谱树PNG图片', png_desc: '导出高清世系树图片',
        excel: 'Excel表格', excel_desc: '导出全族人员信息表格',
        json_backup: 'JSON完整备份', json_backup_desc: '完整数据备份，可随时导入恢复',
        text_export: '文字版族谱', text_export_desc: '导出完整文字版族谱',
        version_log: '版本日志', version_log_desc: '导出所有修改历史记录',
        import: '导入恢复', import_desc: '从JSON备份文件恢复数据'
      },
      settings: { title: '设置', language: '语言', theme: '主题' }
    },
    'zh-TW': {
      app_name: '族譜管理系統',
      nav: {
        dashboard: '我的族譜', tree: '世系樹', permissions: '權限管理',
        versions: '版本記錄', moments: '家族動態', chat: '家族群聊',
        activities: '家族活動', memorial: '線上祭祖', honors: '榮譽牆',
        ai_tools: 'AI工具', export: '數據匯出', settings: '設定'
      },
      common: { save: '儲存', cancel: '取消', confirm: '確認', delete: '刪除', edit: '編輯', add: '添加', search: '搜尋', success: '操作成功' }
    },
    'en': {
      app_name: 'Family Tree System',
      nav: {
        dashboard: 'My Trees', tree: 'Family Tree', permissions: 'Permissions',
        versions: 'Version History', moments: 'Family Feed', chat: 'Family Chat',
        activities: 'Activities', memorial: 'Memorial', honors: 'Honor Wall',
        ai_tools: 'AI Tools', export: 'Export & Backup', settings: 'Settings'
      },
      common: { save: 'Save', cancel: 'Cancel', confirm: 'Confirm', delete: 'Delete', edit: 'Edit', add: 'Add', search: 'Search', success: 'Success' }
    }
  },

  t(key) {
    const keys = key.split('.');
    let val = this.translations[this.currentLang];
    for (const k of keys) {
      val = val?.[k];
      if (!val) break;
    }
    // 回退到中文
    if (!val && this.currentLang !== 'zh-CN') {
      val = this.translations['zh-CN'];
      for (const k of keys) { val = val?.[k]; if (!val) break; }
    }
    return val || key;
  },

  setLang(lang) {
    this.currentLang = lang;
    localStorage.setItem('ft_lang', lang);
    document.documentElement.lang = lang;
  },

  init() {
    const saved = localStorage.getItem('ft_lang');
    if (saved) this.currentLang = saved;
    document.documentElement.lang = this.currentLang;
  },

  getSupportedLangs() {
    return [
      { code: 'zh-CN', name: '简体中文' },
      { code: 'zh-TW', name: '繁體中文' },
      { code: 'en', name: 'English' }
    ];
  }
};
