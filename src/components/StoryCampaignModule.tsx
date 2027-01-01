import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Compass, Plus, Volume2, ArrowRight } from 'lucide-react';
import type { AppState, DeckName, SRSCard } from '../types';
import { STORY_CAMPAIGN } from '../data/storyCampaign';
import { shuffleOptionsWithAnswer, speakEnglish } from '../lib/utils';

interface Props {
  state: AppState;
  initialChapterId?: string;
  onRecordStoryChapter: (chapterId: string, payload: { paragraphIndex?: number; choiceId?: string; completed?: boolean }) => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
}

export function StoryCampaignModule({ state, initialChapterId, onRecordStoryChapter, onAddCard }: Props) {
  const storyProg = state.storyProgress || {};
  const completedCount = STORY_CAMPAIGN.filter((ch) => storyProg[ch.id]?.completed).length;
  const firstUnread = STORY_CAMPAIGN.find((ch) => !storyProg[ch.id]?.completed) || STORY_CAMPAIGN[0];

  const [selectedId, setSelectedId] = useState<string>(initialChapterId || firstUnread.id);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [isReadingAloud, setIsReadingAloud] = useState(false);

  useEffect(() => {
    window.speechSynthesis?.cancel();
    setIsReadingAloud(false);
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, [selectedId]);

  useEffect(() => {
    if (initialChapterId) setSelectedId(initialChapterId);
  }, [initialChapterId]);

  const chapter = useMemo(
    () => STORY_CAMPAIGN.find((c) => c.id === selectedId) || STORY_CAMPAIGN[0],
    [selectedId]
  );

  const chapterState = storyProg[chapter.id];
  const savedParagraphIdx = chapterState?.paragraphIndex ?? 0;

  const audioRate = state.settings.audioRate;
  const audioVoice = state.settings.audioVoiceName;

  const allQuestionsAnswered = chapter.questions.every((_, qi) => quizAnswers[`${chapter.id}:${qi}`] !== undefined);
  const nextChapter = STORY_CAMPAIGN.find((c) => c.chapterNum === chapter.chapterNum + 1) || null;

  return (
    <div>
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div>
            <h2 style={{ fontSize: 22 }}>The Shattered Meridian</h2>
            <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
              História original em 12 capítulos progressivos (A1 → C1): acompanhe Clara, Tomás e Marco ao longo do ano retomando exatamente de onde parou.
            </p>
          </div>
          <span className="badge b-ok">{completedCount}/{STORY_CAMPAIGN.length} concluídos</span>
        </div>

        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          {STORY_CAMPAIGN.map((ch) => {
            const done = !!storyProg[ch.id]?.completed;
            return (
              <button
                key={ch.id}
                className={`chip ${chapter.id === ch.id ? 'active' : ''}`}
                style={{ borderColor: done ? 'var(--ok)' : undefined }}
                onClick={() => setSelectedId(ch.id)}
              >
                {done ? '✓ ' : ''}Cap. {ch.chapterNum} ({ch.level})
              </button>
            );
          })}
        </div>
      </div>

      <article className="card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div>
            <span className="badge b-text" style={{ marginRight: 6 }}>{chapter.level}</span>
            <span className="badge b-neutral">Mês {chapter.month}</span>
            <h3 style={{ fontSize: 22, marginTop: 6 }}>{chapter.title}</h3>
          </div>
          <button
            className={`btn btn-sm ${isReadingAloud ? 'btn-accent' : 'btn-soft'}`}
            onClick={() => {
              if (isReadingAloud) {
                window.speechSynthesis?.cancel();
                setIsReadingAloud(false);
                return;
              }
              if (!('speechSynthesis' in window)) return;
              window.speechSynthesis.cancel();
              const utt = new SpeechSynthesisUtterance(chapter.paragraphs.join(' '));
              utt.lang = 'en-US';
              utt.rate = audioRate;
              if (audioVoice) {
                const v = window.speechSynthesis.getVoices().find((item) => item.name === audioVoice);
                if (v) utt.voice = v;
              }
              utt.onend = () => setIsReadingAloud(false);
              utt.onerror = () => setIsReadingAloud(false);
              setIsReadingAloud(true);
              window.speechSynthesis.speak(utt);
            }}
          >
            <Volume2 size={14} /> {isReadingAloud ? 'Parar narração' : 'Ouvir capítulo'}
          </button>
        </div>

        {chapter.recapFromPrev && (
          <div className="card-soft" style={{ marginBottom: 12, fontSize: 13.5, color: 'var(--ink-soft)' }}>
            <Compass size={13} style={{ verticalAlign: 'middle', marginRight: 6, color: 'var(--brand)' }} />
            <b>Resumo anterior:</b> {chapter.recapFromPrev}
          </div>
        )}

        {/* VOCABULÁRIO INTRODUTÓRIO */}
        <div style={{ marginBottom: 14 }}>
          <div className="kpi-label" style={{ marginBottom: 6 }}>VOCABULÁRIO-CHAVE DO CAPÍTULO (CLIQUE PARA ENVIAR AO ANKI)</div>
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            {chapter.introVocab.map((v, i) => (
              <button
                key={i}
                className="btn btn-soft btn-sm"
                onClick={() =>
                  onAddCard({
                    deck: 'Alta Frequência B1→C1',
                    term: v.term,
                    context: chapter.paragraphs[0],
                    meaning: v.pt,
                    source: 'Texto'
                  })
                }
              >
                <Plus size={12} /> <b>{v.term}</b>: {v.pt}
              </button>
            ))}
          </div>
        </div>

        {/* PARÁGRAFOS LIMPOS COM MARCADOR DISCRETO DE POSIÇÃO */}
        <div className="flat-list" style={{ marginBottom: 18 }}>
          {chapter.paragraphs.map((p, pi) => {
            const isBookmarked = savedParagraphIdx === pi;
            return (
              <div
                key={pi}
                className="flat-list-row"
                style={{
                  padding: '14px 12px',
                  borderLeft: isBookmarked ? '3px solid var(--accent)' : '3px solid transparent',
                  background: isBookmarked ? 'var(--accent-soft)' : 'transparent',
                  borderRadius: '0 var(--radius-sm) var(--radius-sm) 0'
                }}
              >
                <p
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-display)',
                    fontSize: (state.settings.fontScale || 17) + 1,
                    lineHeight: 1.78,
                    maxWidth: '68ch'
                  }}
                >
                  {p}
                </p>
                <div className="row-between" style={{ marginTop: 8 }}>
                  <span style={{ fontSize: 11.5, color: isBookmarked ? 'var(--accent-ink)' : 'var(--ink-muted)' }}>
                    §{pi + 1}{isBookmarked ? ' · Marcador salvo' : ''}
                  </span>
                  <div className="row-gap" style={{ gap: 4 }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 7px', fontSize: 12 }}
                      onClick={() => speakEnglish(p, audioRate, audioVoice)}
                    >
                      <Volume2 size={12} /> Ouvir
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 7px', fontSize: 12 }}
                      onClick={() => onRecordStoryChapter(chapter.id, { paragraphIndex: pi })}
                    >
                      <BookOpen size={12} /> {isBookmarked ? 'Posição atual' : 'Marcar posição'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ESCOLHA NARRATIVA OPCIONAL */}
        {chapter.choices && chapter.choicePrompt && (
          <div className="card-soft" style={{ marginBottom: 16, borderColor: 'var(--brand)' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{chapter.choicePrompt}</div>
            <div className="grid-even">
              {chapter.choices.map((ch) => {
                const selected = chapterState?.choiceId === ch.id;
                return (
                  <button
                    key={ch.id}
                    className={`quiz-opt ${selected ? 'correct' : ''}`}
                    style={{ marginTop: 0 }}
                    onClick={() => onRecordStoryChapter(chapter.id, { choiceId: ch.id })}
                  >
                    <strong>{ch.label}</strong>
                    {selected && (
                      <div style={{ fontSize: 12.5, marginTop: 4, fontWeight: 400 }}>{ch.outcomeNote}</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PERGUNTAS DE COMPREENSÃO */}
        <div style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
          <strong style={{ fontSize: 15 }}>Verificação de Compreensão do Capítulo</strong>
          {chapter.questions.map((q, qi) => {
            const key = `${chapter.id}:${qi}`;
            const sh = shuffleOptionsWithAnswer(q.options, q.correctIndex, key);
            const picked = quizAnswers[key];
            const answered = picked !== undefined;
            return (
              <div key={key} className="quiz-q" style={{ marginTop: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 6 }}>
                  {qi + 1}. {q.prompt}
                </div>
                {sh.options.map((opt, oi) => {
                  let cls = '';
                  if (answered) {
                    if (oi === sh.correctIndex) cls = 'correct';
                    else if (oi === picked) cls = 'wrong';
                  }
                  return (
                    <button
                      key={oi}
                      className={`quiz-opt ${cls}`}
                      disabled={answered}
                      onClick={() => setQuizAnswers((prev) => ({ ...prev, [key]: oi }))}
                    >
                      {opt}
                    </button>
                  );
                })}
                {answered && (
                  <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 6 }}>
                    <b>{picked === sh.correctIndex ? 'Correto:' : 'Explicação:'}</b> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* RESUMO E CONCLUSÃO */}
        <div className="row-between" style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 13, color: 'var(--ink-soft)', maxWidth: 520 }}>
            <b>Resumo do capítulo:</b> {chapter.summaryPt}
          </div>
          <div className="row-gap">
            <button
              className={`btn btn-sm ${chapterState?.completed ? 'btn-soft' : 'btn-ok'}`}
              disabled={!allQuestionsAnswered || Boolean(chapterState?.completed)}
              onClick={() =>
                onRecordStoryChapter(chapter.id, {
                  paragraphIndex: chapter.paragraphs.length - 1,
                  completed: true
                })
              }
              title={
                !allQuestionsAnswered
                  ? 'Responda às perguntas de compreensão para validar o capítulo'
                  : 'Concluir capítulo'
              }
            >
              <CheckCircle2 size={14} /> {chapterState?.completed ? 'Capítulo concluído' : 'Concluir capítulo'}
            </button>
            {nextChapter && (
              <button className="btn btn-primary btn-sm" onClick={() => setSelectedId(nextChapter.id)}>
                Próximo: Cap. {nextChapter.chapterNum} <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
