'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const TRIAL_MS = 24 * 60 * 60 * 1000;

const OWNER_STORAGE_KEY = 'snoyav_owner';
const GIFT_ACCESS_STORAGE_KEY = 'snoyav_gift_access';

function formatDreamDate(dateValue) {
  if (!dateValue || typeof dateValue !== 'string') {
    return 'Дата не указана';
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Дата не указана';
  }

  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function shortenText(text, maxLength = 220) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  const cleanText = text.replace(/\s+/g, ' ').trim();

  if (cleanText.length <= maxLength) {
    return cleanText;
  }

  return `${cleanText.slice(0, maxLength).trim()}...`;
}

function formatTimeLeft(ms) {
  if (!ms || ms <= 0) return 'меньше минуты';

  const totalMinutes = Math.ceil(ms / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours <= 0) {
    return `${minutes} мин`;
  }

  if (minutes === 0) {
    return `${hours} ч`;
  }

  return `${hours} ч ${minutes} мин`;
}

function isEnabledFlag(value) {
  return value === '1' || value === 'true';
}

function getTrialStatus() {
  if (typeof window === 'undefined') {
    return {
      isTrialActive: false,
      timeLeft: 0,
      ready: false,
      isOwner: false,
      hasGiftAccess: false,
    };
  }

  const ownerFlag = localStorage.getItem(OWNER_STORAGE_KEY);
  const giftAccessFlag = localStorage.getItem(GIFT_ACCESS_STORAGE_KEY);

  if (isEnabledFlag(ownerFlag)) {
    return {
      isTrialActive: true,
      timeLeft: TRIAL_MS,
      ready: true,
      isOwner: true,
      hasGiftAccess: false,
    };
  }

  if (isEnabledFlag(giftAccessFlag)) {
    return {
      isTrialActive: true,
      timeLeft: TRIAL_MS,
      ready: true,
      isOwner: false,
      hasGiftAccess: true,
    };
  }

  const existing = localStorage.getItem('snoyav_first_visit_at');

  if (!existing) {
    return {
      isTrialActive: false,
      timeLeft: 0,
      ready: true,
      isOwner: false,
      hasGiftAccess: false,
    };
  }

  const firstVisitAt = Number(existing);

  if (!Number.isFinite(firstVisitAt)) {
    return {
      isTrialActive: false,
      timeLeft: 0,
      ready: true,
      isOwner: false,
      hasGiftAccess: false,
    };
  }

  const now = Date.now();
  const elapsed = now - firstVisitAt;
  const timeLeft = Math.max(0, TRIAL_MS - elapsed);

  return {
    isTrialActive: timeLeft > 0,
    timeLeft,
    ready: true,
    isOwner: false,
    hasGiftAccess: false,
  };
}

