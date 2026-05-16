/**
 * 数据分析笔记本 — 主应用逻辑
 */
(function () {
  'use strict';

  // ===== 状态 =====
  var state = {
    currentCategory: 'all',
    currentNoteId: null,
    searchQuery: '',
    editingNoteId: null,
    confirmCallback: null,
    addingCategory: false
  };

  // ===== DOM 引用 =====
  var $ = function(sel) { return document.querySelector(sel); };
  var $$ = function(sel) { return document.querySelectorAll(sel); };

  var dom = {
    categoryNav: $('#categoryNav'),
    searchInput: $('#searchInput'),
    searchClear: $('#searchClear'),
    noteList: $('#noteList'),
    contentPlaceholder: $('#contentPlaceholder'),
    contentDetail: $('#contentDetail'),
    detailCategory: $('#detailCategory'),
    detailTitle: $('#detailTitle'),
    detailTags: $('#detailTags'),
    detailContent: $('#detailContent'),
    detailMeta: $('#detailMeta'),
    modalOverlay: $('#modalOverlay'),
    modalTitle: $('#modalTitle'),
    noteCategory: $('#noteCategory'),
    noteTitle: $('#noteTitle'),
    noteTags: $('#noteTags'),
    noteContent: $('#noteContent'),
    confirmOverlay: $('#confirmOverlay'),
    confirmTitle: $('#confirmTitle'),
    confirmMsg: $('#confirmMsg'),
    importFile: $('#importFile')
  };

  // ===== 工具 =====
  function formatDate(isoStr) {
    var d = new Date(isoStr);
    return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }) +
      ' ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function getCatInfo(id) {
    var cats = Store.getCategories();
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].id === id) return cats[i];
    }
    return { id: id, name: id, icon: 'folder', color: '#9498a8' };
  }

  function showToast(msg, type) {
    type = type || '';
    var el = document.createElement('div');
    el.className = 'toast' + (type ? ' toast-' + type : '');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s';
      setTimeout(function () { el.remove(); }, 300);
    }, 2200);
  }

  // ===== 渲染分类导航 =====
  function renderCategories() {
    var cats = Store.getCategories();
    var counts = Store.getCounts();
    var html = '';

    // "全部笔记"
    html += '<div class="category-item' + (state.currentCategory === 'all' ? ' active' : '') + '" data-category="all">';
    html += '<i data-lucide="book-open"></i><span>全部笔记</span>';
    html += '<span class="count">' + (counts.all || 0) + '</span>';
    html += '</div>';

    // 各分类
    cats.forEach(function (cat) {
      html += '<div class="category-item' + (state.currentCategory === cat.id ? ' active' : '') + '" data-category="' + cat.id + '">';
      html += '<i data-lucide="' + cat.icon + '" style="color:' + cat.color + '"></i>';
      html += '<span>' + escapeHtml(cat.name) + '</span>';
      html += '<span class="count">' + (counts[cat.id] || 0) + '</span>';
      if (!cat.isDefault) {
        html += '<button class="cat-delete-btn" data-catid="' + cat.id + '" title="删除分类">&times;</button>';
      }
      html += '</div>';
    });

    // 添加分类行
    if (state.addingCategory) {
      html += '<div class="category-add-form">';
      html += '<input type="text" id="newCatName" placeholder="分类名称..." maxlength="20">';
      html += '<button id="btnCatConfirm" class="btn btn-sm btn-primary">确定</button>';
      html += '<button id="btnCatCancel" class="btn btn-sm">取消</button>';
      html += '</div>';
    }

    dom.categoryNav.innerHTML = html;

    // 重新初始化图标
    if (typeof lucide !== 'undefined') lucide.createIcons();

    // 绑定分类点击
    dom.categoryNav.querySelectorAll('.category-item').forEach(function (item) {
      item.addEventListener('click', function (e) {
        if (e.target.classList.contains('cat-delete-btn')) return;
        state.currentCategory = this.dataset.category;
        state.searchQuery = '';
        state.currentNoteId = null;
        dom.searchInput.value = '';
        dom.searchClear.style.display = 'none';
        renderAll();
      });
    });

    // 绑定删除分类按钮
    dom.categoryNav.querySelectorAll('.cat-delete-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var catId = this.dataset.catid;
        var cat = getCatInfo(catId);
        var noteCount = (counts[catId] || 0);
        var msg = '确定删除分类「' + cat.name + '」？';
        if (noteCount > 0) {
          msg += ' 该分类下的 ' + noteCount + ' 条笔记将移至默认分类。';
        }
        showConfirm('删除分类', msg, function () {
          Store.deleteCategory(catId);
          if (state.currentCategory === catId) state.currentCategory = 'all';
          showToast('分类已删除', 'success');
          hideConfirm();
          renderAll();
        });
      });
    });

    // 绑定添加分类表单
    var nameInput = $('#newCatName');
    var btnConfirm = $('#btnCatConfirm');
    var btnCancel = $('#btnCatCancel');

    if (nameInput) {
      setTimeout(function () { nameInput.focus(); }, 50);
      btnConfirm.addEventListener('click', function () {
        var name = nameInput.value.trim();
        if (!name) { showToast('请输入分类名称', 'error'); return; }
        Store.addCategory(name, 'folder');
        state.addingCategory = false;
        showToast('分类已创建', 'success');
        renderAll();
      });
      btnCancel.addEventListener('click', function () {
        state.addingCategory = false;
        renderCategories();
      });
      nameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') btnConfirm.click();
        if (e.key === 'Escape') btnCancel.click();
      });
    }
  }

  // ===== 渲染分类下拉 =====
  function renderCategorySelect() {
    var cats = Store.getCategories();
    var html = '';
    cats.forEach(function (cat) {
      html += '<option value="' + cat.id + '">' + escapeHtml(cat.name) + '</option>';
    });
    dom.noteCategory.innerHTML = html;
  }

  // ===== 渲染笔记列表 =====
  function renderNoteList() {
    var notes;
    if (state.searchQuery) {
      notes = Store.search(state.searchQuery);
    } else {
      notes = Store.getByCategory(state.currentCategory);
    }

    dom.noteList.innerHTML = '';

    if (notes.length === 0) {
      dom.noteList.innerHTML = '<div class="note-list-empty">没有找到笔记</div>';
      return;
    }

    notes.forEach(function (note) {
      var cat = getCatInfo(note.category);
      var item = document.createElement('div');
      item.className = 'note-item' + (state.currentNoteId === note.id ? ' active' : '');
      item.dataset.id = note.id;
      item.dataset.category = note.category;
      item.innerHTML =
        '<div class="note-item-title">' + escapeHtml(note.title) + '</div>' +
        '<div class="note-item-meta">' +
        '<span class="note-item-cat-dot" style="background:' + cat.color + '"></span>' +
        escapeHtml(cat.name) +
        '<span style="margin-left:auto">' + formatDate(note.updatedAt).split(' ')[0] + '</span>' +
        '</div>';
      item.addEventListener('click', function () { selectNote(note.id); });
      dom.noteList.appendChild(item);
    });
  }

  // ===== 渲染笔记详情 =====
  function renderNoteDetail() {
    if (!state.currentNoteId) {
      dom.contentPlaceholder.style.display = '';
      dom.contentDetail.style.display = 'none';
      return;
    }

    var note = Store.getById(state.currentNoteId);
    if (!note) {
      dom.contentPlaceholder.style.display = '';
      dom.contentDetail.style.display = 'none';
      state.currentNoteId = null;
      return;
    }

    var cat = getCatInfo(note.category);

    dom.contentPlaceholder.style.display = 'none';
    dom.contentDetail.style.display = '';

    dom.detailCategory.textContent = cat.name;
    dom.detailCategory.style.cssText = 'background:' + cat.color + '22;color:' + cat.color;

    dom.detailTitle.textContent = note.title;

    dom.detailTags.innerHTML = '';
    if (note.tags && note.tags.length) {
      note.tags.forEach(function (tag) {
        var span = document.createElement('span');
        span.className = 'content-tag';
        span.textContent = tag;
        dom.detailTags.appendChild(span);
      });
    }

    dom.detailContent.innerHTML = marked.parse(note.content || '');
    dom.detailContent.querySelectorAll('pre code').forEach(function (block) {
      hljs.highlightElement(block);
    });

    dom.detailMeta.innerHTML =
      '创建于 ' + formatDate(note.createdAt) + ' &nbsp;|&nbsp; 更新于 ' + formatDate(note.updatedAt);

    $$('.note-item').forEach(function (el) {
      el.classList.toggle('active', el.dataset.id === note.id);
    });
  }

  function selectNote(id) {
    state.currentNoteId = id;
    state.searchQuery = '';
    dom.searchInput.value = '';
    dom.searchClear.style.display = 'none';
    renderAll();
  }

  function renderAll() {
    renderCategories();
    renderCategorySelect();
    renderNoteList();
    renderNoteDetail();
  }

  // ===== 搜索 =====
  dom.searchInput.addEventListener('input', function () {
    state.searchQuery = this.value.trim();
    state.currentNoteId = null;
    dom.searchClear.style.display = state.searchQuery ? '' : 'none';
    renderNoteList();
    dom.contentPlaceholder.style.display = '';
    dom.contentDetail.style.display = 'none';
  });

  dom.searchClear.addEventListener('click', function () {
    state.searchQuery = '';
    state.currentNoteId = null;
    dom.searchInput.value = '';
    this.style.display = 'none';
    renderAll();
  });

  // ===== 弹窗 =====
  function openModal(note) {
    renderCategorySelect();
    if (note) {
      state.editingNoteId = note.id;
      dom.modalTitle.textContent = '编辑笔记';
      dom.noteCategory.value = note.category;
      dom.noteTitle.value = note.title;
      dom.noteTags.value = (note.tags || []).join(', ');
      dom.noteContent.value = note.content;
    } else {
      state.editingNoteId = null;
      dom.modalTitle.textContent = '新建笔记';
      var cats = Store.getCategories();
      dom.noteCategory.value = state.currentCategory === 'all' ? cats[0].id : state.currentCategory;
      dom.noteTitle.value = '';
      dom.noteTags.value = '';
      dom.noteContent.value = '';
    }
    dom.modalOverlay.style.display = '';
    setTimeout(function () { dom.noteTitle.focus(); }, 100);
  }

  function closeModal() {
    dom.modalOverlay.style.display = 'none';
    state.editingNoteId = null;
  }

  function saveNote() {
    var title = dom.noteTitle.value.trim();
    if (!title) {
      showToast('请输入标题', 'error');
      return;
    }

    var data = {
      category: dom.noteCategory.value,
      title: title,
      tags: dom.noteTags.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean),
      content: dom.noteContent.value
    };

    if (state.editingNoteId) {
      Store.update(state.editingNoteId, data);
      showToast('笔记已更新', 'success');
    } else {
      var created = Store.create(data);
      state.currentNoteId = created.id;
      state.currentCategory = 'all';
      showToast('笔记已创建', 'success');
    }

    closeModal();
    renderAll();
  }

  $('#btnSave').addEventListener('click', saveNote);
  $('#btnCancel').addEventListener('click', closeModal);
  $('#btnModalClose').addEventListener('click', closeModal);

  dom.modalOverlay.addEventListener('click', function (e) {
    if (e.target === dom.modalOverlay) closeModal();
  });

  // ===== 新建笔记 =====
  $('#btnNewNote').addEventListener('click', function () {
    openModal(null);
  });

  // ===== 编辑笔记 =====
  $('#btnEdit').addEventListener('click', function () {
    if (!state.currentNoteId) return;
    var note = Store.getById(state.currentNoteId);
    if (note) openModal(note);
  });

  // ===== 删除笔记 =====
  function showConfirm(title, msg, callback) {
    dom.confirmTitle.textContent = title;
    dom.confirmMsg.textContent = msg;
    dom.confirmOverlay.style.display = '';
    state.confirmCallback = callback;
  }

  function hideConfirm() {
    dom.confirmOverlay.style.display = 'none';
    state.confirmCallback = null;
  }

  $('#btnDelete').addEventListener('click', function () {
    if (!state.currentNoteId) return;
    showConfirm('删除笔记', '确定要删除这条笔记吗？此操作不可撤销。', function () {
      Store.delete(state.currentNoteId);
      state.currentNoteId = null;
      showToast('笔记已删除', 'success');
      hideConfirm();
      renderAll();
    });
  });

  $('#btnConfirmOk').addEventListener('click', function () {
    if (state.confirmCallback) state.confirmCallback();
  });

  $('#btnConfirmCancel').addEventListener('click', hideConfirm);

  dom.confirmOverlay.addEventListener('click', function (e) {
    if (e.target === dom.confirmOverlay) hideConfirm();
  });

  // ===== 新建分类 =====
  $('#btnAddCategory').addEventListener('click', function () {
    state.addingCategory = !state.addingCategory;
    renderCategories();
  });

  // ===== 导出 =====
  $('#btnExport').addEventListener('click', function () {
    Store.export();
    showToast('数据已导出', 'success');
  });

  // ===== 导入 =====
  $('#btnImport').addEventListener('click', function () {
    dom.importFile.click();
  });

  dom.importFile.addEventListener('change', function () {
    var file = this.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) {
      try {
        var result = Store.import(e.target.result);
        showToast('导入了 ' + result.added + ' 条新笔记（共 ' + result.total + ' 条）', 'success');
        state.currentNoteId = null;
        state.currentCategory = 'all';
        renderAll();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
    reader.readAsText(file);
    this.value = '';
  });

  // ===== 重置 =====
  $('#btnReset').addEventListener('click', function () {
    showConfirm('重置数据', '确定要重置为默认数据吗？所有自定义笔记和分类将被删除。', function () {
      Store.reset();
      state.currentNoteId = null;
      state.currentCategory = 'all';
      state.searchQuery = '';
      state.addingCategory = false;
      dom.searchInput.value = '';
      dom.searchClear.style.display = 'none';
      showToast('数据已重置为默认', 'success');
      hideConfirm();
      renderAll();
    });
  });

  // ===== 键盘快捷键 =====
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (dom.confirmOverlay.style.display !== 'none') {
        hideConfirm();
      } else if (dom.modalOverlay.style.display !== 'none') {
        closeModal();
      } else if (state.addingCategory) {
        state.addingCategory = false;
        renderCategories();
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      if (dom.modalOverlay.style.display !== 'none') {
        e.preventDefault();
        saveNote();
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      if (dom.modalOverlay.style.display === 'none' && dom.confirmOverlay.style.display === 'none') {
        e.preventDefault();
        openModal(null);
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      dom.searchInput.focus();
    }
  });

  // ===== 初始化 =====
  function init() {
    if (!localStorage.getItem('datanotes_notes')) {
      Store.reset();
    }

    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    if (typeof marked !== 'undefined') {
      marked.setOptions({ breaks: true, gfm: true });
    }

    renderAll();

    var allNotes = Store.getByCategory('all');
    if (allNotes.length > 0) {
      selectNote(allNotes[0].id);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
