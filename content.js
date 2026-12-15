(function () {
  'use strict';

  if (window.__cgptBulkLoaded) return;
  window.__cgptBulkLoaded = true;

  const ALLOWED_ORIGINS = new Set(['https://chatgpt.com', 'https://chat.openai.com']);
  const CONVERSATION_ID_RE = /\/c\/([a-f0-9-]{8,64})/i;
  const VALID_ID_RE = /^[a-f0-9-]{8,64}$/i;
  const REQUEST_DELAY_MS = 250;

  let selectionMode = true;
  let isRunning = false;
  let abortRequested = false;
  let pendingConfirmAction = null;
  let lastCheckedId = null;
  let renderScheduled = false;
  const selectedIds = new Set();

  function assertAllowedOrigin() {
    if (!ALLOWED_ORIGINS.has(window.location.origin)) {
      throw new Error('Blocked: unsupported origin.');
    }
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function extractConversationId(href) {
    if (typeof href !== 'string') return null;
    const match = href.match(CONVERSATION_ID_RE);
    const id = match ? match[1] : null;
    return id && VALID_ID_RE.test(id) ? id : null;
  }

  function getCookie(name) {
    const parts = document.cookie.split('; ');
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      if (part.slice(0, idx) === name) {
        return decodeURIComponent(part.slice(idx + 1));
      }
    }
    return null;
  }

  function getChatLinks() {
    const allLinks = Array.from(document.querySelectorAll('a[href*="/c/"]'));
    const seen = new Set();
    return allLinks.filter((link) => {
      if (link.closest('main')) return false;
      if (!isElementVisible(link)) return false;
      const id = extractConversationId(link.getAttribute('href'));
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }

  function findSidebarMount() {
    const candidates = [
      document.querySelector('nav[aria-label*="Chat" i]'),
      ...Array.from(document.querySelectorAll('nav')),
      ...Array.from(document.querySelectorAll('aside')),
      document.querySelector('#stage-slideover-sidebar'),
    ].filter(Boolean);

    for (const el of candidates) {
      if (isElementVisible(el)) {
        return { el, floating: false };
      }
    }

    const firstLink = getChatLinks()[0];
    if (firstLink) {
      const container = firstLink.closest('nav, aside, [role="navigation"]') || firstLink.parentElement;
      if (container && isElementVisible(container)) {
        return { el: container, floating: false };
      }
    }

    return { el: document.body, floating: true };
  }

  async function fetchAccessToken() {
    assertAllowedOrigin();
    const res = await fetch('/api/auth/session', {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`Session request failed (${res.status})`);
    }
    const data = await res.json();
    if (!data || typeof data.accessToken !== 'string' || data.accessToken.length === 0) {
      throw new Error('Could not find ChatGPT access token. Please ensure you are signed in.');
    }
    return data.accessToken;
  }

  async function patchConversation(id, token, payload) {
    assertAllowedOrigin();
    if (!VALID_ID_RE.test(id)) {
      throw new Error('Invalid conversation ID');
    }

    const url = `/backend-api/conversation/${encodeURIComponent(id)}`;
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
    const deviceId = getCookie('oai-did');
    if (deviceId) {
      headers['OAI-Device-Id'] = deviceId;
    }

    const doFetch = () =>
      fetch(url, {
        method: 'PATCH',
        credentials: 'include',
        cache: 'no-store',
        headers,
        body: JSON.stringify(payload),
      });

    let res = await doFetch();
    if (res.status === 429) {
      await sleep(2000);
      res = await doFetch();
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
  }

  function removeChatFromDom(id) {
    const links = document.querySelectorAll('a[href*="/c/"]');
    links.forEach((link) => {
      if (link.closest('main')) return;
      if (extractConversationId(link.getAttribute('href')) !== id) return;
      const listItem = link.closest('li') || link.parentElement;
      if (listItem) {
        listItem.remove();
      } else {
        link.remove();
      }
    });
  }

  function createEl(tag, options = {}) {
    const el = document.createElement(tag);
    if (options.id) el.id = options.id;
    if (options.className) el.className = options.className;
    if (options.type) el.type = options.type;
    if (options.text) el.textContent = options.text;
    if (options.disabled) el.disabled = true;
    if (options.display) el.style.display = options.display;
    if (options.marginTop) el.style.marginTop = options.marginTop;
    return el;
  }

  function updatePanelUI() {
    const container = document.getElementById('cgpt-bulk-container');
    if (!container) return;

    const toggleBtn = container.querySelector('#cgpt-bulk-toggle');
    const controls = container.querySelector('#cgpt-bulk-controls');
    const selectAllBtn = container.querySelector('#cgpt-bulk-select-all');
    const deleteBtn = container.querySelector('#cgpt-bulk-delete');
    const archiveBtn = container.querySelector('#cgpt-bulk-archive');
    const stopBtn = container.querySelector('#cgpt-bulk-stop');
    const statusEl = container.querySelector('#cgpt-bulk-status');

    if (toggleBtn) {
      toggleBtn.textContent = selectionMode ? '✕ Exit Bulk Select' : '☑️ Bulk Select Chats';
      toggleBtn.disabled = isRunning;
    }

    if (controls) {
      controls.style.display = selectionMode ? 'block' : 'none';
    }

    const links = getChatLinks();
    const visibleIds = links.map((l) => extractConversationId(l.getAttribute('href'))).filter(Boolean);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    const count = selectedIds.size;

    if (count === 0) {
      pendingConfirmAction = null;
    }

    if (selectAllBtn) {
      selectAllBtn.textContent = allSelected ? 'Deselect All' : `Select All (${visibleIds.length})`;
      selectAllBtn.disabled = isRunning || visibleIds.length === 0;
    }

    if (deleteBtn) {
      const confirmingDelete = pendingConfirmAction === 'delete';
      deleteBtn.textContent = confirmingDelete ? `Confirm Delete (${count})` : `Delete (${count})`;
      deleteBtn.classList.toggle('cgpt-bulk-btn-confirm', confirmingDelete);
      deleteBtn.disabled = isRunning || count === 0;
    }

    if (archiveBtn) {
      const confirmingArchive = pendingConfirmAction === 'archive';
      archiveBtn.textContent = confirmingArchive ? `Confirm Archive (${count})` : `Archive (${count})`;
      archiveBtn.disabled = isRunning || count === 0;
    }

    if (stopBtn) {
      stopBtn.style.display = isRunning ? 'block' : 'none';
    }

    if (statusEl && !isRunning && selectionMode && !statusEl.dataset.sticky) {
      if (pendingConfirmAction) {
        statusEl.textContent = `Click Confirm ${pendingConfirmAction === 'delete' ? 'Delete' : 'Archive'} again to proceed.`;
      } else if (visibleIds.length === 0) {
        statusEl.textContent = 'No sidebar chats found. Open the sidebar first.';
      } else if (count > 0) {
        statusEl.textContent = `${count} selected (Shift+click for range)`;
      } else {
        statusEl.textContent = 'Select chats in sidebar (Shift+click for range)';
      }
    }
  }

  function setStatus(text, sticky = false) {
    const statusEl = document.querySelector('#cgpt-bulk-status');
    if (!statusEl) return;
    statusEl.textContent = text;
    if (sticky) {
      statusEl.dataset.sticky = '1';
    } else {
      delete statusEl.dataset.sticky;
    }
  }

  function setProgress(current, total) {
    const wrap = document.querySelector('#cgpt-bulk-progress');
    const fill = document.querySelector('#cgpt-bulk-progress-fill');
    if (!wrap || !fill) return;
    if (total <= 0) {
      wrap.style.display = 'none';
      fill.style.width = '0%';
      return;
    }
    wrap.style.display = 'block';
    const pct = Math.min(100, Math.round((current / total) * 100));
    fill.style.width = `${pct}%`;
  }

  function syncCheckboxes() {
    const links = getChatLinks();

    if (!selectionMode) {
      document.querySelectorAll('.cgpt-bulk-checkbox').forEach((cb) => cb.remove());
      return;
    }

    links.forEach((link) => {
      const id = extractConversationId(link.getAttribute('href'));
      if (!id) return;

      let cb = link.querySelector('.cgpt-bulk-checkbox');
      if (!cb) {
        if (!link.dataset.cgptBulkBound) {
          link.dataset.cgptBulkBound = '1';
          link.addEventListener('click', (e) => {
            if (e.target && e.target.classList && e.target.classList.contains('cgpt-bulk-checkbox')) {
              e.preventDefault();
            }
          });
        }

        cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'cgpt-bulk-checkbox';
        cb.dataset.chatId = id;

        cb.addEventListener('click', (e) => {
          e.stopPropagation();
          pendingConfirmAction = null;

          const currentLinks = getChatLinks();
          const currentIds = currentLinks.map((l) => extractConversationId(l.getAttribute('href'))).filter(Boolean);

          if (e.shiftKey && lastCheckedId && lastCheckedId !== id) {
            const start = currentIds.indexOf(lastCheckedId);
            const end = currentIds.indexOf(id);
            if (start !== -1 && end !== -1) {
              const [lo, hi] = start < end ? [start, end] : [end, start];
              for (let i = lo; i <= hi; i++) {
                if (cb.checked) {
                  selectedIds.add(currentIds[i]);
                } else {
                  selectedIds.delete(currentIds[i]);
                }
              }
            }
          } else {
            if (cb.checked) {
              selectedIds.add(id);
            } else {
              selectedIds.delete(id);
            }
          }

          lastCheckedId = id;
          setStatus('', false);
          syncCheckboxes();
          updatePanelUI();
        });

        link.insertBefore(cb, link.firstChild);
      }

      cb.checked = selectedIds.has(id);
      cb.disabled = isRunning;
    });
  }

  async function runBatch(action) {
    const ids = Array.from(selectedIds).filter((id) => VALID_ID_RE.test(id));
    if (ids.length === 0 || isRunning) return;

    if (pendingConfirmAction !== action) {
      pendingConfirmAction = action;
      setStatus('', false);
      updatePanelUI();
      return;
    }

    pendingConfirmAction = null;
    isRunning = true;
    abortRequested = false;
    updatePanelUI();
    syncCheckboxes();
    setProgress(0, ids.length);
    setStatus('Authenticating...', true);

    let token = null;
    let succeeded = 0;
    let failed = 0;
    let lastError = '';
    const currentPath = window.location.pathname;
    let currentChatRemoved = false;

    try {
      token = await fetchAccessToken();
      const payload = action === 'delete' ? { is_visible: false } : { is_archived: true };

      for (let i = 0; i < ids.length; i++) {
        if (abortRequested) break;
        const id = ids[i];
        setStatus(`${action === 'delete' ? 'Deleting' : 'Archiving'} ${i + 1} / ${ids.length}...`, true);

        try {
          await patchConversation(id, token, payload);
          succeeded++;
          selectedIds.delete(id);
          removeChatFromDom(id);
          if (currentPath.includes(`/c/${id}`)) {
            currentChatRemoved = true;
          }
        } catch (err) {
          failed++;
          lastError = err && err.message ? err.message : 'Request failed';
        }

        setProgress(i + 1, ids.length);
        if (i < ids.length - 1 && !abortRequested) {
          await sleep(REQUEST_DELAY_MS);
        }
      }
    } catch (err) {
      setStatus(`Error: ${err && err.message ? err.message : 'Authentication failed'}`, true);
      isRunning = false;
      abortRequested = false;
      setProgress(0, 0);
      updatePanelUI();
      syncCheckboxes();
      return;
    } finally {
      token = null;
    }

    isRunning = false;
    const wasAborted = abortRequested;
    abortRequested = false;

    setProgress(0, 0);
    if (wasAborted) {
      setStatus(`Stopped. ${succeeded} succeeded, ${failed} failed.`, true);
    } else if (failed > 0) {
      setStatus(`Done: ${succeeded} succeeded, ${failed} failed (${lastError}).`, true);
    } else {
      setStatus(`Done: ${succeeded} chat(s) ${action === 'delete' ? 'deleted' : 'archived'}.`, true);
    }

    updatePanelUI();
    syncCheckboxes();

    if (currentChatRemoved && action === 'delete') {
      window.location.href = '/';
    }
  }

  function toggleSelectionMode(forceState) {
    selectionMode = typeof forceState === 'boolean' ? forceState : !selectionMode;
    pendingConfirmAction = null;
    if (!selectionMode) {
      selectedIds.clear();
      lastCheckedId = null;
    }
    setStatus('', false);
    syncCheckboxes();
    updatePanelUI();
  }

  function buildPanelDom() {
    const container = createEl('div', { id: 'cgpt-bulk-container' });

    const topRow = createEl('div', { className: 'cgpt-bulk-row' });
    const toggleBtn = createEl('button', {
      id: 'cgpt-bulk-toggle',
      type: 'button',
      className: 'cgpt-bulk-btn cgpt-bulk-btn-primary',
      text: '☑️ Bulk Select Chats',
    });
    topRow.appendChild(toggleBtn);

    const controls = createEl('div', { id: 'cgpt-bulk-controls', display: 'none' });

    const selectRow = createEl('div', { className: 'cgpt-bulk-row', marginTop: '6px' });
    const selectAllBtn = createEl('button', {
      id: 'cgpt-bulk-select-all',
      type: 'button',
      className: 'cgpt-bulk-btn',
      text: 'Select All',
    });
    selectRow.appendChild(selectAllBtn);

    const actionRow = createEl('div', { className: 'cgpt-bulk-row' });
    const deleteBtn = createEl('button', {
      id: 'cgpt-bulk-delete',
      type: 'button',
      className: 'cgpt-bulk-btn cgpt-bulk-btn-danger',
      text: 'Delete (0)',
      disabled: true,
    });
    const archiveBtn = createEl('button', {
      id: 'cgpt-bulk-archive',
      type: 'button',
      className: 'cgpt-bulk-btn cgpt-bulk-btn-archive',
      text: 'Archive (0)',
      disabled: true,
    });
    actionRow.appendChild(deleteBtn);
    actionRow.appendChild(archiveBtn);

    const stopRow = createEl('div', { className: 'cgpt-bulk-row' });
    const stopBtn = createEl('button', {
      id: 'cgpt-bulk-stop',
      type: 'button',
      className: 'cgpt-bulk-btn cgpt-bulk-btn-stop',
      text: 'Stop',
      display: 'none',
    });
    stopRow.appendChild(stopBtn);

    const progress = createEl('div', { id: 'cgpt-bulk-progress', className: 'cgpt-bulk-progress', display: 'none' });
    const progressFill = createEl('div', { id: 'cgpt-bulk-progress-fill', className: 'cgpt-bulk-progress-fill' });
    progress.appendChild(progressFill);

    const status = createEl('div', { id: 'cgpt-bulk-status', className: 'cgpt-bulk-status' });

    controls.appendChild(selectRow);
    controls.appendChild(actionRow);
    controls.appendChild(stopRow);
    controls.appendChild(progress);
    controls.appendChild(status);

    container.appendChild(topRow);
    container.appendChild(controls);

    toggleBtn.addEventListener('click', () => toggleSelectionMode());
    selectAllBtn.addEventListener('click', () => {
      pendingConfirmAction = null;
      const links = getChatLinks();
      const visibleIds = links.map((l) => extractConversationId(l.getAttribute('href'))).filter(Boolean);
      const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
      if (allSelected) {
        visibleIds.forEach((id) => selectedIds.delete(id));
      } else {
        visibleIds.forEach((id) => selectedIds.add(id));
      }
      setStatus('', false);
      syncCheckboxes();
      updatePanelUI();
    });
    deleteBtn.addEventListener('click', () => runBatch('delete'));
    archiveBtn.addEventListener('click', () => runBatch('archive'));
    stopBtn.addEventListener('click', () => {
      abortRequested = true;
      setStatus('Stopping after current request...', true);
    });

    return container;
  }

  function ensurePanel() {
    const existing = document.getElementById('cgpt-bulk-container');
    if (existing && isElementVisible(existing)) return;
    if (existing) existing.remove();

    const mount = findSidebarMount();
    if (!mount || !mount.el) return;

    const container = buildPanelDom();
    if (mount.floating) {
      container.classList.add('cgpt-bulk-floating');
      document.body.appendChild(container);
    } else {
      const firstChild = mount.el.firstElementChild;
      if (firstChild) {
        mount.el.insertBefore(container, firstChild);
      } else {
        mount.el.appendChild(container);
      }
    }

    updatePanelUI();
  }

  function scheduleRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    setTimeout(() => {
      renderScheduled = false;
      ensurePanel();
      if (selectionMode) {
        syncCheckboxes();
        updatePanelUI();
      }
    }, 150);
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'CGPT_TOGGLE_PANEL') {
      ensurePanel();
      toggleSelectionMode();
    }
  });

  const observer = new MutationObserver(scheduleRender);
  observer.observe(document.body, { childList: true, subtree: true });
  scheduleRender();
})();
