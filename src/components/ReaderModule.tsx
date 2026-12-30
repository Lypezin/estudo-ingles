import { useMemo, useState } from 'react';
import { Upload, Volume2, Plus, BookOpen, ExternalLink, CheckCircle2, Save } from 'lucide-react';
import type { AppState, DeckName, SRSCard } from '../types';
import { SAMPLE_READINGS } from '../data/readerLibrary';
import { ALL_DECKS } from '../data/starterDecks';
import { isCardMastered } from '../lib/fsrs';
import { lookupEnglishWord, parseSrtContent, speakEnglish, type WordLookupResult } from '../lib/utils';

interface Props {
  state: AppState;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
  onAddWordsRead: (count: number) => void;
  onSaveText: (title: string, level: string, content: string) => void;
  onNotify: (msg: string) => void;
}

export function ReaderModule({ state, onAddCard, onAddWordsRead, onSaveText, onNotify }: Props) {
  const [title, setTitle] = useState(SAMPLE_READINGS[0].title);
  const [level, setLevel] = useState<string>(SAMPLE_READINGS[0].level);
  const [text, setText] = useState(SAMPLE_READINGS[0].content);
  const [editMode, setEditMode] = useState(false);

  // Palavra selecionada + contexto
  const [selectedWord, setSelectedWord] = useState<string>('');
  const [selectedSentence, setSelectedSentence] = useState<string>('');
  const [lookup, setLookup] = useState<WordLookupResult | null>(null);
  const [loadingLookup, setLoadingLookup] = useState(false);

  // Campos editáveis para envio 1-clique ao Anki
  const [cardTerm, setCardTerm] = useState('');
  const [cardMeaning, setCardMeaning] = useState('');
  const [cardDeck, setCardDeck] = useState<DeckName>('Minhas Minerações');

  // Mapa de palavras já conhecidas/aprendendo no Anki Próprio (estilo LingQ!)
  const vocabStatusMap = useMemo(() => {
    const map = new Map<string, 'known' | 'learning'>();
    for (const c of state.cards) {
      const status = isCardMastered(c) ? 'known' : 'learning';
      const tokens = c.term.toLowerCase().match(/[a-z']+/g) || [];
      // Só marca palavras únicas ou primeira palavra se termo curto de 1 palavra
      if (tokens.length === 1 && tokens[0].length >= 3) {
        if (map.get(tokens[0]) !== 'known') map.set(tokens[0], status);
      }
    }
    return map;
  }, [state.cards]);

  const wordCount = useMemo(() => (text.match(/[A-Za-z']+/g) || []).length, [text]);

  const extractSentenceAt = (fullText: string, charIndex: number): string => {
    const before = fullText.slice(0, charIndex);
    const after = fullText.slice(charIndex);
    const startMatch = Math.max(before.lastIndexOf('\n'), before.lastIndexOf('. '), before.lastIndexOf('! '), before.lastIndexOf('? '));
    const start = startMatch === -1 ? 0 : startMatch + 1;
    const endRel = after.search(/[.!?\n]/);
    const end = endRel === -1 ? fullText.length : charIndex + endRel + 1;
    return fullText.slice(start, end).trim().replace(/\s+/g, ' ');
  };

  const handleWordClick = async (raw: string, charIndex: number) => {
    const clean = raw.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');
    if (!clean) return;
    const sentence = extractSentenceAt(text, charIndex);
    setSelectedWord(clean);
    setSelectedSentence(sentence);
    setCardTerm(clean.toLowerCase());
    setCardMeaning('');
    setLoadingLookup(true);
    setLookup(null);

    try {
      const res = await lookupEnglishWord(clean);
      setLookup(res);
      setCardMeaning(res.translationPt || res.definitionEn || '');
    } finally {
      setLoadingLookup(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const isSrt = file.name.toLowerCase().endsWith('.srt') || /\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(raw);
    const parsed = isSrt ? parseSrtContent(raw).join('\n') : raw;
    setTitle(file.name.replace(/\.(srt|txt)$/i, ''));
    setLevel(isSrt ? 'Legenda .SRT' : 'Texto');
    setText(parsed);
    setEditMode(false);
    e.target.value = '';
    onNotify(isSrt ? 'Legenda .srt limpa e carregada! Clique em qualquer palavra para minerar.' : 'Texto carregado no Leitor!');
  };

  // Tokeniza preservando pontuação e quebras de linha + índice exato
  const tokens = useMemo(() => {
    const out: { text: string; isWord: boolean; idx: number }[] = [];
    const re = /([A-Za-z]+(?:'[A-Za-z]+)?|[^A-Za-z]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      out.push({ text: m[0], isWord: /^[A-Za-z]/.test(m[0]), idx: m.index });
    }
    return out;
  }, [text]);

  const sendToAnki = () => {
    if (!cardTerm.trim() || !cardMeaning.trim()) {
      onNotify('Preencha o significado antes de enviar ao Anki.');
      return;
    }
    onAddCard({
      deck: cardDeck,
      term: cardTerm,
      context: selectedSentence,
      meaning: cardMeaning,
      source: level.includes('SRT') ? 'Legenda' : 'Mineração'
    });
  };

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">LEITURA ATIVA &amp; MINERAÇÃO EM 1 CLIQUE</span>
          <h1 className="page-title">Leitor Interativo</h1>
          <p className="page-desc">
            Escolha um texto graduado (A1→C1), cole um artigo ou importe uma legenda <code>.srt</code>. <b>Clique em qualquer palavra</b> para ver o sentido e enviá-la direto para o seu Anki.
          </p>
        </div>
        <div className="row-gap">
          <label className="btn btn-accent btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Importar .SRT / .TXT
            <input type="file" accept=".srt,.txt" hidden onChange={handleFileUpload} />
          </label>
          <button className="btn btn-soft btn-sm" onClick={() => setEditMode((m) => !m)}>
            {editMode ? '📖 Modo Leitura' : '✏️ Colar novo texto'}
          </button>
        </div>
      </div>

      {/* BARRA DE BIBLIOTECA */}
      <div className="card" style={{ padding: 16 }}>
        <div className="row-gap">
          {SAMPLE_READINGS.map((s) => (
            <button
              key={s.id}
              className={`chip ${title === s.title ? 'active' : ''}`}
              onClick={() => {
                setTitle(s.title);
                setLevel(s.level);
                setText(s.content);
                setEditMode(false);
                setSelectedWord('');
              }}
            >
              {s.level} · {s.category}
            </button>
          ))}
          {state.savedTexts.map((st) => (
            <button
              key={st.id}
              className={`chip ${title === st.title ? 'active' : ''}`}
              onClick={() => {
                setTitle(st.title);
                setLevel(st.level);
                setText(st.content);
                setEditMode(false);
              }}
            >
              ★ {st.title.slice(0, 22)}
            </button>
          ))}
        </div>
      </div>

      <div className="reader-layout">
        {/* ÁREA DE LEITURA */}
        <article className="card">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <div>
              <span className="badge b-text">{level}</span>{' '}
              <span className="badge b-neutral">{wordCount} palavras</span>
            </div>
            <div className="row-gap">
              {!editMode && (
                <button className="btn btn-ok btn-sm" onClick={() => onAddWordsRead(wordCount)}>
                  <CheckCircle2 size={14} /> Concluí esta leitura (+{wordCount} pal.)
                </button>
              )}
              {editMode && (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    onSaveText(title || 'Texto personalizado', level || 'B1', text);
                    setEditMode(false);
                  }}
                >
                  <Save size={14} /> Salvar e Ler
                </button>
              )}
            </div>
          </div>

          {editMode ? (
            <div>
              <div className="field">
                <label>Título do texto ou filme</label>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="field">
                <label>Cole o texto em inglês (ou conteúdo de uma legenda .srt)</label>
                <textarea
                  className="textarea"
                  rows={12}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Cole aqui qualquer artigo, diálogo de RPG ou legenda em inglês..."
                />
              </div>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: 24, marginBottom: 12 }}>{title}</h3>
              <div className="reader-prose">
                {tokens.map((tk, i) => {
                  if (!tk.isWord) return <span key={i}>{tk.text}</span>;
                  const low = tk.text.toLowerCase();
                  const status = vocabStatusMap.get(low);
                  const isSel = selectedWord.toLowerCase() === low;
                  return (
                    <span
                      key={i}
                      className={`r-word ${isSel ? 'selected' : status || ''}`}
                      onClick={() => handleWordClick(tk.text, tk.idx)}
                    >
                      {tk.text}
                    </span>
                  );
                })}
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 18 }}>
                Legenda visual: <span className="r-word learning">sublinhado âmbar</span> = já está no seu Anki (aprendendo) ·{' '}
                <span className="r-word known">sublinhado verde</span> = palavra dominada (14+ dias).
              </p>
            </div>
          )}
        </article>

        {/* PAINEL LATERAL DE INSPEÇÃO + ENVIO 1-CLIQUE PRO ANKI */}
        <aside className="card" style={{ position: 'sticky', top: 20 }}>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <h3 style={{ fontSize: 19 }}>Inspetor de Palavra</h3>
            <BookOpen size={18} color="var(--brand)" />
          </div>

          {!selectedWord ? (
            <div className="card-soft" style={{ color: 'var(--ink-soft)', fontSize: 14 }}>
              Clique em qualquer palavra do texto ao lado para:
              <ul style={{ paddingLeft: 18, margin: '8px 0 0' }}>
                <li>Ver tradução + definição em inglês</li>
                <li>Ouvir a pronúncia da palavra e da frase</li>
                <li>Capturar a frase inteira de contexto</li>
                <li>Criar cartão FSRS no seu Anki Próprio com 1 clique</li>
              </ul>
            </div>
          ) : (
            <div>
              <div className="row-between" style={{ marginBottom: 8 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--brand-ink)' }}>
                    {selectedWord}
                  </div>
                  {lookup?.phonetic && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--ink-muted)' }}>
                      {lookup.phonetic} {lookup.partOfSpeech ? `· ${lookup.partOfSpeech}` : ''}
                    </span>
                  )}
                </div>
                <div className="row-gap">
                  <button className="btn btn-soft btn-sm" onClick={() => speakEnglish(selectedWord)} title="Ouvir palavra">
                    <Volume2 size={14} /> Palavra
                  </button>
                  <button className="btn btn-soft btn-sm" onClick={() => speakEnglish(selectedSentence)} title="Ouvir frase inteira">
                    <Volume2 size={14} /> Frase
                  </button>
                </div>
              </div>

              {loadingLookup ? (
                <p style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>Consultando dicionário…</p>
              ) : (
                lookup?.definitionEn && (
                  <div className="card-soft" style={{ fontSize: 13.5, marginBottom: 12 }}>
                    <b>Definição EN:</b> {lookup.definitionEn}
                  </div>
                )
              )}

              <div className="card-soft" style={{ fontSize: 13.5, fontStyle: 'italic', marginBottom: 12 }}>
                “{selectedSentence}”
              </div>

              <div className="field">
                <label>Expressão para o cartão (pode editar para salvar um bloco ex: "run out of")</label>
                <input className="input" value={cardTerm} onChange={(e) => setCardTerm(e.target.value)} />
              </div>
              <div className="field">
                <label>Significado em português</label>
                <input
                  className="input"
                  value={cardMeaning}
                  onChange={(e) => setCardMeaning(e.target.value)}
                  placeholder="Digite ou ajuste o significado..."
                />
              </div>
              <div className="field">
                <label>Salvar em qual baralho?</label>
                <select className="select" value={cardDeck} onChange={(e) => setCardDeck(e.target.value as DeckName)}>
                  {ALL_DECKS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="row-gap">
                <button className="btn btn-primary" style={{ flex: 1 }} disabled={loadingLookup} onClick={sendToAnki}>
                  <Plus size={15} /> {loadingLookup ? 'Buscando tradução…' : 'Enviar pro Anki FSRS'}
                </button>
                <a
                  href={`https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(selectedWord.toLowerCase())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-soft btn-sm"
                >
                  <ExternalLink size={14} /> Cambridge
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
