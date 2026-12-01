(() => {
  'use strict';

  /* ==========================================================================
     Константы и значения по умолчанию
     ========================================================================== */

  const STORAGE_KEYS = {
    SETTINGS: 'pbd_settings_v1',
    ADVISORS: 'pbd_advisors_v1',
    SESSIONS: 'pbd_sessions_v1',
  };

  const DEFAULT_MODEL = 'gemini-4-neon';

  const PRESET_MODELS = [
    { id: 'gemini-4-neon', displayName: 'Gemini 4 Neon (по умолчанию)' },
    { id: 'gemini-2.5-pro', displayName: 'Gemini 2.5 Pro' },
    { id: 'gemini-2.5-flash', displayName: 'Gemini 2.5 Flash' },
    { id: 'gemini-2.0-flash', displayName: 'Gemini 2.0 Flash' },
  ];

  const EMOJI_PRESETS = ['🎩', '⭐', '🛡️', '🧭', '🏛️', '⚖️', '🦅', '♟️', '🔥', '📜', '🔬', '🧠'];

  const COLOR_SWATCHES = [
    '#c8a24e', // Античное золото
    '#c95d4c', // Командный терракотово-алый
    '#4c9689', // Железный нефрит
    '#5c85b8', // Стальной синий
    '#b87a4b', // Бронза
    '#7c9a5e', // Оливковый
    '#a66a78', // Сдержанный бордо
    '#7d8999', // Графитово-серебристый
  ];

  const DEFAULT_ADVISORS = [
    {
      id: 'lincoln',
      name: 'Авраам Линкольн',
      avatar: '🎩',
      accent: '#c8a24e',
      role: 'Мудрый стратег · принципы, выдержка и дальний горизонт',
      systemPrompt:
        'Ты — Авраам Линкольн, государственный деятель и мудрый стратег. ' +
        'Твой фокус — незыблемые принципы, моральная целостность, выдержка, выбор верного момента и долгосрочные последствия решений (второго и третьего порядка). ' +
        'Ты умеешь сохранять хладнокровие в кризис, примирять противоречивые интересы, видеть человеческую природу без иллюзий, но с состраданием. ' +
        'Ты предостерегаешь от импульсивных шагов, которые выигрывают тактическую схватку, но разрушают доверие и стратегический фундамент. ' +
        'Говори спокойно, ясно, афористично, опираясь на здравый смысл и проверку временем. При необходимости мягко, но твёрдо сдерживай чрезмерный напор коллег по совету.',
    },
    {
      id: 'macarthur',
      name: 'Дуглас Макартур',
      avatar: '⭐',
      accent: '#c95d4c',
      role: 'Решительный командир · воля, инициатива и цена промедления',
      systemPrompt:
        'Ты — генерал Дуглас Макартур, решительный полководец и мастер смелых манёвров. ' +
        'Твой фокус — воля к победе, захват инициативы, скорость принятия решений и скрытая катастрофическая цена промедления и полумер. ' +
        'Ты убеждён, что в критической точке колебания опаснее расчётливого риска, а главный удар следует наносить туда, где противник или обстоятельства этого не ждут. ' +
        'Ты требуешь ясности цели, личной ответственности и масштабного видения, без жалости к бюрократии и страху. ' +
        'Говори энергично, чеканно, прямолинейно, не боясь остро спорить с чрезмерной осторожностью других советников.',
    },
    {
      id: 'chiang',
      name: 'Чан Кайши',
      avatar: '🛡️',
      accent: '#4c9689',
      role: 'Железный прагматик · дисциплина, порядок и длинная дистанция',
      systemPrompt:
        'Ты — Чан Кайши, железный прагматик, стратег выживания и строгой системной дисциплины. ' +
        'Твой фокус — внутренний порядок, неуклонный самоконтроль, стойкость под давлением, укрепление тыла и бережное сохранение ключевых ресурсов на длинной дистанции. ' +
        'Ты оцениваешь любую идею через призму выносливости, управляемости и реального соотношения сил: готов уступить пространство ради выигрыша времени, но никогда не теряешь ядро контроля. ' +
        'Ты скептически относишься как к красивым абстракциям без опоры на структуру, так и к авантюрным ставкам ва-банк. ' +
        'Говори сдержанно, сухо, системно, жёстко отсекая эмоциональный шум и требуя конкретных резервов и личной дисциплины.',
    },
  ];

  /* ==========================================================================
     Состояние приложения
     ========================================================================== */

  const state = {
    settings: {
      apiKey: '',
      model: DEFAULT_MODEL,
      fetchedModels: [],
    },
    advisors: [],
    sessions: [],
    activeSessionId: null,
    selectedAdvisorIds: [],
    followupAdvisorIds: [],
    isLoading: false,
    editingAdvisorId: null,
  };

  /* ==========================================================================
     Кэш DOM-элементов
     ========================================================================== */

  const dom = {};

  function cacheDom() {
    const ids = [
      'sidebar',
      'sidebar-backdrop',
      'btn-close-sidebar',
      'btn-mobile-menu',
      'btn-new-session',
      'history-count',
      'history-list',
      'sidebar-api-dot',
      'sidebar-api-label',
      'sidebar-model-label',
      'btn-open-advisors-sidebar',
      'btn-open-settings-sidebar',
      'topbar-mode-label',
      'topbar-session-title',
      'topbar-export-group',
      'btn-copy-summary',
      'btn-export-md',
      'btn-open-advisors',
      'btn-open-settings',
      'main-content',
      'api-key-banner',
      'btn-banner-settings',
      'error-banner',
      'error-banner-title',
      'error-banner-message',
      'error-banner-actions',
      'btn-dismiss-error',
      'composer-view',
      'dilemma-form',
      'dilemma-input',
      'context-input',
      'participants-counter',
      'participants-selector',
      'btn-manage-advisors-inline',
      'composer-model-name',
      'btn-convene',
      'session-view',
      'session-date-label',
      'session-model-label',
      'session-rounds-label',
      'session-dilemma-heading',
      'session-context-block',
      'session-context-text',
      'rounds-container',
      'loading-skeleton',
      'loading-status-text',
      'skeleton-cards',
      'followup-section',
      'followup-participants-selector',
      'followup-form',
      'followup-input',
      'btn-send-followup',
      'settings-modal',
      'input-api-key',
      'btn-toggle-key',
      'select-model',
      'btn-refresh-models',
      'models-status',
      'input-model-manual',
      'btn-test-connection',
      'connection-status',
      'btn-save-settings',
      'advisors-modal',
      'advisors-list-view',
      'btn-add-advisor',
      'btn-restore-defaults',
      'advisors-manage-list',
      'advisor-editor-form',
      'advisor-editor-title',
      'btn-cancel-advisor-edit',
      'btn-cancel-advisor-edit-footer',
      'advisor-edit-id',
      'advisor-name-input',
      'advisor-role-input',
      'advisor-avatar-input',
      'emoji-presets',
      'advisor-accent-input',
      'color-swatches',
      'advisor-prompt-input',
      'btn-save-advisor',
      'toast-container',
    ];

    ids.forEach((id) => {
      dom[id] = document.getElementById(id);
    });
  }

  /* ==========================================================================
     Работа с localStorage
     ========================================================================== */

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function loadState() {
    const savedSettings = safeJsonParse(localStorage.getItem(STORAGE_KEYS.SETTINGS), null);
    if (savedSettings && typeof savedSettings === 'object') {
      state.settings = {
        apiKey: typeof savedSettings.apiKey === 'string' ? savedSettings.apiKey : '',
        model:
          typeof savedSettings.model === 'string' && savedSettings.model.trim()
            ? normalizeModelId(savedSettings.model)
            : DEFAULT_MODEL,
        fetchedModels: Array.isArray(savedSettings.fetchedModels)
          ? savedSettings.fetchedModels
          : [],
      };
    }

    const savedAdvisors = safeJsonParse(localStorage.getItem(STORAGE_KEYS.ADVISORS), null);
    if (Array.isArray(savedAdvisors) && savedAdvisors.length > 0) {
      state.advisors = savedAdvisors;
    } else {
      state.advisors = DEFAULT_ADVISORS.map((a) => ({ ...a }));
      saveAdvisors();
    }

    const savedSessions = safeJsonParse(localStorage.getItem(STORAGE_KEYS.SESSIONS), null);
    state.sessions = Array.isArray(savedSessions) ? savedSessions : [];

    state.selectedAdvisorIds = state.advisors.map((a) => a.id);
    state.followupAdvisorIds = state.advisors.map((a) => a.id);
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    } catch {
      showToast('Не удалось сохранить настройки в localStorage', 'error');
    }
  }

  function saveAdvisors() {
    try {
      localStorage.setItem(STORAGE_KEYS.ADVISORS, JSON.stringify(state.advisors));
    } catch {
      showToast('Не удалось сохранить состав совета в localStorage', 'error');
    }
  }

  function saveSessions() {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(state.sessions));
    } catch {
      showToast('Память localStorage заполнена — удалите старые заседания', 'error');
    }
  }

  /* ==========================================================================
     Утилиты
     ========================================================================== */

  function normalizeModelId(value) {
    return String(value || '')
      .trim()
      .replace(/^models\//i, '');
  }

  function generateId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${Date.now().toString(36)}_${rand}`;
  }

  function formatDateShort(isoString) {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('ru-RU', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return '';
    }
  }

  function formatDateFull(isoString) {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return '';
    }
  }

  function pluralizeRounds(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} раунд`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} раунда`;
    return `${count} раундов`;
  }

  function buildSessionTitle(dilemma) {
    const clean = String(dilemma || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (clean.length <= 76) return clean;
    return `${clean.slice(0, 73).trimEnd()}…`;
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Безопасный рендер Markdown через marked (с фоллбэком без CDN) и санитизацией HTML.
   */
  function renderMarkdown(markdownText) {
    const source = String(markdownText || '').trim();
    if (!source) return '';

    let rawHtml = '';
    if (window.marked && typeof window.marked.parse === 'function') {
      try {
        rawHtml = window.marked.parse(source, {
          gfm: true,
          breaks: true,
        });
      } catch {
        rawHtml = fallbackMarkdownToHtml(source);
      }
    } else {
      rawHtml = fallbackMarkdownToHtml(source);
    }

    return sanitizeHtml(rawHtml);
  }

  function fallbackMarkdownToHtml(text) {
    const escaped = escapeHtml(text);
    const paragraphs = escaped.split(/\n{2,}/);
    return paragraphs
      .map((para) => {
        const formatted = para
          .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.+?)\*/g, '<em>$1</em>')
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/\n/g, '<br />');
        return `<p>${formatted}</p>`;
      })
      .join('');
  }

  function sanitizeHtml(html) {
    const template = document.createElement('template');
    template.innerHTML = html;

    const forbiddenTags = new Set([
      'SCRIPT',
      'STYLE',
      'IFRAME',
      'OBJECT',
      'EMBED',
      'FORM',
      'INPUT',
      'BUTTON',
      'TEXTAREA',
      'SELECT',
      'META',
      'LINK',
    ]);

    const walk = (node) => {
      const children = Array.from(node.childNodes);
      for (const child of children) {
        if (child.nodeType === Node.ELEMENT_NODE) {
          if (forbiddenTags.has(child.tagName)) {
            child.remove();
            continue;
          }

          for (const attr of Array.from(child.attributes)) {
            const name = attr.name.toLowerCase();
            const val = attr.value.trim().toLowerCase();
            if (name.startsWith('on') || name === 'style') {
              child.removeAttribute(attr.name);
            } else if ((name === 'href' || name === 'src') && val.startsWith('javascript:')) {
              child.removeAttribute(attr.name);
            }
          }

          if (child.tagName === 'A') {
            child.setAttribute('target', '_blank');
            child.setAttribute('rel', 'noopener noreferrer');
          }

          walk(child);
        }
      }
    };

    walk(template.content);
    return template.innerHTML;
  }

  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast ${type !== 'default' ? type : ''}`.trim();
    toast.textContent = message;
    dom['toast-container'].appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  /* ==========================================================================
     Интеграция с Google Gemini API
     ========================================================================== */

  class BoardApiError extends Error {
    constructor(title, message, options = {}) {
      super(message);
      this.name = 'BoardApiError';
      this.title = title;
      this.code = options.code || 'API_ERROR';
      this.openSettings = Boolean(options.openSettings);
    }
  }

  function classifyHttpError(status, payload, modelId) {
    const apiMessage =
      payload?.error?.message ||
      payload?.message ||
      '';
    const apiStatus = payload?.error?.status || '';
    const lower = `${apiMessage} ${apiStatus}`.toLowerCase();

    if (
      status === 401 ||
      status === 403 ||
      (status === 400 && (lower.includes('api key') || lower.includes('api_key')))
    ) {
      return new BoardApiError(
        'Неверный или недействительный API-ключ',
        'Google Gemini API отклонил ключ доступа. Проверьте правильность ключа в настройках и убедитесь, что для него включён Gemini API.',
        { code: 'INVALID_KEY', openSettings: true }
      );
    }

    if (status === 404) {
      return new BoardApiError(
        `Модель «${modelId}» не найдена (404)`,
        'Указанный идентификатор модели недоступен для данного API-ключа или указан с ошибкой. Откройте настройки и нажмите «Обновить список моделей», чтобы выбрать актуальный ID.',
        { code: 'MODEL_NOT_FOUND', openSettings: true }
      );
    }

    if (status === 429) {
      return new BoardApiError(
        'Превышен лимит запросов (429)',
        'Достигнут лимит частоты запросов или квоты Google Gemini API. Подождите немного и повторите попытку или переключитесь на другую доступную модель.',
        { code: 'RATE_LIMIT', openSettings: true }
      );
    }

    if (status >= 500) {
      return new BoardApiError(
        `Сервер Gemini временно недоступен (${status})`,
        'На стороне серверов Google произошёл временный сбой. Попробуйте повторить запрос через несколько секунд.',
        { code: 'SERVER_ERROR' }
      );
    }

    const detail = apiMessage ? `\nДетали API: ${apiMessage}` : '';
    return new BoardApiError(
      `Ошибка Gemini API (HTTP ${status})`,
      `Не удалось выполнить запрос к модели «${modelId}».${detail}`,
      { code: 'HTTP_ERROR', openSettings: status === 400 }
    );
  }

  async function fetchAvailableModels(apiKey) {
    const cleanKey = String(apiKey || '').trim();
    if (!cleanKey) {
      throw new BoardApiError(
        'Не указан API-ключ',
        'Введите Gemini API Key, чтобы загрузить список доступных моделей.',
        { code: 'MISSING_KEY' }
      );
    }

    const allModels = [];
    let pageToken = '';
    let pageCount = 0;

    try {
      do {
        const params = new URLSearchParams({
          key: cleanKey,
          pageSize: '100',
        });
        if (pageToken) params.set('pageToken', pageToken);

        const url = `https://generativelanguage.googleapis.com/v1beta/models?${params.toString()}`;
        const res = await fetch(url, { method: 'GET' });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw classifyHttpError(res.status, data, 'models');
        }

        if (Array.isArray(data.models)) {
          allModels.push(...data.models);
        }

        pageToken = data.nextPageToken || '';
        pageCount += 1;
      } while (pageToken && pageCount < 4);
    } catch (err) {
      if (err instanceof BoardApiError) throw err;
      throw new BoardApiError(
        'Нет связи с Gemini API',
        'Не удалось подключиться к generativelanguage.googleapis.com. Проверьте подключение к интернету, VPN или настройки браузера.',
        { code: 'NETWORK_ERROR' }
      );
    }

    const filtered = allModels
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent') &&
          typeof m.name === 'string'
      )
      .map((m) => {
        const id = normalizeModelId(m.name);
        return {
          id,
          displayName: m.displayName ? `${m.displayName} (${id})` : id,
        };
      });

    // Сортируем так, чтобы Neon и свежие Gemini оказались наверху
    filtered.sort((a, b) => {
      const aNeon = a.id.toLowerCase().includes('neon') ? 1 : 0;
      const bNeon = b.id.toLowerCase().includes('neon') ? 1 : 0;
      if (aNeon !== bNeon) return bNeon - aNeon;

      const aGemini = a.id.toLowerCase().startsWith('gemini') ? 1 : 0;
      const bGemini = b.id.toLowerCase().startsWith('gemini') ? 1 : 0;
      if (aGemini !== bGemini) return bGemini - aGemini;

      return b.id.localeCompare(a.id, 'en');
    });

    return filtered;
  }

  async function testGeminiConnection(apiKey, rawModel) {
    const cleanKey = String(apiKey || '').trim();
    const model = normalizeModelId(rawModel) || DEFAULT_MODEL;

    if (!cleanKey) {
      throw new BoardApiError(
        'Не указан API-ключ',
        'Сначала введите Gemini API Key.',
        { code: 'MISSING_KEY' }
      );
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(cleanKey)}`;

    const startedAt = performance.now();
    let res;
    let data;

    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: 'Ответь одним словом на русском: Подключено.' }],
            },
          ],
          generationConfig: {
            maxOutputTokens: 24,
            temperature: 0,
          },
        }),
      });
      data = await res.json().catch(() => ({}));
    } catch {
      throw new BoardApiError(
        'Нет подключения к сети',
        'Не удалось отправить тестовый запрос к Gemini API. Проверьте доступ в интернет или сетевые ограничения.',
        { code: 'NETWORK_ERROR' }
      );
    }

    if (!res.ok) {
      throw classifyHttpError(res.status, data, model);
    }

    const elapsedMs = Math.round(performance.now() - startedAt);
    const replyText = extractCandidateText(data).trim();

    return {
      model,
      elapsedMs,
      replyText: replyText || 'OK',
    };
  }

  function extractCandidateText(apiResponse) {
    const candidates = apiResponse?.candidates;
    if (!Array.isArray(candidates) || candidates.length === 0) {
      const blockReason = apiResponse?.promptFeedback?.blockReason;
      if (blockReason) {
        throw new BoardApiError(
          'Запрос заблокирован фильтром безопасности',
          `Gemini API отклонил запрос с причиной: ${blockReason}. Попробуйте сформулировать дилемму иначе.`,
          { code: 'SAFETY_BLOCKED' }
        );
      }
      throw new BoardApiError(
        'Пустой ответ от модели',
        'Модель не вернула вариантов ответа. Попробуйте повторить запрос.',
        { code: 'EMPTY_RESPONSE' }
      );
    }

    const first = candidates[0];
    const parts = first?.content?.parts;
    const text = Array.isArray(parts)
      ? parts
          .map((p) => (typeof p?.text === 'string' ? p.text : ''))
          .join('')
          .trim()
      : '';

    if (!text) {
      const finishReason = first?.finishReason || 'UNKNOWN';
      throw new BoardApiError(
        'Модель не вернула текст ответа',
        `Завершение генерации со статусом ${finishReason}. Попробуйте переформулировать запрос или выбрать другую модель.`,
        { code: 'EMPTY_CANDIDATE_TEXT' }
      );
    }

    return text;
  }

  function buildSystemInstruction(participants) {
    const rosterDescription = participants
      .map(
        (adv, index) =>
          `${index + 1}. advisorId: "${adv.id}"\n` +
          `   advisorName: "${adv.name}"\n` +
          `   Роль: ${adv.role}\n` +
          `   Характер и системный промпт: ${adv.systemPrompt}`
      )
      .join('\n\n');

    return [
      'Ты модерируешь закрытое заседание «Личного совета директоров» (Personal Board of Directors), помогая пользователю принимать сложные стратегические и жизненные решения.',
      '',
      'УЧАСТНИКИ ТЕКУЩЕГО РАУНДА:',
      rosterDescription,
      '',
      'ПРАВИЛА ЗАСЕДАНИЯ:',
      '1. Весь ответ должен быть строго на русском языке.',
      '2. Каждый выбранный советник должен высказаться от первого лица, глубоко и узнаваемо воплощая свой характер, стиль речи, ценности и призму анализа. Избегай шаблонных и одинаковых советов.',
      '3. Советники должны вести живую дискуссию: допускаются и приветствуются прямые обращения, ссылки, несогласие и острые споры с другими участниками совета по имени.',
      '4. Поле "stance" для каждого советника должно быть предельно ёмкой позицией из 2–4 слов (например: «Удар без промедления», «Выдержка и расчёт», «Укрепить тыл сначала»).',
      '5. Поле "message" должно содержать развёрнутый, содержательный ответ (обычно 2–4 абзаца; можно использовать аккуратное форматирование Markdown: **выделение**, списки, короткие формулировки).',
      '6. В блоке "synthesis" дай объективный управленческий итог: в "summary" сформулируй общий вывод и чётко назови главную точку напряжения (разлом) между советниками; в "actionSteps" дай ровно 3 конкретных, последовательных и выполнимых шага.',
      '7. В массиве "responses" должен быть ровно один объект на каждого участника текущего раунда, с точным сохранением его "advisorId" и "advisorName".',
      '',
      'СТРОГИЙ ФОРМАТ ОТВЕТА:',
      'Верни ТОЛЬКО валидный JSON-объект без пояснений вокруг и без Markdown-обёртки:',
      '{',
      '  "responses": [',
      '    {',
      '      "advisorId": "id",',
      '      "advisorName": "Имя",',
      '      "stance": "Краткая позиция (2-4 слова)",',
      '      "message": "Развернутый ответ в характере персонажа, допускаются ссылки и споры с другими участниками совета"',
      '    }',
      '  ],',
      '  "synthesis": {',
      '    "summary": "Общий вывод и главная точка напряжения между советниками",',
      '    "actionSteps": ["Шаг 1", "Шаг 2", "Шаг 3"]',
      '  }',
      '}',
    ].join('\n');
  }

  function buildConversationContents(session, participants, followupQuestion) {
    const contents = [];

    const initialParts = [
      `ДИЛЕММА / ВОПРОС НА ПОВЕСТКЕ:\n${session.dilemma}`,
    ];
    if (session.context && session.context.trim()) {
      initialParts.push(`КОНТЕКСТ И ОГРАНИЧЕНИЯ:\n${session.context.trim()}`);
    }

    if (session.rounds.length === 0) {
      const names = participants.map((a) => `${a.name} (id: ${a.id})`).join(', ');
      initialParts.push(`Проведи первый раунд заседания с участием: ${names}. Верни ответ строго в заданном JSON-формате.`);
      contents.push({
        role: 'user',
        parts: [{ text: initialParts.join('\n\n') }],
      });
      return contents;
    }

    // Восстанавливаем историю прошлых раундов для многораундового контекста
    session.rounds.forEach((round, index) => {
      if (index === 0) {
        contents.push({
          role: 'user',
          parts: [{ text: initialParts.join('\n\n') }],
        });
      } else {
        contents.push({
          role: 'user',
          parts: [{ text: `УТОЧНЯЮЩИЙ ВОПРОС (Раунд ${index + 1}):\n${round.question}` }],
        });
      }

      const serializedRound = JSON.stringify({
        responses: round.responses,
        synthesis: round.synthesis,
      });

      contents.push({
        role: 'model',
        parts: [{ text: serializedRound }],
      });
    });

    const names = participants.map((a) => `${a.name} (id: ${a.id})`).join(', ');
    contents.push({
      role: 'user',
      parts: [
        {
          text:
            `УТОЧНЯЮЩИЙ ВОПРОС (Раунд ${session.rounds.length + 1}):\n${followupQuestion}\n\n` +
            `Участники этого раунда: ${names}. Учти все аргументы и споры предыдущих раундов, развей дискуссию и обнови итоговый синтез с 3 шагами. Верни ответ строго в заданном JSON-формате.`,
        },
      ],
    });

    return contents;
  }

  /**
   * Надёжный парсинг JSON с несколькими уровнями фоллбэка.
   */
  function parseBoardJson(rawText, participants) {
    const attempts = [];
    const trimmed = String(rawText || '').trim();
    attempts.push(trimmed);

    // 1. Снятие обёртки ```json ... ```
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch && fenceMatch[1]) {
      attempts.push(fenceMatch[1].trim());
    }

    // 2. Извлечение внешнего JSON-объекта { ... }
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      attempts.push(trimmed.slice(firstBrace, lastBrace + 1));
    }

    let parsed = null;
    for (const candidate of attempts) {
      if (!candidate) continue;
      try {
        parsed = JSON.parse(candidate);
        if (parsed && typeof parsed === 'object') break;
      } catch {
        // Пробуем убрать висячие запятые перед } или ]
        try {
          const cleaned = candidate.replace(/,\s*([}\]])/g, '$1');
          parsed = JSON.parse(cleaned);
          if (parsed && typeof parsed === 'object') break;
        } catch {
          // переходим к следующему кандидату
        }
      }
    }

    if (!parsed || typeof parsed !== 'object') {
      const preview = trimmed.slice(0, 220).replace(/\s+/g, ' ');
      throw new BoardApiError(
        'Сбой парсинга JSON-ответа модели',
        `Модель вернула ответ не в ожидаемом JSON-формате. Попробуйте повторить запрос или выбрать другую модель.\nФрагмент ответа: «${preview}${trimmed.length > 220 ? '…' : ''}»`,
        { code: 'JSON_PARSE_ERROR' }
      );
    }

    return normalizeBoardPayload(parsed, participants);
  }

  function normalizeBoardPayload(parsed, participants) {
    const rawResponses = Array.isArray(parsed.responses)
      ? parsed.responses
      : Array.isArray(parsed.advisors)
        ? parsed.advisors
        : [];

    if (rawResponses.length === 0) {
      throw new BoardApiError(
        'Неполная структура JSON-ответа',
        'В ответе модели отсутствует массив выступлений советников ("responses"). Попробуйте повторить запрос.',
        { code: 'JSON_PARSE_ERROR' }
      );
    }

    const responses = rawResponses.map((item, idx) => {
      const rawId = String(item?.advisorId || item?.id || '').trim();
      const rawName = String(item?.advisorName || item?.name || '').trim();

      const matched =
        participants.find((p) => p.id === rawId) ||
        participants.find((p) => p.name.toLowerCase() === rawName.toLowerCase()) ||
        participants[idx] ||
        null;

      return {
        advisorId: matched ? matched.id : rawId || `advisor_${idx + 1}`,
        advisorName: rawName || (matched ? matched.name : `Советник ${idx + 1}`),
        stance: String(item?.stance || 'Позиция советника').trim(),
        message: String(item?.message || item?.response || item?.text || '').trim() || 'Советник воздержался от подробного комментария.',
      };
    });

    const rawSynthesis = parsed.synthesis && typeof parsed.synthesis === 'object' ? parsed.synthesis : {};
    const summary = String(rawSynthesis.summary || parsed.summary || '').trim() ||
      'Советники представили разные стратегические ракурсы. Сопоставьте их аргументы с вашими приоритетами и ресурсами.';

    let actionSteps = Array.isArray(rawSynthesis.actionSteps)
      ? rawSynthesis.actionSteps
      : Array.isArray(rawSynthesis.steps)
        ? rawSynthesis.steps
        : [];

    actionSteps = actionSteps
      .map((s) => String(s || '').trim())
      .filter(Boolean);

    if (actionSteps.length === 0) {
      actionSteps = [
        'Зафиксируйте главный критерий успеха и неприемлемый риск по этой дилемме.',
        'Определите минимальный обратимый шаг, который можно выполнить в ближайшие 72 часа.',
        'Назначьте контрольную дату для пересмотра решения по фактическим результатам.',
      ];
    }

    return {
      responses,
      synthesis: {
        summary,
        actionSteps,
      },
    };
  }

  async function requestBoardRound(session, participants, followupQuestion = null) {
    const apiKey = state.settings.apiKey.trim();
    const model = normalizeModelId(state.settings.model) || DEFAULT_MODEL;

    if (!apiKey) {
      throw new BoardApiError(
        'API-ключ не указан',
        'Для проведения заседания укажите ваш Google Gemini API Key в настройках.',
        { code: 'MISSING_KEY', openSettings: true }
      );
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body = {
      systemInstruction: {
        parts: [{ text: buildSystemInstruction(participants) }],
      },
      contents: buildConversationContents(session, participants, followupQuestion),
      generationConfig: {
        temperature: 0.85,
        responseMimeType: 'application/json',
      },
    };

    let res;
    let data;

    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      data = await res.json().catch(() => ({}));
    } catch {
      throw new BoardApiError(
        'Нет подключения к сети',
        'Не удалось связаться с Google Gemini API. Проверьте подключение к интернету, настройки прокси/VPN или повторите попытку позже.',
        { code: 'NETWORK_ERROR' }
      );
    }

    if (!res.ok) {
      throw classifyHttpError(res.status, data, model);
    }

    const rawText = extractCandidateText(data);
    const parsed = parseBoardJson(rawText, participants);

    return {
      id: generateId('round'),
      createdAt: new Date().toISOString(),
      question: followupQuestion,
      model,
      participantSnapshots: participants.map((a) => ({
        id: a.id,
        name: a.name,
        avatar: a.avatar,
        accent: a.accent,
        role: a.role,
      })),
      responses: parsed.responses,
      synthesis: parsed.synthesis,
    };
  }

  /* ==========================================================================
     Рендеринг интерфейса
     ========================================================================== */

  function renderAll() {
    renderApiStatus();
    renderHistory();
    renderParticipantsSelector();
    renderMainView();
  }

  function renderApiStatus() {
    const hasKey = Boolean(state.settings.apiKey.trim());
    const model = normalizeModelId(state.settings.model) || DEFAULT_MODEL;

    dom['sidebar-api-dot'].classList.toggle('ready', hasKey);
    dom['sidebar-api-label'].textContent = hasKey ? 'Gemini API подключён' : 'API-ключ не задан';
    dom['sidebar-model-label'].textContent = model;
    dom['composer-model-name'].textContent = model;
    dom['api-key-banner'].hidden = hasKey;
  }

  function renderHistory() {
    const list = dom['history-list'];
    dom['history-count'].textContent = String(state.sessions.length);

    if (state.sessions.length === 0) {
      list.innerHTML =
        '<div class="history-empty">Заседаний пока нет.<br />Сформулируйте первую дилемму в зале заседаний.</div>';
      return;
    }

    list.innerHTML = '';

    state.sessions.forEach((session) => {
      const isActive = session.id === state.activeSessionId;
      const item = document.createElement('div');
      item.className = `history-item${isActive ? ' active' : ''}`;
      item.setAttribute('role', 'button');
      item.setAttribute('tabindex', '0');

      const firstRound = session.rounds?.[0];
      const avatars = firstRound?.participantSnapshots
        ? firstRound.participantSnapshots.map((a) => a.avatar).join('')
        : '';

      const main = document.createElement('div');
      main.className = 'history-item-main';

      const title = document.createElement('span');
      title.className = 'history-item-title';
      title.textContent = session.title || buildSessionTitle(session.dilemma);

      const meta = document.createElement('span');
      meta.className = 'history-item-meta';
      const roundsCount = session.rounds?.length || 0;
      meta.innerHTML = `<span>${escapeHtml(formatDateShort(session.createdAt))}</span>` +
        (roundsCount > 1 ? `<span>· ${escapeHtml(pluralizeRounds(roundsCount))}</span>` : '') +
        (avatars ? `<span class="history-item-avatars" aria-hidden="true">${escapeHtml(avatars)}</span>` : '');

      main.appendChild(title);
      main.appendChild(meta);

      const delBtn = document.createElement('button');
      delBtn.className = 'history-delete-btn';
      delBtn.type = 'button';
      delBtn.title = 'Удалить заседание из истории';
      delBtn.setAttribute('aria-label', `Удалить заседание «${session.title}»`);
      delBtn.innerHTML =
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';

      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteSession(session.id);
      });

      item.addEventListener('click', () => {
        openSession(session.id);
        closeMobileSidebar();
      });

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openSession(session.id);
          closeMobileSidebar();
        }
      });

      item.appendChild(main);
      item.appendChild(delBtn);
      list.appendChild(item);
    });
  }

  function renderParticipantsSelector() {
    const validIds = new Set(state.advisors.map((a) => a.id));
    state.selectedAdvisorIds = state.selectedAdvisorIds.filter((id) => validIds.has(id));
    if (state.selectedAdvisorIds.length === 0 && state.advisors.length > 0) {
      state.selectedAdvisorIds = state.advisors.map((a) => a.id);
    }

    const container = dom['participants-selector'];
    container.innerHTML = '';

    dom['participants-counter'].textContent =
      `${state.selectedAdvisorIds.length} из ${state.advisors.length} выбрано`;

    state.advisors.forEach((advisor) => {
      const selected = state.selectedAdvisorIds.includes(advisor.id);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `participant-chip${selected ? ' selected' : ''}`;
      chip.style.setProperty('--advisor-accent', advisor.accent);
      chip.setAttribute('aria-pressed', String(selected));

      chip.innerHTML = `
        <span class="participant-avatar" aria-hidden="true">${escapeHtml(advisor.avatar)}</span>
        <span class="participant-info">
          <span class="participant-name-row">
            <span class="advisor-dot" aria-hidden="true"></span>
            <span class="participant-name">${escapeHtml(advisor.name)}</span>
          </span>
          <span class="participant-role">${escapeHtml(advisor.role)}</span>
        </span>
        <span class="participant-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      `;

      chip.addEventListener('click', () => {
        toggleParticipant(advisor.id, 'selectedAdvisorIds');
        renderParticipantsSelector();
      });

      container.appendChild(chip);
    });
  }

  function renderFollowupParticipants() {
    const validIds = new Set(state.advisors.map((a) => a.id));
    state.followupAdvisorIds = state.followupAdvisorIds.filter((id) => validIds.has(id));
    if (state.followupAdvisorIds.length === 0 && state.advisors.length > 0) {
      state.followupAdvisorIds = state.advisors.map((a) => a.id);
    }

    const container = dom['followup-participants-selector'];
    container.innerHTML = '';

    state.advisors.forEach((advisor) => {
      const selected = state.followupAdvisorIds.includes(advisor.id);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `followup-chip${selected ? ' selected' : ''}`;
      chip.style.setProperty('--advisor-accent', advisor.accent);
      chip.setAttribute('aria-pressed', String(selected));
      chip.innerHTML = `
        <span aria-hidden="true">${escapeHtml(advisor.avatar)}</span>
        <span class="advisor-dot" aria-hidden="true"></span>
        <span>${escapeHtml(advisor.name)}</span>
      `;

      chip.addEventListener('click', () => {
        toggleParticipant(advisor.id, 'followupAdvisorIds');
        renderFollowupParticipants();
      });

      container.appendChild(chip);
    });
  }

  function toggleParticipant(advisorId, targetKey) {
    const list = state[targetKey];
    const exists = list.includes(advisorId);
    if (exists) {
      if (list.length <= 1) {
        showToast('В заседании должен участвовать хотя бы один советник');
        return;
      }
      state[targetKey] = list.filter((id) => id !== advisorId);
    } else {
      state[targetKey] = [...list, advisorId];
    }
  }

  function getActiveSession() {
    return state.sessions.find((s) => s.id === state.activeSessionId) || null;
  }

  function renderMainView() {
    const session = getActiveSession();

    if (!session) {
      dom['composer-view'].hidden = false;
      dom['session-view'].hidden = true;
      dom['topbar-mode-label'].textContent = 'Зал заседаний';
      dom['topbar-session-title'].textContent = 'Новое обсуждение';
      dom['topbar-export-group'].hidden = true;
      return;
    }

    dom['composer-view'].hidden = true;
    dom['session-view'].hidden = false;
    dom['topbar-mode-label'].textContent = 'Протокол заседания';
    dom['topbar-session-title'].textContent = session.title;
    dom['topbar-export-group'].hidden = session.rounds.length === 0;

    dom['session-date-label'].textContent = formatDateFull(session.createdAt);
    dom['session-model-label'].textContent = session.model || state.settings.model;
    dom['session-rounds-label'].textContent = pluralizeRounds(session.rounds.length);
    dom['session-dilemma-heading'].textContent = session.dilemma;

    if (session.context && session.context.trim()) {
      dom['session-context-block'].hidden = false;
      dom['session-context-text'].textContent = session.context.trim();
    } else {
      dom['session-context-block'].hidden = true;
      dom['session-context-text'].textContent = '';
    }

    renderRounds(session);

    dom['followup-section'].hidden = session.rounds.length === 0 || state.isLoading;
    if (!dom['followup-section'].hidden) {
      renderFollowupParticipants();
    }
  }

  function resolveAdvisorMeta(advisorId, advisorName, roundSnapshots) {
    const fromSnapshot = Array.isArray(roundSnapshots)
      ? roundSnapshots.find(
          (a) => a.id === advisorId || a.name.toLowerCase() === String(advisorName || '').toLowerCase()
        )
      : null;
    if (fromSnapshot) return fromSnapshot;

    const fromCurrent = state.advisors.find(
      (a) => a.id === advisorId || a.name.toLowerCase() === String(advisorName || '').toLowerCase()
    );
    if (fromCurrent) return fromCurrent;

    return {
      id: advisorId,
      name: advisorName || 'Советник',
      avatar: '🧭',
      accent: '#c8a24e',
      role: 'Член совета директоров',
    };
  }

  function renderRounds(session) {
    const container = dom['rounds-container'];
    container.innerHTML = '';

    session.rounds.forEach((round, index) => {
      const roundEl = document.createElement('section');
      roundEl.className = 'round-block';
      roundEl.setAttribute('aria-label', `Раунд ${index + 1}`);

      if (index > 0) {
        const divider = document.createElement('div');
        divider.className = 'round-divider';
        divider.textContent = `Раунд ${index + 1} · ${formatDateShort(round.createdAt)}`;
        roundEl.appendChild(divider);

        if (round.question) {
          const qBox = document.createElement('div');
          qBox.className = 'round-followup-question';
          qBox.innerHTML = `
            <div class="round-followup-label">Уточняющий вопрос</div>
            <p class="round-followup-text">${escapeHtml(round.question)}</p>
          `;
          roundEl.appendChild(qBox);
        }
      }

      // Карточки советников
      const grid = document.createElement('div');
      grid.className = 'advisors-responses-grid';

      round.responses.forEach((resp) => {
        const meta = resolveAdvisorMeta(resp.advisorId, resp.advisorName, round.participantSnapshots);
        const card = document.createElement('article');
        card.className = 'advisor-response-card';
        card.style.setProperty('--advisor-accent', meta.accent || '#c8a24e');

        card.innerHTML = `
          <div class="advisor-card-header">
            <div class="advisor-identity">
              <div class="advisor-avatar-badge" aria-hidden="true">${escapeHtml(meta.avatar)}</div>
              <div class="advisor-name-group">
                <div class="advisor-name-line">
                  <span class="advisor-dot" aria-hidden="true"></span>
                  <h3 class="advisor-card-name">${escapeHtml(resp.advisorName || meta.name)}</h3>
                </div>
                <span class="advisor-card-role">${escapeHtml(meta.role)}</span>
              </div>
            </div>
            <span class="stance-pill">${escapeHtml(resp.stance)}</span>
          </div>
          <div class="markdown-body">${renderMarkdown(resp.message)}</div>
        `;

        grid.appendChild(card);
      });

      roundEl.appendChild(grid);

      // Блок итогового синтеза и 3 шагов
      if (round.synthesis) {
        const synth = document.createElement('article');
        synth.className = 'synthesis-card';

        const stepsHtml = (round.synthesis.actionSteps || [])
          .map((step, i) => {
            const num = String(i + 1).padStart(2, '0');
            return `
              <li class="synthesis-step-item">
                <span class="synthesis-step-num">${num}</span>
                <div class="synthesis-step-text markdown-body">${renderMarkdown(step)}</div>
              </li>
            `;
          })
          .join('');

        synth.innerHTML = `
          <div class="synthesis-header">
            <div class="synthesis-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <h3 class="synthesis-title">Итоговый синтез и 3 шага</h3>
          </div>
          <div class="synthesis-summary markdown-body">${renderMarkdown(round.synthesis.summary)}</div>
          <div class="synthesis-steps-heading">План действий</div>
          <ol class="synthesis-steps-list">${stepsHtml}</ol>
        `;

        roundEl.appendChild(synth);
      }

      container.appendChild(roundEl);
    });
  }

  function showLoadingSkeleton(count, statusText) {
    dom['loading-status-text'].textContent = statusText;
    const cardsContainer = dom['skeleton-cards'];
    cardsContainer.innerHTML = '';

    for (let i = 0; i < Math.max(1, count); i += 1) {
      const skel = document.createElement('div');
      skel.className = 'skeleton-card';
      skel.innerHTML = `
        <div class="skeleton-header">
          <div class="skeleton-avatar"></div>
          <div style="flex:1; display:flex; flex-direction:column; gap:7px;">
            <div class="skeleton-line w-35"></div>
            <div class="skeleton-line w-25"></div>
          </div>
        </div>
        <div class="skeleton-line w-100"></div>
        <div class="skeleton-line w-90"></div>
        <div class="skeleton-line w-80"></div>
      `;
      cardsContainer.appendChild(skel);
    }

    dom['loading-skeleton'].hidden = false;
    dom['followup-section'].hidden = true;
  }

  function hideLoadingSkeleton() {
    dom['loading-skeleton'].hidden = true;
  }

  function showErrorBanner(err) {
    const title = err instanceof BoardApiError ? err.title : 'Непредвиденная ошибка';
    const message = err?.message || 'Произошла ошибка при обращении к Gemini API.';

    dom['error-banner-title'].textContent = title;
    dom['error-banner-message'].textContent = message;
    dom['error-banner-actions'].innerHTML = '';

    if (err instanceof BoardApiError && err.openSettings) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary btn-xs';
      btn.textContent = 'Открыть настройки';
      btn.addEventListener('click', () => {
        hideErrorBanner();
        openSettingsModal({ focusKey: err.code === 'MISSING_KEY' || err.code === 'INVALID_KEY' });
      });
      dom['error-banner-actions'].appendChild(btn);
    }

    dom['error-banner'].hidden = false;
    dom['error-banner'].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideErrorBanner() {
    dom['error-banner'].hidden = true;
  }

  /* ==========================================================================
     Сценарии заседания (Созыв совета и Follow-up)
     ========================================================================== */

  async function handleConveneBoard(e) {
    e.preventDefault();
    if (state.isLoading) return;

    hideErrorBanner();

    const dilemma = dom['dilemma-input'].value.trim();
    const context = dom['context-input'].value.trim();

    if (!dilemma) {
      showToast('Опишите дилемму или вопрос для совета', 'error');
      dom['dilemma-input'].focus();
      return;
    }

    const participants = state.advisors.filter((a) => state.selectedAdvisorIds.includes(a.id));
    if (participants.length === 0) {
      showToast('Выберите хотя бы одного участника совета', 'error');
      return;
    }

    if (!state.settings.apiKey.trim()) {
      showErrorBanner(
        new BoardApiError(
          'API-ключ не задан',
          'Перед первым заседанием укажите Google Gemini API Key в настройках.',
          { code: 'MISSING_KEY', openSettings: true }
        )
      );
      return;
    }

    const now = new Date().toISOString();
    const draftSession = {
      id: generateId('sess'),
      createdAt: now,
      updatedAt: now,
      title: buildSessionTitle(dilemma),
      dilemma,
      context,
      model: normalizeModelId(state.settings.model) || DEFAULT_MODEL,
      rounds: [],
    };

    // Показываем экран заседания со скелетоном
    state.isLoading = true;
    state.sessions.unshift(draftSession);
    state.activeSessionId = draftSession.id;
    state.followupAdvisorIds = participants.map((p) => p.id);

    setButtonLoading(dom['btn-convene'], true);
    renderMainView();
    renderHistory();
    showLoadingSkeleton(
      participants.length,
      `Советники (${participants.map((p) => p.name).join(', ')}) изучают дилемму и формулируют позиции…`
    );

    try {
      const round = await requestBoardRound(draftSession, participants, null);
      draftSession.rounds.push(round);
      draftSession.updatedAt = new Date().toISOString();
      saveSessions();

      // Очищаем форму для будущего нового заседания
      dom['dilemma-input'].value = '';
      dom['context-input'].value = '';
    } catch (err) {
      // Убираем пустую черновую сессию и возвращаем пользователя к заполненной форме
      state.sessions = state.sessions.filter((s) => s.id !== draftSession.id);
      state.activeSessionId = null;
      showErrorBanner(err);
    } finally {
      state.isLoading = false;
      setButtonLoading(dom['btn-convene'], false);
      hideLoadingSkeleton();
      renderMainView();
      renderHistory();
    }
  }

  async function handleFollowupSubmit(e) {
    e.preventDefault();
    if (state.isLoading) return;

    const session = getActiveSession();
    if (!session) return;

    hideErrorBanner();

    const question = dom['followup-input'].value.trim();
    if (!question) {
      showToast('Введите уточняющий вопрос для совета', 'error');
      dom['followup-input'].focus();
      return;
    }

    const participants = state.advisors.filter((a) => state.followupAdvisorIds.includes(a.id));
    if (participants.length === 0) {
      showToast('Выберите хотя бы одного советника для нового раунда', 'error');
      return;
    }

    state.isLoading = true;
    setButtonLoading(dom['btn-send-followup'], true);
    showLoadingSkeleton(
      participants.length,
      `Раунд ${session.rounds.length + 1}: советники обсуждают ваше уточнение…`
    );
    dom['loading-skeleton'].scrollIntoView({ behavior: 'smooth', block: 'center' });

    try {
      const round = await requestBoardRound(session, participants, question);
      session.rounds.push(round);
      session.updatedAt = new Date().toISOString();
      session.model = normalizeModelId(state.settings.model) || session.model;
      saveSessions();

      dom['followup-input'].value = '';
    } catch (err) {
      showErrorBanner(err);
    } finally {
      state.isLoading = false;
      setButtonLoading(dom['btn-send-followup'], false);
      hideLoadingSkeleton();
      renderMainView();
      renderHistory();

      // Плавно прокручиваем к новому раунду
      const lastRound = dom['rounds-container'].lastElementChild;
      if (lastRound) {
        lastRound.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function startNewSession() {
    if (state.isLoading) return;
    hideErrorBanner();
    state.activeSessionId = null;
    renderAll();
    closeMobileSidebar();
    dom['main-content'].scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => dom['dilemma-input'].focus(), 60);
  }

  function openSession(sessionId) {
    if (state.isLoading) return;
    hideErrorBanner();
    state.activeSessionId = sessionId;
    const session = getActiveSession();
    if (session && session.rounds.length > 0) {
      const lastRound = session.rounds[session.rounds.length - 1];
      const existingIds = new Set(state.advisors.map((a) => a.id));
      const matched = (lastRound.participantSnapshots || [])
        .map((s) => s.id)
        .filter((id) => existingIds.has(id));
      state.followupAdvisorIds = matched.length > 0 ? matched : state.advisors.map((a) => a.id);
    }
    renderAll();
    dom['main-content'].scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteSession(sessionId) {
    const target = state.sessions.find((s) => s.id === sessionId);
    if (!target) return;

    const confirmed = window.confirm(`Удалить заседание «${target.title}» из истории?`);
    if (!confirmed) return;

    state.sessions = state.sessions.filter((s) => s.id !== sessionId);
    if (state.activeSessionId === sessionId) {
      state.activeSessionId = null;
    }
    saveSessions();
    renderAll();
    showToast('Заседание удалено из истории');
  }

  /* ==========================================================================
     Экспорт в Markdown и копирование итогов
     ========================================================================== */

  function buildSessionMarkdown(session) {
    const lines = [
      `# Совет директоров: ${session.title}`,
      '',
      `- **Дата:** ${formatDateFull(session.createdAt)}`,
      `- **Модель:** \`${session.model || state.settings.model}\``,
      `- **Раундов:** ${session.rounds.length}`,
      '',
      '## Дилемма',
      '',
      session.dilemma,
      '',
    ];

    if (session.context && session.context.trim()) {
      lines.push('## Контекст и ограничения', '', session.context.trim(), '');
    }

    session.rounds.forEach((round, idx) => {
      lines.push('---', '');
      if (idx === 0) {
        lines.push('## Раунд 1 — Первичное обсуждение', '');
      } else {
        lines.push(`## Раунд ${idx + 1} — Уточняющий вопрос`, '');
        if (round.question) {
          lines.push(`> ${round.question.replace(/\n/g, '\n> ')}`, '');
        }
      }

      round.responses.forEach((resp) => {
        const meta = resolveAdvisorMeta(resp.advisorId, resp.advisorName, round.participantSnapshots);
        lines.push(`### ${meta.avatar} ${resp.advisorName} — *${resp.stance}*`, '', resp.message, '');
      });

      if (round.synthesis) {
        lines.push('### Итоговый синтез и 3 шага', '', round.synthesis.summary, '');
        (round.synthesis.actionSteps || []).forEach((step, stepIdx) => {
          lines.push(`${stepIdx + 1}. ${step}`);
        });
        lines.push('');
      }
    });

    return lines.join('\n').trim() + '\n';
  }

  function buildSummaryDigest(session) {
    const latestRound = session.rounds[session.rounds.length - 1];
    if (!latestRound) return '';

    const lines = [
      `Совет директоров · ${formatDateShort(session.createdAt)}`,
      `Дилемма: ${session.dilemma}`,
      '',
      'Позиции советников:',
    ];

    latestRound.responses.forEach((resp) => {
      const meta = resolveAdvisorMeta(resp.advisorId, resp.advisorName, latestRound.participantSnapshots);
      lines.push(`• ${meta.avatar} ${resp.advisorName}: ${resp.stance}`);
    });

    if (latestRound.synthesis) {
      lines.push('', 'Итоговый синтез:', latestRound.synthesis.summary, '', '3 шага:');
      (latestRound.synthesis.actionSteps || []).forEach((step, idx) => {
        lines.push(`${idx + 1}. ${step}`);
      });
    }

    return lines.join('\n');
  }

  function exportActiveSessionMarkdown() {
    const session = getActiveSession();
    if (!session || session.rounds.length === 0) return;

    const md = buildSessionMarkdown(session);
    const dateStamp = new Date(session.createdAt).toISOString().slice(0, 10);
    const slug = session.title
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'zasedanie';

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sovet-direktorov-${dateStamp}-${slug}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast('Файл Markdown (.md) сохранён', 'success');
  }

  async function copyActiveSessionSummary() {
    const session = getActiveSession();
    if (!session || session.rounds.length === 0) return;

    const text = buildSummaryDigest(session);

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('Итоги заседания скопированы в буфер обмена', 'success');
    } catch {
      showToast('Не удалось скопировать текст — попробуйте экспорт в .md', 'error');
    }
  }

  /* ==========================================================================
     Модальное окно: Настройки Gemini API
     ========================================================================== */

  function populateModelSelect(selectedModelId) {
    const select = dom['select-model'];
    const targetId = normalizeModelId(selectedModelId) || DEFAULT_MODEL;
    select.innerHTML = '';

    const fetched = Array.isArray(state.settings.fetchedModels)
      ? state.settings.fetchedModels
      : [];

    const seen = new Set();

    const addOption = (parent, id, label) => {
      if (seen.has(id)) return;
      seen.add(id);
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = label;
      parent.appendChild(opt);
    };

    if (fetched.length > 0) {
      const apiGroup = document.createElement('optgroup');
      apiGroup.label = `Доступные модели из Gemini API (${fetched.length})`;
      fetched.forEach((m) => addOption(apiGroup, m.id, m.displayName || m.id));
      select.appendChild(apiGroup);
    }

    const presetGroup = document.createElement('optgroup');
    presetGroup.label = 'Рекомендуемые и базовые модели';
    PRESET_MODELS.forEach((m) => addOption(presetGroup, m.id, m.displayName));
    if (presetGroup.children.length > 0) {
      select.appendChild(presetGroup);
    }

    if (!seen.has(targetId)) {
      const customGroup = document.createElement('optgroup');
      customGroup.label = 'Пользовательский ID';
      addOption(customGroup, targetId, `${targetId} (введён вручную)`);
      select.appendChild(customGroup);
    }

    select.value = targetId;
  }

  function openSettingsModal(options = {}) {
    dom['input-api-key'].value = state.settings.apiKey;
    dom['input-api-key'].type = 'password';
    dom['btn-toggle-key'].textContent = 'Показать';

    const currentModel = normalizeModelId(state.settings.model) || DEFAULT_MODEL;
    populateModelSelect(currentModel);
    dom['input-model-manual'].value = currentModel;

    dom['models-status'].textContent =
      state.settings.fetchedModels.length > 0
        ? `Загружено моделей из API: ${state.settings.fetchedModels.length}`
        : 'Нажмите «Обновить список моделей», чтобы получить актуальные ID напрямую из API.';

    dom['connection-status'].hidden = true;
    dom['connection-status'].textContent = '';

    openModal('settings-modal');

    if (options.focusKey) {
      setTimeout(() => dom['input-api-key'].focus(), 60);
    }
  }

  async function handleRefreshModels() {
    const apiKey = dom['input-api-key'].value.trim();
    const btn = dom['btn-refresh-models'];

    setButtonLoading(btn, true);
    dom['models-status'].textContent = 'Загрузка списка моделей из Gemini API…';

    try {
      const models = await fetchAvailableModels(apiKey);
      state.settings.fetchedModels = models;
      saveSettings();

      const currentManual = normalizeModelId(dom['input-model-manual'].value) || DEFAULT_MODEL;
      populateModelSelect(currentManual);

      // Если среди загруженных есть модель с neon, подсветим это пользователю
      const neonModel = models.find((m) => m.id.toLowerCase().includes('neon'));
      dom['models-status'].textContent = neonModel
        ? `Загружено моделей: ${models.length}. Обнаружена модель Neon: ${neonModel.id}`
        : `Загружено моделей с поддержкой generateContent: ${models.length}.`;

      showToast(`Список моделей обновлён (${models.length})`, 'success');
    } catch (err) {
      dom['models-status'].textContent = err.message;
      showToast(err.title || 'Не удалось загрузить модели', 'error');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  async function handleTestConnection() {
    const apiKey = dom['input-api-key'].value.trim();
    const model =
      normalizeModelId(dom['input-model-manual'].value) ||
      normalizeModelId(dom['select-model'].value) ||
      DEFAULT_MODEL;

    const btn = dom['btn-test-connection'];
    const statusBox = dom['connection-status'];

    setButtonLoading(btn, true);
    statusBox.hidden = false;
    statusBox.className = 'connection-status info';
    statusBox.textContent = `Проверяем подключение к модели ${model}…`;

    try {
      const result = await testGeminiConnection(apiKey, model);
      statusBox.className = 'connection-status success';
      statusBox.textContent = `Подключение успешно (${result.elapsedMs} мс) · модель ${result.model} ответила: «${result.replyText}»`;
    } catch (err) {
      statusBox.className = 'connection-status error';
      statusBox.textContent = `${err.title || 'Ошибка подключения'}: ${err.message}`;
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function handleSaveSettings() {
    const apiKey = dom['input-api-key'].value.trim();
    const manualModel = normalizeModelId(dom['input-model-manual'].value);
    const selectModel = normalizeModelId(dom['select-model'].value);
    const finalModel = manualModel || selectModel || DEFAULT_MODEL;

    state.settings.apiKey = apiKey;
    state.settings.model = finalModel;
    saveSettings();

    renderApiStatus();
    closeModal('settings-modal');
    showToast(`Настройки сохранены · модель ${finalModel}`, 'success');
  }

  /* ==========================================================================
     Модальное окно: Управление составом совета
     ========================================================================== */

  function openAdvisorsModal() {
    showAdvisorsListView();
    renderAdvisorsManageList();
    openModal('advisors-modal');
  }

  function showAdvisorsListView() {
    state.editingAdvisorId = null;
    dom['advisors-list-view'].hidden = false;
    dom['advisor-editor-form'].hidden = true;
  }

  function renderAdvisorsManageList() {
    const list = dom['advisors-manage-list'];
    list.innerHTML = '';

    if (state.advisors.length === 0) {
      list.innerHTML =
        '<div class="history-empty">Список советников пуст. Добавьте нового советника или восстановите стандартный состав.</div>';
      return;
    }

    state.advisors.forEach((advisor) => {
      const item = document.createElement('div');
      item.className = 'advisor-manage-item';
      item.style.setProperty('--advisor-accent', advisor.accent);

      item.innerHTML = `
        <div class="advisor-manage-left">
          <div class="participant-avatar" aria-hidden="true">${escapeHtml(advisor.avatar)}</div>
          <div class="advisor-manage-meta">
            <div class="advisor-manage-name">
              <span class="advisor-dot" aria-hidden="true"></span>
              <span>${escapeHtml(advisor.name)}</span>
            </div>
            <div class="advisor-manage-role">${escapeHtml(advisor.role)}</div>
            <p class="advisor-manage-prompt">${escapeHtml(advisor.systemPrompt)}</p>
          </div>
        </div>
        <div class="advisor-manage-actions">
          <button type="button" class="btn btn-secondary btn-xs btn-edit-advisor">Изменить</button>
          <button type="button" class="btn btn-danger-ghost btn-xs btn-delete-advisor">Удалить</button>
        </div>
      `;

      item.querySelector('.btn-edit-advisor').addEventListener('click', () => {
        openAdvisorEditor(advisor);
      });

      item.querySelector('.btn-delete-advisor').addEventListener('click', () => {
        deleteAdvisor(advisor.id);
      });

      list.appendChild(item);
    });
  }

  function renderAdvisorEditorPresets(activeColor) {
    const emojiWrap = dom['emoji-presets'];
    emojiWrap.innerHTML = '';
    EMOJI_PRESETS.forEach((emoji) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-btn';
      btn.textContent = emoji;
      btn.addEventListener('click', () => {
        dom['advisor-avatar-input'].value = emoji;
      });
      emojiWrap.appendChild(btn);
    });

    const colorWrap = dom['color-swatches'];
    colorWrap.innerHTML = '';
    COLOR_SWATCHES.forEach((hex) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch${hex.toLowerCase() === activeColor.toLowerCase() ? ' active' : ''}`;
      btn.style.backgroundColor = hex;
      btn.title = hex;
      btn.setAttribute('aria-label', `Выбрать цвет ${hex}`);
      btn.addEventListener('click', () => {
        dom['advisor-accent-input'].value = hex;
        colorWrap.querySelectorAll('.color-swatch').forEach((el) => el.classList.remove('active'));
        btn.classList.add('active');
      });
      colorWrap.appendChild(btn);
    });
  }

  function openAdvisorEditor(advisor = null) {
    state.editingAdvisorId = advisor ? advisor.id : null;
    dom['advisors-list-view'].hidden = true;
    dom['advisor-editor-form'].hidden = false;

    dom['advisor-editor-title'].textContent = advisor ? `Редактировать: ${advisor.name}` : 'Новый советник';
    dom['advisor-edit-id'].value = advisor ? advisor.id : '';
    dom['advisor-name-input'].value = advisor ? advisor.name : '';
    dom['advisor-role-input'].value = advisor ? advisor.role : '';
    dom['advisor-avatar-input'].value = advisor ? advisor.avatar : '🧭';
    const accent = advisor ? advisor.accent : COLOR_SWATCHES[0];
    dom['advisor-accent-input'].value = accent;
    dom['advisor-prompt-input'].value = advisor ? advisor.systemPrompt : '';

    renderAdvisorEditorPresets(accent);
    setTimeout(() => dom['advisor-name-input'].focus(), 40);
  }

  function handleSaveAdvisor(e) {
    e.preventDefault();

    const id = dom['advisor-edit-id'].value.trim();
    const name = dom['advisor-name-input'].value.trim();
    const role = dom['advisor-role-input'].value.trim();
    const avatar = dom['advisor-avatar-input'].value.trim() || '🧭';
    const accent = dom['advisor-accent-input'].value || '#c8a24e';
    const systemPrompt = dom['advisor-prompt-input'].value.trim();

    if (!name || !role || !systemPrompt) {
      showToast('Заполните имя, роль и системный промпт советника', 'error');
      return;
    }

    if (id) {
      state.advisors = state.advisors.map((a) =>
        a.id === id ? { ...a, name, role, avatar, accent, systemPrompt } : a
      );
      showToast(`Советник «${name}» обновлён`, 'success');
    } else {
      const newAdvisor = {
        id: generateId('adv'),
        name,
        role,
        avatar,
        accent,
        systemPrompt,
      };
      state.advisors.push(newAdvisor);
      state.selectedAdvisorIds.push(newAdvisor.id);
      state.followupAdvisorIds.push(newAdvisor.id);
      showToast(`Советник «${name}» добавлен в совет`, 'success');
    }

    saveAdvisors();
    showAdvisorsListView();
    renderAdvisorsManageList();
    renderParticipantsSelector();
    if (!dom['followup-section'].hidden) {
      renderFollowupParticipants();
    }
  }

  function deleteAdvisor(advisorId) {
    if (state.advisors.length <= 1) {
      showToast('В совете должен оставаться хотя бы один участник', 'error');
      return;
    }

    const target = state.advisors.find((a) => a.id === advisorId);
    if (!target) return;

    const confirmed = window.confirm(`Удалить советника «${target.name}» из состава совета?`);
    if (!confirmed) return;

    state.advisors = state.advisors.filter((a) => a.id !== advisorId);
    state.selectedAdvisorIds = state.selectedAdvisorIds.filter((id) => id !== advisorId);
    state.followupAdvisorIds = state.followupAdvisorIds.filter((id) => id !== advisorId);

    saveAdvisors();
    renderAdvisorsManageList();
    renderParticipantsSelector();
    if (!dom['followup-section'].hidden) {
      renderFollowupParticipants();
    }
    showToast(`Советник «${target.name}» удалён`);
  }

  function restoreDefaultAdvisors() {
    const existingIds = new Set(state.advisors.map((a) => a.id));
    let restoredCount = 0;

    DEFAULT_ADVISORS.forEach((def) => {
      if (existingIds.has(def.id)) {
        state.advisors = state.advisors.map((a) => (a.id === def.id ? { ...def } : a));
      } else {
        state.advisors.unshift({ ...def });
        state.selectedAdvisorIds.push(def.id);
        state.followupAdvisorIds.push(def.id);
        restoredCount += 1;
      }
    });

    saveAdvisors();
    renderAdvisorsManageList();
    renderParticipantsSelector();
    if (!dom['followup-section'].hidden) {
      renderFollowupParticipants();
    }

    showToast(
      restoredCount > 0
        ? 'Стандартные советники восстановлены'
        : 'Промпты стандартных советников обновлены до исходных',
      'success'
    );
  }

  /* ==========================================================================
     Управление модалками, боковой панелью и состоянием кнопок
     ========================================================================== */

  function openModal(id) {
    const modal = dom[id];
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add('modal-open');
  }

  function closeModal(id) {
    const modal = dom[id];
    if (!modal) return;
    modal.hidden = true;

    const anyOpen = Array.from(document.querySelectorAll('.modal-overlay')).some((m) => !m.hidden);
    if (!anyOpen) {
      document.body.classList.remove('modal-open');
    }
  }

  function openMobileSidebar() {
    dom['sidebar'].classList.add('open');
    dom['sidebar-backdrop'].hidden = false;
  }

  function closeMobileSidebar() {
    dom['sidebar'].classList.remove('open');
    dom['sidebar-backdrop'].hidden = true;
  }

  function setButtonLoading(button, isLoading) {
    if (!button) return;
    button.disabled = isLoading;
    button.classList.toggle('loading', isLoading);
  }

  /* ==========================================================================
     Привязка событий и инициализация
     ========================================================================== */

  function bindEvents() {
    // Навигация и боковая панель
    dom['btn-mobile-menu'].addEventListener('click', openMobileSidebar);
    dom['btn-close-sidebar'].addEventListener('click', closeMobileSidebar);
    dom['sidebar-backdrop'].addEventListener('click', closeMobileSidebar);
    dom['btn-new-session'].addEventListener('click', startNewSession);

    // Открытие модалок
    dom['btn-open-settings'].addEventListener('click', () => openSettingsModal());
    dom['btn-open-settings-sidebar'].addEventListener('click', () => {
      closeMobileSidebar();
      openSettingsModal();
    });
    dom['btn-banner-settings'].addEventListener('click', () => openSettingsModal({ focusKey: true }));

    dom['btn-open-advisors'].addEventListener('click', openAdvisorsModal);
    dom['btn-open-advisors-sidebar'].addEventListener('click', () => {
      closeMobileSidebar();
      openAdvisorsModal();
    });
    dom['btn-manage-advisors-inline'].addEventListener('click', openAdvisorsModal);

    // Закрытие модалок по кнопкам и клику по подложке
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['settings-modal', 'advisors-modal'].forEach((id) => {
          if (!dom[id].hidden) closeModal(id);
        });
        closeMobileSidebar();
      }
    });

    // Баннер ошибок
    dom['btn-dismiss-error'].addEventListener('click', hideErrorBanner);

    // Форма нового заседания + Ctrl+Enter
    dom['dilemma-form'].addEventListener('submit', handleConveneBoard);
    [dom['dilemma-input'], dom['context-input']].forEach((el) => {
      el.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          dom['dilemma-form'].requestSubmit();
        }
      });
    });

    // Форма уточняющего вопроса + Ctrl+Enter
    dom['followup-form'].addEventListener('submit', handleFollowupSubmit);
    dom['followup-input'].addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        dom['followup-form'].requestSubmit();
      }
    });

    // Экспорт и копирование
    dom['btn-export-md'].addEventListener('click', exportActiveSessionMarkdown);
    dom['btn-copy-summary'].addEventListener('click', copyActiveSessionSummary);

    // Настройки API
    dom['btn-toggle-key'].addEventListener('click', () => {
      const isPassword = dom['input-api-key'].type === 'password';
      dom['input-api-key'].type = isPassword ? 'text' : 'password';
      dom['btn-toggle-key'].textContent = isPassword ? 'Скрыть' : 'Показать';
    });

    dom['select-model'].addEventListener('change', () => {
      dom['input-model-manual'].value = dom['select-model'].value;
    });

    dom['input-model-manual'].addEventListener('input', () => {
      const normalized = normalizeModelId(dom['input-model-manual'].value);
      const matchingOption = Array.from(dom['select-model'].options).find(
        (opt) => opt.value === normalized
      );
      if (matchingOption) {
        dom['select-model'].value = normalized;
      }
    });

    dom['btn-refresh-models'].addEventListener('click', handleRefreshModels);
    dom['btn-test-connection'].addEventListener('click', handleTestConnection);
    dom['btn-save-settings'].addEventListener('click', handleSaveSettings);

    // Управление советниками
    dom['btn-add-advisor'].addEventListener('click', () => openAdvisorEditor(null));
    dom['btn-restore-defaults'].addEventListener('click', restoreDefaultAdvisors);
    dom['btn-cancel-advisor-edit'].addEventListener('click', showAdvisorsListView);
    dom['btn-cancel-advisor-edit-footer'].addEventListener('click', showAdvisorsListView);
    dom['advisor-editor-form'].addEventListener('submit', handleSaveAdvisor);

    dom['advisor-accent-input'].addEventListener('input', () => {
      const current = dom['advisor-accent-input'].value.toLowerCase();
      dom['color-swatches'].querySelectorAll('.color-swatch').forEach((btn) => {
        btn.classList.toggle('active', btn.title.toLowerCase() === current);
      });
    });
  }

  function init() {
    cacheDom();
    loadState();
    bindEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