function getDreamTags(dream) {
  if (!dream) {
    return [];
  }

  if (Array.isArray(dream.tags)) {
    return dream.tags
      .map((tag) => {
        if (typeof tag === 'string') {
          return tag.trim();
        }

        if (tag && typeof tag.name === 'string') {
          return tag.name.trim();
        }

        return '';
      })
      .filter(Boolean);
  }

  if (typeof dream.tags === 'string') {
    return dream.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

export default function AccountPage() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');

  const [trialReady, setTrialReady] = useState(false);
  const [isTrialActive, setIsTrialActive] = useState(false);
  const [trialTimeLeft, setTrialTimeLeft] = useState(0);
  const [isOwner, setIsOwner] = useState(false);
  const [hasGiftAccess, setHasGiftAccess] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dreams, setDreams] = useState([]);
  const [dreamWords, setDreamWords] = useState([]);
  const [responseWords, setResponseWords] = useState([]);

  const searchBlockRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const syncTrial = () => {
      const status = getTrialStatus();
      setTrialReady(status.ready);
      setIsTrialActive(status.isTrialActive);
      setTrialTimeLeft(status.timeLeft);
      setIsOwner(status.isOwner);
      setHasGiftAccess(status.hasGiftAccess);
    };

    syncTrial();

    const timer = setInterval(syncTrial, 60 * 1000);

    const handleFocus = () => {
      syncTrial();
    };

    const handleStorage = () => {
      syncTrial();
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorage);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!trialReady) return;

    if (!isTrialActive && !isOwner && !hasGiftAccess) {
      setLoading(false);
      setError('');
      setDreams([]);
      setDreamWords([]);
      setResponseWords([]);
      return;
    }

    let cancelled = false;

    async function loadAccount() {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();

        if (submittedQuery.trim()) {
          params.set('q', submittedQuery.trim());
        }

        const url = params.toString()
          ? `/api/account?${params.toString()}`
          : '/api/account';

        const res = await fetch(url, {
          cache: 'no-store',
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Не удалось открыть дневник.');
        }

        if (cancelled) return;

        setDreams(Array.isArray(data.dreams) ? data.dreams : []);
        setDreamWords(Array.isArray(data.dreamWords) ? data.dreamWords : []);
        setResponseWords(
          Array.isArray(data.responseWords) ? data.responseWords : []
        );
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : 'Не удалось открыть дневник.'
        );
        setDreams([]);
        setDreamWords([]);
        setResponseWords([]);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAccount();

    return () => {
      cancelled = true;
    };
  }, [trialReady, isTrialActive, isOwner, hasGiftAccess, submittedQuery]);

  const emptyText = useMemo(() => {
    if (submittedQuery) {
      return 'По этому запросу ничего не нашлось. Попробуйте другое слово или откройте весь дневник.';
    }

    return 'Здесь пока нет сохранённых снов.';
  }, [submittedQuery]);

  function handleSubmit(e) {
    e.preventDefault();
    setSubmittedQuery(query.trim());
  }

  function handleReset() {
    setQuery('');
    setSubmittedQuery('');
  }

  function handleTagFilter(tag) {
    const cleanTag = typeof tag === 'string' ? tag.trim() : '';

    if (!cleanTag) {
      return;
    }

    setQuery(cleanTag);
    setSubmittedQuery(cleanTag);

    if (searchBlockRef.current) {
      searchBlockRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }

    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus({ preventScroll: true });
      }
    }, 250);
  }

  if (!trialReady) {
    return (
      <main className="archive-page">
        <section className="archive-sheet">
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              maxWidth: '760px',
              margin: '40px auto 0',
              textAlign: 'center',
              color: '#2f2218',
              fontSize: '16px',
              lineHeight: '1.8',
            }}
          >
            Дневник открывается...
          </div>
        </section>
      </main>
    );
  }

  if (!isTrialActive && !isOwner && !hasGiftAccess) {
    return (
      <main className="archive-page">
        <section className="archive-sheet">
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px',
              flexWrap: 'wrap',
              marginBottom: '18px',
            }}
          >
            <Link
              href="/"
              style={{
                color: '#4b3422',
                textDecoration: 'none',
                fontSize: '15px',
                lineHeight: '1.5',
              }}
            >
              ← На главную
            </Link>

            <div
              style={{
                color: 'rgba(47, 34, 24, 0.72)',
                fontSize: '14px',
                lineHeight: '1.5',
              }}
            >
              Личный дневник снов
            </div>
          </div>

          <h1 className="archive-title">
            <span className="dream">СНО</span>
            <span className="reality">ЯВЬ</span>
          </h1>

          <p className="archive-subtitle">между сном и явью</p>
          <p className="archive-motto">Дневник снов и их откликов</p>

          <div
            style={{
              position: 'relative',
              zIndex: 2,
              maxWidth: '720px',
              margin: '30px auto 0',
              padding: '24px 20px',
              borderRadius: '18px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.12)',
              color: '#2f2218',
              textAlign: 'center',
            }}
          >
            <p
              style={{
                margin: '0 0 14px',
                fontSize: '18px',
                lineHeight: '1.8',
              }}
            >
              Сейчас дневник доступен только в полной версии.
            </p>

            <p
              style={{
                margin: '0 0 14px',
                fontSize: '16px',
                lineHeight: '1.8',
              }}
            >
              В базовом режиме можно рассказывать до трёх снов в сутки, но
              личные записи, поиск и наблюдения по словам остаются в дневнике
              подписки.
            </p>

            <p
              style={{
                margin: '0 0 18px',
                fontSize: '16px',
                lineHeight: '1.8',
              }}
            >
              Там сны собираются вместе, и со временем в них начинает
              проступать свой узор.
            </p>

            <p
              style={{
                margin: '4px 0 18px',
                fontSize: '20px',
                fontWeight: '600',
              }}
            >
              199 ₽ в месяц
            </p>

            <Link
              href="/register"
              className="stamp-button"
              style={{
                display: 'inline-block',
                textDecoration: 'none',
                marginTop: '4px',
              }}
            >
              Открыть личный дневник
            </Link>
          </div>

          <div className="bottom-zone">
            <Link
              href="/"
              className="stamp-button"
              style={{
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              Рассказать сон
            </Link>

            <p className="archive-note">
              Даже один сон может сказать многое, а собранные вместе — ещё
              больше.
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="archive-page">
      <section className="archive-sheet">
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
            marginBottom: '18px',
          }}
        >
          <Link
            href="/"
            style={{
              color: '#4b3422',
              textDecoration: 'none',
              fontSize: '15px',
              lineHeight: '1.5',
            }}
          >
            ← На главную
          </Link>

          <div
            style={{
              color: 'rgba(47, 34, 24, 0.72)',
              fontSize: '14px',
              lineHeight: '1.5',
              textAlign: 'right',
            }}
          >
            {isOwner
              ? 'Личный дневник снов · доступ владельца'
              : hasGiftAccess
              ? 'Личный дневник снов · подарочный доступ'
              : `Личный дневник снов · ещё ${formatTimeLeft(
                  trialTimeLeft
                )} полной версии`}
          </div>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>
        <p className="archive-motto">Дневник снов и их откликов</p>

        <div
          ref={searchBlockRef}
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '760px',
            margin: '28px auto 0',
          }}
        >
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'grid',
              gap: '12px',
              marginBottom: '22px',
            }}
          >
            <input
              ref={searchInputRef}
              type="text"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по снам, откликам и уточнениям..."
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '14px 16px',
                borderRadius: '14px',
                border: '1px solid rgba(72, 48, 24, 0.16)',
                background: 'rgba(255,255,255,0.16)',
                color: '#2f2218',
                fontSize: '15px',
                lineHeight: '1.5',
                outline: 'none',
              }}
            />

            <div
              style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="submit"
                style={{
                  padding: '10px 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(72, 48, 24, 0.16)',
                  background: 'rgba(255,255,255,0.14)',
                  color: '#2f2218',
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Найти
              </button>

              <button
                type="button"
                onClick={handleReset}
                style={{
                  padding: '10px 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(72, 48, 24, 0.16)',
                  background: 'rgba(255,255,255,0.10)',
                  color: '#2f2218',
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Сбросить поиск
              </button>
            </div>
          </form>

          {error ? (
            <div
              style={{
                borderRadius: '16px',
                border: '1px solid rgba(110, 70, 40, 0.16)',
                background: 'rgba(255,255,255,0.12)',
                padding: '20px 18px',
                color: '#5a2f1f',
                fontSize: '16px',
                lineHeight: '1.8',
                marginBottom: '24px',
              }}
            >
              {error}
            </div>
          ) : null}

          <div
            style={{
              display: 'grid',
              gap: '18px',
              marginBottom: '24px',
            }}
          >
            <div
              style={{
                borderRadius: '16px',
                border: '1px solid rgba(72, 48, 24, 0.14)',
                background: 'rgba(255,255,255,0.12)',
                padding: '18px',
              }}
            >
              <p
                style={{
                  margin: '0 0 10px',
                  fontSize: '13px',
                  lineHeight: '1.5',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'rgba(47, 34, 24, 0.66)',
                }}
              >
                Краткий взгляд на записи
              </p>

              {loading ? (
                <p
                  style={{
                    margin: 0,
                    color: '#2f2218',
                    fontSize: '15px',
                    lineHeight: '1.8',
                  }}
                >
                  Дневник собирает записи...
                </p>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gap: '14px',
                  }}
                >
                  <div
                    style={{
                      color: '#2f2218',
                      fontSize: '15px',
                      lineHeight: '1.8',
                    }}
                  >
                    Снов в дневнике: <strong>{dreams.length}</strong>
                  </div>

                  <div>
                    <p
                      style={{
                        margin: '0 0 8px',
                        color: '#2f2218',
                        fontSize: '15px',
                        lineHeight: '1.7',
                      }}
                    >
                      Частые слова в снах
                    </p>

                    {dreamWords.length > 0 ? (
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          flexWrap: 'wrap',
                        }}
                      >
                        {dreamWords.map((item) => (
                          <span
                            key={`dream-word-${item.word}`}
                            style={{
                              display: 'inline-block',
                              padding: '6px 10px',
                              borderRadius: '999px',
                              border: '1px solid rgba(72, 48, 24, 0.14)',
                              background: 'rgba(255,255,255,0.12)',
                              color: '#2f2218',
                              fontSize: '13px',
                              lineHeight: '1.4',
                            }}
                          >
                            {item.word} · {item.count}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p
                        style={{
                          margin: 0,
                          color: 'rgba(47, 34, 24, 0.72)',
                          fontSize: '14px',
                          lineHeight: '1.7',
                        }}
                      >
                        Пока ещё мало текста для наблюдений.
                      </p>
                    )}
                  </div>

                  <div>
                    <p
                      style={{
                        margin: '0 0 8px',
                        color: '#2f2218',
                        fontSize: '15px',
                        lineHeight: '1.7',
                      }}
                    >
                      Частые слова в откликах
                    </p>

                    {responseWords.length > 0 ? (
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          flexWrap: 'wrap',
                        }}
                      >
                        {responseWords.map((item) => (
                          <span
                            key={`response-word-${item.word}`}
                            style={{
                              display: 'inline-block',
                              padding: '6px 10px',
                              borderRadius: '999px',
                              border: '1px solid rgba(72, 48, 24, 0.14)',
                              background: 'rgba(255,255,255,0.12)',
                              color: '#2f2218',
                              fontSize: '13px',
                              lineHeight: '1.4',
                            }}
                          >
                            {item.word} · {item.count}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p
                        style={{
                          margin: 0,
                          color: 'rgba(47, 34, 24, 0.72)',
                          fontSize: '14px',
                          lineHeight: '1.7',
                        }}
                      >
                        Здесь наблюдения тоже появятся со временем.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {!loading && dreams.length === 0 ? (
              <div
                style={{
                  borderRadius: '16px',
                  border: '1px solid rgba(72, 48, 24, 0.14)',
                  background: 'rgba(255,255,255,0.12)',
                  padding: '20px 18px',
                  color: '#2f2218',
                  fontSize: '16px',
                  lineHeight: '1.8',
                }}
              >
                {emptyText}
              </div>
            ) : null}

            {!loading &&
              dreams.map((dream) => {
                const tags = getDreamTags(dream);

                return (
                  <article
                    key={dream.id}
                    style={{
                      borderRadius: '16px',
                      border: '1px solid rgba(72, 48, 24, 0.14)',
                      background: 'rgba(255,255,255,0.12)',
                      padding: '18px 18px 16px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '14px',
                        flexWrap: 'wrap',
                        marginBottom: '12px',
                      }}
                    >
                      <div
                        style={{
                          color: 'rgba(47, 34, 24, 0.68)',
                          fontSize: '13px',
                          lineHeight: '1.5',
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                        }}
                      >
                        {formatDreamDate(dream.createdAt)}
                      </div>

                      <div
                        style={{
                          color: 'rgba(47, 34, 24, 0.68)',
                          fontSize: '13px',
                          lineHeight: '1.5',
                        }}
                      >
                        {dream.isPublic ? 'Открыт в архиве' : 'Личная запись'}
                      </div>
                    </div>

                    <div
                      style={{
                        marginBottom: '12px',
                      }}
                    >
                      <p
                        style={{
                          margin: '0 0 8px',
                          color: 'rgba(47, 34, 24, 0.66)',
                          fontSize: '13px',
                          lineHeight: '1.5',
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                        }}
                      >
                        Сон
                      </p>

                      <div
                        style={{
                          color: '#2f2218',
                          fontSize: '16px',
                          lineHeight: '1.8',
                          whiteSpace: 'pre-line',
                        }}
                      >
                        {shortenText(dream.dreamText, 360) || 'Текст сна не найден.'}
                      </div>
                    </div>

                    <div
                      style={{
                        marginBottom: '12px',
                      }}
                    >
                      <p
                        style={{
                          margin: '0 0 8px',
                          color: 'rgba(47, 34, 24, 0.66)',
                          fontSize: '13px',
                          lineHeight: '1.5',
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                        }}
                      >
                        Отклик
                      </p>

                      <div
                        style={{
                          color: 'rgba(47, 34, 24, 0.9)',
                          fontSize: '15px',
                          lineHeight: '1.8',
                          whiteSpace: 'pre-line',
                        }}
                      >
                        {shortenText(dream.interpretation, 340) ||
                          'Отклик пока отсутствует.'}
                      </div>
                    </div>

                    {tags.length > 0 ? (
                      <div
                        style={{
                          marginBottom: '12px',
                        }}
                      >
                        <p
                          style={{
                            margin: '0 0 8px',
                            color: 'rgba(47, 34, 24, 0.66)',
                            fontSize: '13px',
                            lineHeight: '1.5',
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                          }}
                        >
                          Теги
                        </p>

                        <div
                          style={{
                            display: 'flex',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          {tags.map((tag) => (
                            <button
                              key={`${dream.id}-tag-${tag}`}
                              type="button"
                              onClick={() => handleTagFilter(tag)}
                              style={{
                                display: 'inline-block',
                                padding: '6px 10px',
                                borderRadius: '999px',
                                border: '1px solid rgba(72, 48, 24, 0.14)',
                                background: 'rgba(255,255,255,0.12)',
                                color: '#2f2218',
                                fontSize: '13px',
                                lineHeight: '1.4',
                                cursor: 'pointer',
                              }}
                            >
                              #{tag}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {Array.isArray(dream.followUps) && dream.followUps.length > 0 ? (
                      <div
                        style={{
                          marginBottom: '12px',
                        }}
                      >
                        <p
                          style={{
                            margin: '0 0 8px',
                            color: 'rgba(47, 34, 24, 0.66)',
                            fontSize: '13px',
                            lineHeight: '1.5',
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                          }}
                        >
                          Продолжение разговора
                        </p>

                        <div
                          style={{
                            display: 'grid',
                            gap: '10px',
                          }}
                        >
                          {dream.followUps.map((item, index) => (
                            <div
                              key={`account-follow-up-${dream.id}-${index}`}
                              style={{
                                padding: '10px 12px',
                                borderRadius: '10px',
                                border: '1px solid rgba(72, 48, 24, 0.12)',
                                background: 'rgba(255,255,255,0.10)',
                              }}
                            >
                              <p
                                style={{
                                  margin: '0 0 6px',
                                  color: '#2f2218',
                                  fontSize: '14px',
                                  lineHeight: '1.7',
                                }}
                              >
                                <strong>Уточнение:</strong>{' '}
                                {item.question || 'Вопрос не указан.'}
                              </p>

                              <p
                                style={{
                                  margin: 0,
                                  color: 'rgba(47, 34, 24, 0.88)',
                                  fontSize: '14px',
                                  lineHeight: '1.75',
                                  whiteSpace: 'pre-line',
                                }}
                              >
                                {item.answer || 'Ответ пока отсутствует.'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                        paddingTop: '10px',
                        borderTop: '1px solid rgba(72, 48, 24, 0.10)',
                      }}
                    >
                      <div
                        style={{
                          color: 'rgba(47, 34, 24, 0.68)',
                          fontSize: '13px',
                          lineHeight: '1.5',
                        }}
                      >
                        {dream.isPublic
                          ? 'Этот сон виден в общем архиве.'
                          : 'Этот сон остаётся только в личном дневнике.'}
                      </div>

                      {dream.isPublic ? (
                        <Link
                          href={`/archive/${dream.id}`}
                          style={{
                            display: 'inline-block',
                            color: '#2f2218',
                            textDecoration: 'none',
                            fontSize: '14px',
                            lineHeight: '1.5',
                            padding: '8px 12px',
                            borderRadius: '999px',
                            border: '1px solid rgba(72, 48, 24, 0.14)',
                            background: 'rgba(255,255,255,0.10)',
                          }}
                        >
                          Открыть страницу сна
                        </Link>
                      ) : null}
                    </div>
                  </article>
                );
              })}
          </div>
        </div>

        <div className="bottom-zone">
          <Link
            href="/"
            className="stamp-button"
            style={{
              textDecoration: 'none',
              display: 'inline-block',
            }}
          >
            Рассказать сон
          </Link>

          <p className="archive-note">
            Когда сны собираются вместе, в них начинает проступать свой узор.
          </p>
        </div>
      </section>
    </main>
  );
}