import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Search,
  X,
  Building2,
  Users,
  Plus,
  FileCheck,
  History,
  FolderHeart,
  PhoneCall,
  Calendar,
  ClipboardList,
  ArrowRight,
  Sparkles,
  Command,
  Landmark,
  Target,
  Megaphone,
  Newspaper,
  Briefcase,
  Clock,
} from 'lucide-react';
import { formatPhone } from '../utils/format';
import { PROPERTY_TYPES } from '../data/constants';
import {
  getRecentItems,
  addRecentItem,
  scoreTextMatch,
  searchCrmEntities,
  formatPropertySubtitle,
  formatRequestSubtitle,
  formatCrossServiceMeta,
} from '../utils/unifiedSearch';

const ICON_BY_TYPE = {
  property: Building2,
  client: Users,
  request: Target,
  match: Sparkles,
  deal: FileCheck,
  cross_service: Briefcase,
  navigation: ArrowRight,
  action: Plus,
};

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentItems, setRecentItems] = useState([]);
  const { state } = useApp();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const previousFocusRef = useRef(null);

  const closePalette = useCallback(() => {
    setIsOpen(false);
    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    if (prev && typeof prev.focus === 'function') {
      requestAnimationFrame(() => prev.focus());
    }
  }, []);

  const openPalette = useCallback(() => {
    if (!isOpen) {
      previousFocusRef.current = document.activeElement;
      setRecentItems(getRecentItems());
      setQuery('');
      setSelectedIndex(0);
      setIsOpen(true);
    } else {
      closePalette();
    }
  }, [isOpen, closePalette]);

  // Global listener for Ctrl+K, Cmd+K, Escape, or custom event
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        openPalette();
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closePalette();
      }
    }

    function handleCustomOpen() {
      if (!isOpen) {
        previousFocusRef.current = document.activeElement;
        setRecentItems(getRecentItems());
        setQuery('');
        setSelectedIndex(0);
        setIsOpen(true);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-command-palette', handleCustomOpen);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleCustomOpen);
    };
  }, [isOpen, openPalette, closePalette]);

  // Focus input immediately when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const navigateAndRemember = useCallback(
    (path, recentMeta = null) => {
      if (recentMeta) {
        addRecentItem({ ...recentMeta, path });
      }
      closePalette();
      navigate(path);
    },
    [closePalette, navigate]
  );

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    if (root.classList.contains('dark')) {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
    closePalette();
  }, [closePalette]);

  // Base quick actions and navigation with synonym keywords
  const staticActions = useMemo(
    () => [
      {
        id: 'act-new-property',
        type: 'action',
        category: 'Быстрые действия',
        priority: true,
        title: 'Добавить новый объект',
        subtitle: 'Создать карточку продажи или аренды',
        keywords: ['квартира', 'дом', 'участок', 'недвижимость', 'объект', 'новый', 'создать', 'add', 'property'],
        icon: Plus,
        badge: '1 клик',
        action: () => navigateAndRemember('/properties/new'),
      },
      {
        id: 'act-new-client',
        type: 'action',
        category: 'Быстрые действия',
        priority: true,
        title: 'Добавить нового клиента',
        subtitle: 'Покупатель, продавец или арендатор',
        keywords: ['контакт', 'покупатель', 'продавец', 'клиент', 'создать', 'телефон', 'client'],
        icon: Users,
        badge: '1 клик',
        action: () => navigateAndRemember('/clients/new'),
      },
      {
        id: 'act-new-request',
        type: 'action',
        category: 'Быстрые действия',
        priority: true,
        title: 'Создать запрос на подбор',
        subtitle: 'Параметры поиска недвижимости для покупателя',
        keywords: ['подбор', 'запрос', 'заявка', 'поиск', 'покупка', 'request'],
        icon: Target,
        badge: '1 клик',
        action: () => navigateAndRemember('/requests/new'),
      },
      {
        id: 'act-new-call',
        type: 'action',
        category: 'Быстрые действия',
        priority: true,
        title: 'Зафиксировать звонок',
        subtitle: 'Создать задачу звонка клиенту',
        keywords: ['звонок', 'позвонить', 'телефон', 'задача', 'call'],
        icon: PhoneCall,
        action: () => navigateAndRemember('/tasks/call'),
      },
      {
        id: 'act-new-meeting',
        type: 'action',
        category: 'Быстрые действия',
        priority: true,
        title: 'Назначить встречу с собственником',
        subtitle: 'Запланировать показ или переговоры',
        keywords: ['встреча', 'показ', 'собственник', 'календарь', 'meeting'],
        icon: Calendar,
        action: () => navigateAndRemember('/tasks/meeting-owner'),
      },
      {
        id: 'act-new-history',
        type: 'action',
        category: 'Быстрые действия',
        title: 'Добавить запись в историю',
        subtitle: 'Фиксация контакта или этапа сделки',
        keywords: ['история', 'заметка', 'контакт', 'лог', 'history'],
        icon: History,
        action: () => navigateAndRemember('/history/new'),
      },
      {
        id: 'act-new-selection',
        type: 'action',
        category: 'Быстрые действия',
        title: 'Создать подборку объектов',
        subtitle: 'Сформировать презентацию для покупателя',
        keywords: ['подборка', 'презентация', 'selection'],
        icon: FolderHeart,
        action: () => navigateAndRemember('/selection/new'),
      },
      {
        id: 'act-new-ad-banner',
        type: 'action',
        category: 'Быстрые действия',
        title: 'Создать рекламный баннер услуг',
        subtitle: 'Выбор услуги, слогана, оформления и CTA',
        keywords: ['реклама', 'баннер', 'сторис', 'соцсети', 'ads'],
        icon: Megaphone,
        action: () => navigateAndRemember('/ads'),
      },
      {
        id: 'act-theme',
        type: 'action',
        category: 'Настройки',
        title: 'Переключить тему оформления',
        subtitle: 'Светлая / Тёмная тема интерфейса',
        keywords: ['тема', 'темная', 'светлая', 'dark', 'light', 'theme'],
        icon: Sparkles,
        action: toggleTheme,
      },
      {
        id: 'nav-requests',
        type: 'navigation',
        category: 'Разделы',
        priority: true,
        title: 'Подбор недвижимости',
        subtitle: 'Запросы на покупку и поиск совпадений',
        keywords: ['подбор', 'запросы', 'покупка', 'requests'],
        icon: Target,
        action: () => navigateAndRemember('/requests'),
      },
      {
        id: 'nav-properties',
        type: 'navigation',
        category: 'Разделы',
        priority: true,
        title: 'Все объекты недвижимости',
        subtitle: 'Каталог, фильтры и база квартир',
        keywords: ['объекты', 'квартиры', 'база', 'каталог', 'properties'],
        icon: Building2,
        action: () => navigateAndRemember('/properties'),
      },
      {
        id: 'nav-clients',
        type: 'navigation',
        category: 'Разделы',
        priority: true,
        title: 'Клиенты и контакты',
        subtitle: 'База покупателей и продавцов',
        keywords: ['клиенты', 'контакты', 'база', 'clients'],
        icon: Users,
        action: () => navigateAndRemember('/clients'),
      },
      {
        id: 'nav-deals',
        type: 'navigation',
        category: 'Разделы',
        priority: true,
        title: 'Сделки и задачи',
        subtitle: 'Воронка, звонки и встречи',
        keywords: ['сделки', 'задачи', 'воронка', 'tasks', 'deals'],
        icon: FileCheck,
        action: () => navigateAndRemember('/tasks'),
      },
      {
        id: 'nav-dashboard',
        type: 'navigation',
        category: 'Разделы',
        title: 'Дашборд и аналитика',
        subtitle: 'Сводка, статистика и показатели',
        keywords: ['дашборд', 'главная', 'аналитика', 'сводка', 'dashboard'],
        icon: Landmark,
        action: () => navigateAndRemember('/'),
      },
      {
        id: 'nav-developments',
        type: 'navigation',
        category: 'Разделы',
        title: 'Новостройки г. Кирова',
        subtitle: 'Каталог ЖК, карта и свободные квартиры',
        keywords: ['новостройки', 'жк', 'застройщик', 'developments'],
        icon: Landmark,
        action: () => navigateAndRemember('/developments'),
      },
      {
        id: 'nav-matches',
        type: 'navigation',
        category: 'Разделы',
        title: 'Совпадения',
        subtitle: 'Автоподбор объектов под запросы клиентов',
        keywords: ['совпадения', 'матч', 'matches'],
        icon: Sparkles,
        action: () => navigateAndRemember('/matches'),
      },
      {
        id: 'nav-docs',
        type: 'navigation',
        category: 'Разделы',
        title: 'Шаблоны документов',
        subtitle: 'Договоры, акты и соглашения',
        keywords: ['документы', 'договор', 'акт', 'documents'],
        icon: ClipboardList,
        action: () => navigateAndRemember('/documents'),
      },
      {
        id: 'nav-cross-services',
        type: 'navigation',
        category: 'Разделы',
        title: 'Кросс-услуги',
        subtitle: 'Страхование, клининг, переезд, ремонт, приемка',
        keywords: ['кросс', 'услуги', 'страхование', 'клининг', 'переезд', 'ремонт', 'приемка'],
        icon: Briefcase,
        action: () => navigateAndRemember('/cross-services'),
      },
      {
        id: 'nav-ads',
        type: 'navigation',
        category: 'Разделы',
        title: 'Реклама и баннеры услуг',
        subtitle: 'Генератор баннеров, слоганов и CTA для соцсетей',
        keywords: ['реклама', 'баннер', 'маркетинг', 'ads'],
        icon: Megaphone,
        action: () => navigateAndRemember('/ads'),
      },
      {
        id: 'nav-news',
        type: 'navigation',
        category: 'Разделы',
        title: 'Новости недвижимости',
        subtitle: 'Поиск новостей, фактов и оформление в сторис',
        keywords: ['новости', 'сторис', 'факты', 'news'],
        icon: Newspaper,
        action: () => navigateAndRemember('/news'),
      },
    ],
    [navigateAndRemember, toggleTheme]
  );

  // Build grouped results (with flat array for keyboard navigation index)
  const { groups, flatItems, isFallback } = useMemo(() => {
    const q = query.trim();

    if (!q) {
      const nextGroups = [];

      if (recentItems.length > 0) {
        nextGroups.push({
          key: 'recent',
          label: 'Недавние',
          items: recentItems.map(r => ({
            id: `recent-${r.id}`,
            type: r.type,
            title: r.title,
            subtitle: r.subtitle,
            badge: r.badge,
            icon: ICON_BY_TYPE[r.type] || Clock,
            action: () => navigateAndRemember(r.path, r),
          })),
        });
      }

      nextGroups.push({
        key: 'quick-actions',
        label: 'Быстрые действия',
        items: staticActions.filter(a => a.category === 'Быстрые действия' && a.priority),
      });

      nextGroups.push({
        key: 'quick-nav',
        label: 'Разделы',
        items: staticActions.filter(a => a.category === 'Разделы' && a.priority),
      });

      return {
        groups: nextGroups,
        flatItems: nextGroups.flatMap(g => g.items),
        isFallback: false,
      };
    }

    const entities = searchCrmEntities(q, state);
    const nextGroups = [];

    const matchedProperties = entities.properties.map(p => {
      const title = p.address || p.city || 'Без адреса';
      const subtitle = formatPropertySubtitle(p);
      const badge = p.deal_type === 'rent' ? 'Аренда' : 'Продажа';
      return {
        id: `prop-${p.id}`,
        type: 'property',
        title,
        subtitle,
        badge,
        icon: Building2,
        action: () =>
          navigateAndRemember(`/properties/${p.id}`, {
            id: `prop-${p.id}`,
            type: 'property',
            title,
            subtitle,
            badge,
          }),
      };
    });
    if (matchedProperties.length > 0) {
      nextGroups.push({ key: 'properties', label: 'Объекты', items: matchedProperties });
    }

    const matchedClients = entities.clients.map(c => {
      const title = c.full_name || 'Без имени';
      const subtitle = c.phone ? formatPhone(c.phone) : 'Телефон не указан';
      const badge = c.type === 'seller' ? 'Продавец' : c.type === 'landlord' ? 'Арендодатель' : 'Покупатель';
      return {
        id: `client-${c.id}`,
        type: 'client',
        title,
        subtitle,
        badge,
        icon: Users,
        action: () =>
          navigateAndRemember(`/clients/${c.id}`, {
            id: `client-${c.id}`,
            type: 'client',
            title,
            subtitle,
            badge,
          }),
      };
    });
    if (matchedClients.length > 0) {
      nextGroups.push({ key: 'clients', label: 'Клиенты', items: matchedClients });
    }

    const matchedRequests = entities.requests.map(r => {
      const title = (r.property_types || []).map(t => PROPERTY_TYPES[t] || t).join(', ') || 'Запрос на подбор';
      const subtitle = formatRequestSubtitle(r, state.clients);
      const badge = r.status === 'active' ? 'Актуально' : null;
      return {
        id: `req-${r.id}`,
        type: 'request',
        title,
        subtitle,
        badge,
        icon: Target,
        action: () =>
          navigateAndRemember(`/requests/${r.id}`, {
            id: `req-${r.id}`,
            type: 'request',
            title,
            subtitle,
            badge,
          }),
      };
    });
    if (matchedRequests.length > 0) {
      nextGroups.push({ key: 'requests', label: 'Подбор', items: matchedRequests });
    }

    const matchedMatches = entities.matches.map(m => {
      const title = `Совпадение ${m.score}%`;
      const subtitle = m.status === 'deal' ? 'Сделка' : m.status || 'Активно';
      return {
        id: `match-${m.id}`,
        type: 'match',
        title,
        subtitle,
        icon: Sparkles,
        action: () =>
          navigateAndRemember(`/matches/${m.id}`, {
            id: `match-${m.id}`,
            type: 'match',
            title,
            subtitle,
          }),
      };
    });
    if (matchedMatches.length > 0) {
      nextGroups.push({ key: 'matches', label: 'Совпадения', items: matchedMatches });
    }

    const matchedDeals = entities.deals.map(d => {
      const title = d.title || 'Сделка без названия';
      const subtitle = d.stage ? `Этап: ${d.stage}` : '';
      return {
        id: `deal-${d.id}`,
        type: 'deal',
        title,
        subtitle,
        icon: FileCheck,
        action: () =>
          navigateAndRemember('/tasks', {
            id: `deal-${d.id}`,
            type: 'deal',
            title,
            subtitle,
          }),
      };
    });
    if (matchedDeals.length > 0) {
      nextGroups.push({ key: 'deals', label: 'Сделки', items: matchedDeals });
    }

    const matchedCrossServices = entities.crossServices.map(cs => {
      const meta = formatCrossServiceMeta(cs);
      return {
        id: `cs-${cs.id}`,
        type: 'cross_service',
        title: meta.title,
        subtitle: meta.subtitle,
        icon: Briefcase,
        action: () =>
          navigateAndRemember('/cross-services', {
            id: `cs-${cs.id}`,
            type: 'cross_service',
            title: meta.title,
            subtitle: meta.subtitle,
          }),
      };
    });
    if (matchedCrossServices.length > 0) {
      nextGroups.push({ key: 'cross-services', label: 'Кросс-услуги', items: matchedCrossServices });
    }

    const matchedStatic = staticActions
      .map(item => ({
        item,
        score: scoreTextMatch(q, [item.title, item.subtitle, item.category], item.keywords),
      }))
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(entry => entry.item);

    const matchedActions = matchedStatic.filter(i => i.category !== 'Разделы');
    const matchedNav = matchedStatic.filter(i => i.category === 'Разделы');

    if (matchedActions.length > 0) {
      nextGroups.push({ key: 'actions', label: 'Действия и настройки', items: matchedActions });
    }
    if (matchedNav.length > 0) {
      nextGroups.push({ key: 'navigation', label: 'Разделы', items: matchedNav });
    }

    // Raycast-style fallback actions when nothing matches
    if (nextGroups.length === 0) {
      const fallbackItems = [
        {
          id: 'fb-new-client',
          type: 'action',
          title: 'Добавить нового клиента',
          subtitle: `Создать контакт для «${q}»`,
          icon: Users,
          action: () => navigateAndRemember('/clients/new'),
        },
        {
          id: 'fb-new-property',
          type: 'action',
          title: 'Добавить новый объект',
          subtitle: `Создать карточку для «${q}»`,
          icon: Building2,
          action: () => navigateAndRemember('/properties/new'),
        },
        {
          id: 'fb-new-request',
          type: 'action',
          title: 'Создать запрос на подбор',
          subtitle: `Оформить заявку для «${q}»`,
          icon: Target,
          action: () => navigateAndRemember('/requests/new'),
        },
      ];
      return {
        groups: [{ key: 'fallback', label: 'Создать', items: fallbackItems }],
        flatItems: fallbackItems,
        isFallback: true,
      };
    }

    return {
      groups: nextGroups,
      flatItems: nextGroups.flatMap(g => g.items),
      isFallback: false,
    };
  }, [query, recentItems, staticActions, state, navigateAndRemember]);

  // Keyboard navigation (Arrow keys + Ctrl+N/P + IME guard)
  const handleInputKeyDown = (e) => {
    if (e.nativeEvent?.isComposing || e.isComposing) return;

    const count = flatItems.length;
    if (e.key === 'ArrowDown' || (e.ctrlKey && e.key.toLowerCase() === 'n')) {
      e.preventDefault();
      if (count > 0) setSelectedIndex(prev => (prev + 1) % count);
    } else if (e.key === 'ArrowUp' || (e.ctrlKey && e.key.toLowerCase() === 'p')) {
      e.preventDefault();
      if (count > 0) setSelectedIndex(prev => (prev - 1 + count) % count);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flatItems[selectedIndex]) {
        flatItems[selectedIndex].action();
      }
    }
  };

  // Keep active option visible without smooth scroll lag
  useEffect(() => {
    if (listRef.current && flatItems[selectedIndex]) {
      const activeEl = listRef.current.querySelector(`#cmd-option-${selectedIndex}`);
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex, flatItems]);

  if (!isOpen) return null;

  let runningIndex = 0;
  const activeOptionId = flatItems[selectedIndex] ? `cmd-option-${selectedIndex}` : undefined;

  return (
    <div className="cmd-backdrop" onClick={closePalette}>
      <div
        className="cmd-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Поиск и команды"
        onClick={e => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="cmd-header">
          <Search size={19} className="cmd-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-listbox"
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            className="cmd-input"
            placeholder="Поиск объекта, клиента, подбора или действия..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
          />
          {query && (
            <button
              type="button"
              className="cmd-clear-btn"
              aria-label="Очистить поиск"
              onClick={() => {
                setQuery('');
                setSelectedIndex(0);
                inputRef.current?.focus();
              }}
            >
              <X size={15} />
            </button>
          )}
          <button
            type="button"
            className="cmd-esc-badge"
            onClick={closePalette}
            aria-label="Закрыть поиск"
          >
            ESC
          </button>
        </div>

        {/* Grouped results list */}
        <div className="cmd-list" id="cmd-listbox" role="listbox" ref={listRef}>
          {isFallback && (
            <div className="cmd-fallback-hint">
              По запросу «{query}» ничего не найдено. Вы можете сразу создать запись:
            </div>
          )}

          {groups.map(group => (
            <div key={group.key} role="group" aria-label={group.label}>
              <div className="cmd-group-header">{group.label}</div>
              {group.items.map(item => {
                const idx = runningIndex++;
                const Icon = item.icon;
                const isSelected = idx === selectedIndex;

                return (
                  <div
                    key={item.id}
                    id={`cmd-option-${idx}`}
                    role="option"
                    aria-selected={isSelected}
                    className={`cmd-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => item.action()}
                    onMouseEnter={() => setSelectedIndex(idx)}
                  >
                    <div className="cmd-item-icon">
                      <Icon size={17} aria-hidden="true" />
                    </div>
                    <div className="cmd-item-content">
                      <div className="cmd-item-title-row">
                        <span className="cmd-item-title">{item.title}</span>
                        {item.badge && <span className="cmd-item-badge">{item.badge}</span>}
                      </div>
                      {item.subtitle && <span className="cmd-item-subtitle">{item.subtitle}</span>}
                    </div>
                    <ArrowRight size={14} className="cmd-item-arrow" aria-hidden="true" />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer shortcuts helper */}
        <div className="cmd-footer">
          <div className="cmd-footer-shortcuts">
            <span><kbd>↑</kbd> <kbd>↓</kbd> Выбор</span>
            <span><kbd>↵</kbd> Открыть</span>
            <span><kbd>Esc</kbd> Закрыть</span>
          </div>
          <div className="cmd-footer-brand">
            <Command size={13} style={{ marginRight: 4 }} aria-hidden="true" />
            <span>Командная строка CRM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
