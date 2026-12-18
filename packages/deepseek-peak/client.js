window.__ModuleLoader__.load({
  id: '@local/dsh-deepseek-peak',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useLayoutEffect, useRef, useState } = React;

    const NS = 'deepseek.peak';

    const zh = {
      peak: '高峰',
      offpeak: '平峰',
      peakRange: '高峰时段\n工作日 09:00–12:00、14:00–18:00\n北京时间，不含中国法定节假日',
      offpeakRange: '平峰时段\n工作日 00:00–09:00、12:00–14:00、18:00–24:00\n周末及中国法定节假日全天\n北京时间',
      priceHeader: '官方 API 价目（元 / 百万 tokens）',
      priceModel: '当前模型：{model}',
      priceCacheHit: '输入（缓存命中）¥{value}',
      priceCacheMiss: '输入（缓存未命中）¥{value}',
      priceOutput: '输出 ¥{value}',
      priceUnavailable: '当前模型价格未内置',
    };

    const en = {
      peak: 'Peak',
      offpeak: 'Off-peak',
      peakRange: 'Peak hours\nWeekdays 09:00–12:00, 14:00–18:00\nBeijing time, excluding Chinese public holidays',
      offpeakRange: 'Off-peak hours\nWeekdays 00:00–09:00, 12:00–14:00, 18:00–24:00\nAll day on weekends and Chinese public holidays\nBeijing time',
      priceHeader: 'Official API price (CNY per 1M tokens)',
      priceModel: 'Current model: {model}',
      priceCacheHit: 'Input (cache hit) ¥{value}',
      priceCacheMiss: 'Input (cache miss) ¥{value}',
      priceOutput: 'Output ¥{value}',
      priceUnavailable: 'Price not bundled for this model',
    };

    // Official Chinese statutory holiday dates (State Council notices, 2025-11 and 2026-11).
    const HOLIDAY_RANGES = [
      ['2026-01-01', '2026-01-03'],
      ['2026-02-15', '2026-02-23'],
      ['2026-04-04', '2026-04-06'],
      ['2026-05-01', '2026-05-05'],
      ['2026-06-19', '2026-06-21'],
      ['2026-09-25', '2026-09-27'],
      ['2026-10-01', '2026-10-07'],
      ['2027-01-01', '2027-01-03'],
      ['2027-02-05', '2027-02-13'],
      ['2027-04-03', '2027-04-05'],
      ['2027-05-01', '2027-05-05'],
      ['2027-06-09', '2027-06-09'],
      ['2027-09-15', '2027-09-15'],
      ['2027-10-01', '2027-10-07'],
    ];

    function pad2(value) {
      return String(value).padStart(2, '0');
    }

    function expandHolidayRanges() {
      const dates = new Set();
      for (const [start, end] of HOLIDAY_RANGES) {
        let current = Date.parse(`${start}T00:00:00Z`);
        const last = Date.parse(`${end}T00:00:00Z`);
        while (current <= last) {
          const date = new Date(current);
          dates.add(`${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`);
          current += 24 * 60 * 60 * 1000;
        }
      }
      return dates;
    }

    const CHINESE_HOLIDAYS = expandHolidayRanges();

    function beijingParts(timestamp) {
      const date = new Date(timestamp + 8 * 60 * 60 * 1000);
      return {
        dateKey: `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`,
        weekday: date.getUTCDay(),
        minutes: date.getUTCHours() * 60 + date.getUTCMinutes(),
      };
    }

    function peakPhaseAt(timestamp) {
      const parts = beijingParts(timestamp);
      if (parts.weekday === 0 || parts.weekday === 6) return 'offpeak';
      if (CHINESE_HOLIDAYS.has(parts.dateKey)) return 'offpeak';
      const inMorning = parts.minutes >= 9 * 60 && parts.minutes < 12 * 60;
      const inAfternoon = parts.minutes >= 14 * 60 && parts.minutes < 18 * 60;
      return inMorning || inAfternoon ? 'peak' : 'offpeak';
    }

    function isDeepSeekSelection(selection) {
      if (selection === null || typeof selection !== 'object') return false;
      return /deepseek/i.test(String(selection.provider ?? ''))
        || /deepseek/i.test(String(selection.model ?? ''));
    }

    // DeepSeek official API price list (2026-12-18), CNY per 1M tokens. Values
    // are strings to preserve the published precision.
    const MODEL_PRICES = {
      'deepseek-flash': {
        peak: { cacheHit: '0.04', cacheMiss: '2', output: '8' },
        offpeak: { cacheHit: '0.02', cacheMiss: '1', output: '4' },
      },
      'deepseek-v4-pro': {
        peak: { cacheHit: '0.30', cacheMiss: '9.0', output: '27.0' },
        offpeak: { cacheHit: '0.15', cacheMiss: '4.5', output: '13.5' },
      },
    };
    const MODEL_ALIASES = {
      'deepseek-v4-flash': 'deepseek-flash',
      'deepseek-v4-flash-vision-exp': 'deepseek-flash',
    };

    function priceFor(selection, phase) {
      if (selection === null || typeof selection !== 'object') return null;
      if (phase !== 'peak' && phase !== 'offpeak') return null;
      const modelId = String(selection.model ?? '').toLowerCase();
      const canonical = MODEL_ALIASES[modelId] ?? modelId;
      const table = MODEL_PRICES[canonical];
      if (table === undefined) return null;
      return { ...table[phase] };
    }

    const pillStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      flex: 'none',
      minWidth: 0,
      padding: '1px 8px',
      borderRadius: 'var(--dsw-radius-sm)',
      backgroundColor: 'transparent',
      fontSize: 'calc(var(--dsh-content-font-size-secondary, 13px) - 1px)',
      lineHeight: 'calc(20px + var(--dsh-content-font-delta-secondary, 0px))',
      fontVariantNumeric: 'tabular-nums',
      whiteSpace: 'nowrap',
      userSelect: 'none',
      order: 1,
    };

    const tooltipStyle = {
      position: 'fixed',
      left: 0,
      top: 0,
      visibility: 'hidden',
      zIndex: 1100,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      width: 'max-content',
      boxSizing: 'border-box',
      maxWidth: 'min(420px, calc(100vw - 24px))',
      maxHeight: 'calc(100vh - 24px)',
      overflow: 'auto',
      padding: '3px 7px',
      borderRadius: 'var(--dsw-radius-sm)',
      background: 'var(--dsw-alias-tooltip-bg)',
      color: 'var(--dsw-alias-tooltip-label)',
      fontSize: 13,
      lineHeight: '20px',
      whiteSpace: 'pre-line',
      overflowWrap: 'break-word',
      pointerEvents: 'none',
    };

    function PeakBadge({ ctx, sessionId, t, useDocumentPortal }) {
      const Portal = useDocumentPortal();
      const [modelState, setModelState] = useState({ sessionId: null, selection: null });
      const [now, setNow] = useState(() => Date.now());
      const [tip, setTip] = useState(null);
      const bubbleRef = useRef(null);

      useEffect(() => {
        let dispose = () => {};
        let directory = null;
        try {
          const service = ctx.get('modelDirectories');
          if (service !== undefined && service !== null) directory = service.directoryFor(sessionId);
        } catch {
          directory = null;
        }
        if (directory === null || directory === undefined) {
          setModelState({ sessionId, selection: null });
          return undefined;
        }
        const store = directory.store;
        if (store === undefined || store === null) {
          setModelState({ sessionId, selection: null });
          return undefined;
        }
        const update = () => {
          const state = typeof store.getSnapshot === 'function' ? store.getSnapshot() : null;
          setModelState({
            sessionId,
            selection: state !== null && state !== undefined && state.current ? state.current : null,
          });
        };
        update();
        if (typeof store.subscribe === 'function') dispose = store.subscribe(update);
        try {
          if (typeof directory.load === 'function') Promise.resolve(directory.load()).catch(() => {});
        } catch {
          // Model info stays unavailable; the badge stays hidden.
        }
        return dispose;
      }, [ctx, sessionId]);

      const model = modelState.sessionId === sessionId ? modelState.selection : null;

      useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 30 * 1000);
        return () => window.clearInterval(timer);
      }, []);

      useEffect(() => {
        if (tip === null) return undefined;
        const close = () => setTip(null);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
          window.removeEventListener('scroll', close, true);
          window.removeEventListener('resize', close);
        };
      }, [tip]);

      const deepSeek = isDeepSeekSelection(model);
      useEffect(() => {
        if (!deepSeek) setTip(null);
      }, [deepSeek]);

      const phase = deepSeek ? peakPhaseAt(now) : null;
      const label = phase === null ? '' : t(phase === 'peak' ? 'peak' : 'offpeak');
      const range = phase === null ? '' : t(phase === 'peak' ? 'peakRange' : 'offpeakRange');
      const price = phase === null ? null : priceFor(model, phase);
      const priceLines = phase === null ? [] : price === null
        ? [t('priceUnavailable')]
        : [
            t('priceHeader'),
            t('priceModel', { model: String(model?.model ?? '') }),
            t('priceCacheHit', { value: price.cacheHit }),
            t('priceCacheMiss', { value: price.cacheMiss }),
            t('priceOutput', { value: price.output }),
          ];
      const tooltipText = range === '' ? '' : `${range}\n${priceLines.join('\n')}`;

      useLayoutEffect(() => {
        if (tip === null || phase === null || bubbleRef.current === null) return;
        const bubble = bubbleRef.current;
        const width = bubble.offsetWidth;
        const height = bubble.offsetHeight;
        let left = tip.left + tip.width / 2 - width / 2;
        left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
        let top = tip.top - 8 - height;
        if (top < 8) top = Math.min(tip.bottom + 8, window.innerHeight - height - 8);
        bubble.style.left = `${left}px`;
        bubble.style.top = `${top}px`;
        bubble.style.visibility = 'visible';
      }, [tip, tooltipText, phase]);

      if (!deepSeek || phase === null) return null;

      const openTooltip = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setTip({ left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width });
      };
      const closeTooltip = () => setTip(null);

      return h(React.Fragment, null,
        h('span', {
          style: {
            ...pillStyle,
            color: phase === 'peak'
              ? 'var(--dsw-alias-state-error-primary)'
              : 'var(--dsw-alias-state-business-primary)',
          },
          role: 'status',
          'aria-label': `${label}：${tooltipText}`,
          'data-deepseek-peak': phase,
          onMouseEnter: openTooltip,
          onMouseLeave: closeTooltip,
          onFocus: openTooltip,
          onBlur: closeTooltip,
          tabIndex: 0,
        }, label),
        tip === null ? null : h(Portal, null,
          h('span', { ref: bubbleRef, role: 'tooltip', style: tooltipStyle }, tooltipText)));
    }

    function apply(ctx) {
      const boundT = ctx.locale.bind(NS);
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'deepseek-peak: dictionaries');
      ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
        name: 'conversation.composer.dock',
        id: 'deepseek-peak',
        order: 2,
        locale: NS,
      }, (props) => h(PeakBadge, {
        ctx,
        sessionId: props.sessionId,
        t: props.t ?? boundT,
        useDocumentPortal: props.useDocumentPortal,
      })));
    }

    return {
      inject: ['slots', 'locale', 'modelDirectories'],
      apply,
      __test: {
        peakPhaseAt,
        isDeepSeekSelection,
        priceFor,
        isChineseHoliday: (dateKey) => CHINESE_HOLIDAYS.has(dateKey),
        beijingParts,
        holidayRanges: HOLIDAY_RANGES,
      },
    };
  },
});
