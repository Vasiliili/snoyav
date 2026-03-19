'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const MAX_FOLLOW_UPS_PER_DREAM = 2;
const MAX_QUESTION_LENGTH = 220;
const TRIAL_HOURS = 24;
const TRIAL_MS = TRIAL_HOURS * 60 * 60 * 1000;

function extractDreamId(data) {
  if (!data || typeof data !== 'object') return '';
  if (data.dreamId) return data.dreamId;
  if (data.id) return data.id;
  if (data?.dream?.id) return data.dream.id;
  if (data?.savedDream?.id) return data.savedDream.id;
  return '';
}

function normalizeFollowUps(followUps) {
  if (!Array.isArray(followUps)) return [];

  return followUps
    .map((f) => ({
      question: f?.question?.trim() || '',
      answer: f?.answer?.trim() || '',
    }))
    .filter((f) => f.question || f.answer)
    .slice(0, MAX_FOLLOW_UPS_PER_DREAM);
}

function extractFollowUpAnswer(data) {
  if (!data) return '';
  if (data.answer) return data.answer;

  if (data.followUp?.answer) return data.followUp.answer;

  if (Array.isArray(data.followUps)) {
    return data.followUps.at(-1)?.answer || '';
  }

  return '';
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

function getTrialStatus() {
  if (typeof window === 'undefined') {
    return {
      isTrialActive: true,
      timeLeft: TRIAL_MS,
      startedAt: null,
    };
  }

  const existing = localStorage.getItem('snoyav_first_visit_at');
  const now = Date.now();

  if (!existing) {
    localStorage.setItem('snoyav_first_visit_at', String(now));
    return {
      isTrialActive: true,
      timeLeft: TRIAL_MS,
      startedAt: now,
    };
  }

  const firstVisitAt = Number(existing);

  if (!Number.isFinite(firstVisitAt)) {
    localStorage.setItem('snoyav_first_visit_at', String(now));
    return {
      isTrialActive: true,
      timeLeft: TRIAL_MS,
      startedAt: now,
    };
  }

  const elapsed = now - firstVisitAt;
  const timeLeft = TRIAL_MS - elapsed;

  return {
    isTrialActive: timeLeft > 0,
    timeLeft: Math.max(0, timeLeft),
    startedAt: firstVisitAt,
  };
}

function splitRevealParts(text) {
  if (!text) return [];

  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function HomePage() {
  const [dream, setDream] = useState('');
  const [publishToArchive, setPublishToArchive] = useState(true);

  const [interpretation, setInterpretation] = useState('');
  const [visibleInterpretation, setVisibleInterpretation] = useState('');
  const [loading, setLoading] = useState(false);
  const [limitReached, setLimitReached] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);

  const [currentDreamId, setCurrentDreamId] = useState('');
  const [followQuestion, setFollowQuestion] = useState('');
  const [followUps, setFollowUps] = useState([]);

  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpError, setFollowUpError] = useState('');

  const [revealingFollowUpIndex, setRevealingFollowUpIndex] = useState(-1);
  const [visibleFollowUpAnswer, setVisibleFollowUpAnswer] = useState('');

  const [isTrialActive, setIsTrialActive] = useState(true);
  const [trialTimeLeft, setTrialTimeLeft] = useState(TRIAL_MS);
  const [trialStartedAt, setTrialStartedAt] = useState(null);
  const [trialReady, setTrialReady] = useState(false);

  const menuRef = useRef(null);
  const revealTimerRef = useRef(null);
  const followUpRevealTimerRef = useRef(null);
  const followUpBlockRef = useRef(null);

  useEffect(() => {
    const updateTrial = () => {
      const status = getTrialStatus();
      setIsTrialActive(status.isTrialActive);
      setTrialTimeLeft(status.timeLeft);
      setTrialStartedAt(status.startedAt);
      setTrialReady(true);
    };

    updateTrial();

    const timer = setInterval(updateTrial, 60 * 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isTrialActive) {
      setPublishToArchive(true);
    }
  }, [isTrialActive]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () =>
      document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!interpretation || loading || limitReached) {
      setVisibleInterpretation('');
      return;
    }

    const parts = splitRevealParts(interpretation);

    if (!parts.length) {
      setVisibleInterpretation(interpretation);
      return;
    }

    let i = 1;
    setVisibleInterpretation(parts[0]);

    if (revealTimerRef.current) {
      clearInterval(revealTimerRef.current);
    }

    if (parts.length === 1) {
      return;
    }

    revealTimerRef.current = setInterval(() => {
      i += 1;
      setVisibleInterpretation(parts.slice(0, i).join('\n\n'));

      if (i >= parts.length) {
        clearInterval(revealTimerRef.current);
      }
    }, 900);

    return () => {
      if (revealTimerRef.current) {
        clearInterval(revealTimerRef.current);
      }
    };
  }, [interpretation, loading, limitReached]);

  useEffect(() => {
    if (revealingFollowUpIndex < 0) {
      setVisibleFollowUpAnswer('');
      return;
    }

    const current = followUps[revealingFollowUpIndex];
    const answer = current?.answer || '';

    if (!answer) {
      setVisibleFollowUpAnswer('');
      return;
    }

    const parts = splitRevealParts(answer);

    if (!parts.length) {
      setVisibleFollowUpAnswer(answer);
      return;
    }

    let i = 1;
    setVisibleFollowUpAnswer(parts[0]);

    if (followUpRevealTimerRef.current) {
      clearInterval(followUpRevealTimerRef.current);
    }

    if (parts.length === 1) {
      return;
    }

    followUpRevealTimerRef.current = setInterval(() => {
      i += 1;
      setVisibleFollowUpAnswer(parts.slice(0, i).join('\n\n'));

      if (i >= parts.length) {
        clearInterval(followUpRevealTimerRef.current);
      }
    }, 900);

    return () => {
      if (followUpRevealTimerRef.current) {
        clearInterval(followUpRevealTimerRef.current);
      }
    };
  }, [followUps, revealingFollowUpIndex]);

  function reset() {
    setInterpretation('');
    setVisibleInterpretation('');
    setLimitReached(false);
    setCurrentDreamId('');
    setFollowUps([]);
    setFollowQuestion('');
    setFollowUpError('');
    setRevealingFollowUpIndex(-1);
    setVisibleFollowUpAnswer('');
  }

  async function handleInterpret() {
    if (!dream.trim() || loading || !trialReady || !trialStartedAt) return;

    setLoading(true);
    reset();

    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dreamText: dream,
          publishToArchive: isTrialActive ? publishToArchive : true,
          trialStartedAt,
        }),
      });

      const data = await res.json();

      if (data.limitReached) {
        setLimitReached(true);
        return;
      }

      if (!res.ok) {
        setInterpretation(
          data.error || 'Не удалось получить ответ. Попробуйте ещё раз.'
        );
        return;
      }

      setInterpretation(data.interpretation || '');
      setCurrentDreamId(extractDreamId(data));
      setFollowUps(normalizeFollowUps(data.followUps));
      setRevealingFollowUpIndex(-1);
      setVisibleFollowUpAnswer('');
    } catch {
      setInterpretation('Не удалось получить ответ. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  }

  async function handleFollowUpSubmit() {
    if (!isTrialActive) return;
    if (!currentDreamId) return;
    if (!followQuestion.trim()) return;
    if (followQuestion.trim().length > MAX_QUESTION_LENGTH) {
      setFollowUpError(
        `Вопрос должен быть короче ${MAX_QUESTION_LENGTH} символов.`
      );
      return;
    }

    setFollowUpLoading(true);
    setFollowUpError('');

    try {
      const res = await fetch('/api/follow-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dreamId: currentDreamId,
          question: followQuestion,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFollowUpError(data.error || 'Не удалось получить ответ.');
        return;
      }

      const answer = extractFollowUpAnswer(data);
      const nextFollowUps = normalizeFollowUps([
        ...followUps,
        { question: followQuestion, answer },
      ]);

      setFollowUps(nextFollowUps);
      setRevealingFollowUpIndex(nextFollowUps.length - 1);
      setVisibleFollowUpAnswer('');
      setFollowQuestion('');

      requestAnimationFrame(() => {
        followUpBlockRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      });
    } catch {
      setFollowUpError('Не удалось получить ответ.');
    } finally {
      setFollowUpLoading(false);
    }
  }

  const canAskMore =
    isTrialActive && followUps.length < MAX_FOLLOW_UPS_PER_DREAM;

  return (
    <main className="archive-page">
      <section className="archive-sheet">
        <div className="menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="menu-dots"
            aria-label="Меню"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
            <span />
          </button>

          {menuOpen && (
            <div className="archive-menu">
              <Link
                href={isTrialActive ? '/account' : '/pricing'}
                className="archive-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                {isTrialActive ? 'Личный кабинет' : 'Полная версия'}
              </Link>

              <Link
                href="/about"
                className="archive-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                О проекте
              </Link>

              <Link
                href="/how"
                className="archive-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                Как это работает
              </Link>

              <Link
                href="/archive"
                className="archive-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                Архив снов
              </Link>

              <Link
                href="/pricing"
                className="archive-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                Тарифы
              </Link>

              <Link
                href="/contacts"
                className="archive-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                Контакты
              </Link>
            </div>
          )}
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>
        <p className="archive-motto">Сон — скрытая часть души.</p>
        <p className="archive-invite">Расскажите свой сон.</p>

        {trialReady && (
          <div
            style={{
              maxWidth: '620px',
              margin: '0 auto 18px',
              padding: '12px 16px',
              borderRadius: '14px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.12)',
              color: '#2f2218',
              textAlign: 'center',
              lineHeight: '1.7',
              fontSize: '15px',
            }}
          >
            {isTrialActive ? (
              <p style={{ margin: 0 }}>
                Сейчас вам доступна полная версия. Ещё{' '}
                {formatTimeLeft(trialTimeLeft)} можно задавать уточнения,
                выбирать публикацию сна и пользоваться всеми возможностями без
                спешки.
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                Сейчас действует базовый режим: до трёх снов в сутки, без
                уточнений и без выбора публикации. Новые сны сохраняются в общем
                архиве автоматически.
              </p>
            )}
          </div>
        )}

        <div className="dream-frame">
          <textarea
            className="dream-input"
            placeholder="Расскажите свой сон…"
            value={dream}
            onChange={(e) => setDream(e.target.value)}
          />

          {dream.trim() && !limitReached && isTrialActive && (
            <>
              <p className="dream-hint">
                Детали, чувства и послевкусие сна помогают услышать его точнее.
              </p>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  marginTop: '14px',
                  fontSize: '15px',
                  lineHeight: '1.5',
                  color: '#2f2218',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={publishToArchive}
                  onChange={(e) => setPublishToArchive(e.target.checked)}
                  style={{
                    width: '16px',
                    height: '16px',
                    accentColor: '#5b4027',
                    cursor: 'pointer',
                  }}
                />
                Оставить этот сон в общем архиве
              </label>
            </>
          )}

          {dream.trim() && !limitReached && !isTrialActive && (
            <p
              className="dream-hint"
              style={{
                maxWidth: '620px',
                margin: '14px auto 0',
                textAlign: 'center',
              }}
            >
              В базовом режиме новые сны бережно сохраняются в общем архиве
              автоматически.
            </p>
          )}

          {(loading || interpretation || limitReached) && (
            <div className="interpretation-block">
              <div className="interpretation-separator" />

              {loading ? (
                <div className="interpretation-text">
                  Слова ещё складываются...
                </div>
              ) : limitReached ? (
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    maxWidth: '620px',
                    margin: '0 auto',
                    textAlign: 'center',
                    lineHeight: '1.8',
                    color: '#2f2218',
                    fontSize: '17px',
                  }}
                >
                  <p style={{ margin: '0 0 14px' }}>
                    Сегодня уже было три разговора со сном.
                  </p>

                  <p style={{ margin: '0 0 14px' }}>
                    Новый можно будет начать завтра.
                  </p>

                  <p style={{ margin: '0 0 14px' }}>
                    Но сны могут рассказать больше, если собирать их вместе.
                  </p>

                  <p style={{ margin: '0 0 14px' }}>
                    В личном дневнике записи не теряются утром, а складываются в
                    живую историю, к которой можно возвращаться.
                  </p>

                  <p style={{ margin: '0 0 14px' }}>
                    Там можно хранить свои сны, замечать повторяющиеся образы и
                    видеть, как со временем меняется их узор.
                  </p>

                  <p style={{ margin: '0 0 14px' }}>
                    Все записи остаются анонимными и доступны только вам.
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
                    Начать вести дневник
                  </Link>
                </div>
              ) : (
                <div
                  className="interpretation-text-wrap"
                  style={{ minHeight: '120px' }}
                >
                  <div className="interpretation-text ghost-text">
                    {interpretation}
                  </div>

                  <div className="interpretation-text live-text">
                    {visibleInterpretation.split('\n').map((line, index) => (
                      <span key={index}>{line}</span>
                    ))}
                  </div>
                </div>
              )}

              {interpretation && !limitReached && isTrialActive && (
                <div
                  ref={followUpBlockRef}
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    maxWidth: '620px',
                    margin: '26px auto 0',
                    padding: '16px 18px',
                    borderRadius: '12px',
                    border: '1px solid rgba(72, 48, 24, 0.18)',
                    background: 'rgba(255,255,255,0.14)',
                    textAlign: 'left',
                  }}
                >
                  <p
                    style={{
                      margin: '0 0 8px',
                      fontSize: '14px',
                      lineHeight: '1.5',
                      color: 'rgba(47, 34, 24, 0.72)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    Продолжение разговора
                  </p>

                  <p
                    style={{
                      margin: '0 0 14px',
                      fontSize: '15px',
                      lineHeight: '1.7',
                      color: '#2f2218',
                    }}
                  >
                    Если хочется уточнить смысл, можно задать до двух коротких
                    вопросов по этому свежему сну.
                  </p>

                  {followUps.map((f, i) => {
                    const isRevealing = i === revealingFollowUpIndex;
                    const shownAnswer = isRevealing
                      ? visibleFollowUpAnswer
                      : f.answer;

                    return (
                      <div
                        key={i}
                        style={{
                          marginBottom: '12px',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: 'rgba(255,255,255,0.10)',
                          border: '1px solid rgba(72, 48, 24, 0.14)',
                        }}
                      >
                        <p
                          style={{
                            margin: '0 0 6px',
                            fontSize: '14px',
                            lineHeight: '1.65',
                            color: '#2f2218',
                          }}
                        >
                          <strong>Уточнение:</strong> {f.question}
                        </p>

                        <div
                          style={{
                            position: 'relative',
                            minHeight: '24px',
                          }}
                        >
                          {isRevealing ? (
                            <>
                              <div
                                style={{
                                  margin: 0,
                                  fontSize: '14px',
                                  lineHeight: '1.7',
                                  color: 'rgba(47, 34, 24, 0.18)',
                                  whiteSpace: 'pre-line',
                                  userSelect: 'none',
                                }}
                              >
                                {f.answer}
                              </div>

                              <div
                                style={{
                                  position: 'absolute',
                                  inset: 0,
                                  fontSize: '14px',
                                  lineHeight: '1.7',
                                  color: 'rgba(47, 34, 24, 0.88)',
                                  whiteSpace: 'pre-line',
                                }}
                              >
                                {shownAnswer}
                              </div>
                            </>
                          ) : (
                            <p
                              style={{
                                margin: 0,
                                fontSize: '14px',
                                lineHeight: '1.7',
                                color: 'rgba(47, 34, 24, 0.88)',
                                whiteSpace: 'pre-line',
                              }}
                            >
                              {shownAnswer}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {followUpError ? (
                    <div
                      style={{
                        marginBottom: canAskMore ? '12px' : '0',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid rgba(110, 70, 40, 0.20)',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#5a2f1f',
                        fontSize: '14px',
                        lineHeight: '1.7',
                      }}
                    >
                      {followUpError}
                    </div>
                  ) : null}

                  {canAskMore ? (
                    <>
                      <textarea
                        value={followQuestion}
                        onChange={(e) => setFollowQuestion(e.target.value)}
                        placeholder="Уточните, что показалось важным…"
                        maxLength={MAX_QUESTION_LENGTH}
                        rows={3}
                        style={{
                          width: '100%',
                          resize: 'vertical',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: '1px solid rgba(72, 48, 24, 0.18)',
                          background: 'rgba(255,255,255,0.12)',
                          color: '#2f2218',
                          fontSize: '15px',
                          lineHeight: '1.6',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />

                      <div
                        style={{
                          marginTop: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: '13px',
                            lineHeight: '1.6',
                            color: 'rgba(47, 34, 24, 0.72)',
                          }}
                        >
                          Осталось уточнений:{' '}
                          {MAX_FOLLOW_UPS_PER_DREAM - followUps.length}
                        </p>

                        <button
                          type="button"
                          onClick={handleFollowUpSubmit}
                          disabled={followUpLoading}
                          style={{
                            padding: '10px 14px',
                            borderRadius: '999px',
                            border: '1px solid rgba(72, 48, 24, 0.18)',
                            background: 'rgba(255,255,255,0.14)',
                            color: '#2f2218',
                            fontSize: '14px',
                            cursor: followUpLoading ? 'default' : 'pointer',
                            opacity: followUpLoading ? 0.7 : 1,
                          }}
                        >
                          {followUpLoading
                            ? 'Слова складываются...'
                            : 'Продолжить разговор'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <p
                      style={{
                        margin: 0,
                        fontSize: '14px',
                        lineHeight: '1.7',
                        color: 'rgba(47, 34, 24, 0.76)',
                      }}
                    >
                      Для этого сна уже использованы оба уточнения.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bottom-zone">
          <button
            className="stamp-button"
            onClick={handleInterpret}
            disabled={!dream.trim() || loading || !trialReady || !trialStartedAt}
          >
            {loading ? 'Слушаю...' : 'Рассказать'}
          </button>

          <p className="archive-note">
            Каждый рассказанный сон может стать началом вашей собственной
            истории снов.
          </p>
        </div>
      </section>
    </main>
  );
}