import { useState } from 'react';
import { BookOpen, Film, PlaySquare, Compass, BookMarked, Headphones } from 'lucide-react';
import type {
  AppState,
  CefrLevel,
  DeckName,
  ErrorCause,
  ImmersionRecord,
  LexiconStatus,
  ListeningHistoryEntry,
  ReadingHistoryEntry,
  SRSCard,
  SubtitleHistoryEntry
} from '../types';
import { LISTENING_ACTIVITIES } from '../data/listeningLab';
import { ReaderModule } from './ReaderModule';
import { SubtitleTrainer } from './SubtitleTrainer';
import { ListeningLabModule } from './ListeningLabModule';
import { MediaPlayerModule } from './MediaPlayerModule';
import { MyImmersionModule } from './MyImmersionModule';
import { ImmersionGuide } from './ImmersionGuide';
import { StoryCampaignModule } from './StoryCampaignModule';

export type ImmersionSubView = 'reader' | 'story' | 'listening' | 'subtitles' | 'media' | 'library';

interface Props {
  state: AppState;
  currentLevel: CefrLevel;
  initialSubView?: ImmersionSubView;
  initialGuideLevel?: CefrLevel;
  initialTextId?: string;
  initialSceneId?: string;
  initialChapterId?: string;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
  onRecordReading: (p: Omit<ReadingHistoryEntry, 'id' | 'at' | 'verifiedWpm'>) => void;
  onSaveReadingPosition?: (textId: string, paragraphIndex: number, scrollPct: number) => void;
  onToggleReadingFavorite: (textId: string) => void;
  onRecordSubtitle: (p: Omit<SubtitleHistoryEntry, 'id' | 'at' | 'verifiedWpm'>) => void;
  onRecordListening?: (p: Omit<ListeningHistoryEntry, 'id' | 'at'>) => void;
  onRecordAttempt?: (p: {
    questionId: string;
    skillId: string;
    topic: string;
    level: CefrLevel;
    prompt: string;
    pickedIndex: number;
    pickedText: string;
    correctText: string;
    correct: boolean;
    usedHint: boolean;
    usedTranslation: boolean;
    responseSec: number;
    probableCause: ErrorCause;
    explanation: string;
  }) => void;
  onRecordStoryChapter?: (chapterId: string, payload: { paragraphIndex?: number; choiceId?: string; completed?: boolean }) => void;
  onUpsertLexicon: (p: { word: string; status?: LexiconStatus; meaning?: string; phonetic?: string; partOfSpeech?: string; example?: { en: string; pt?: string; source: string }; incrementExposure?: boolean; silent?: boolean }) => void;
  onToggleKnownWord: (w: string) => void;
  onMarkWordsBatchStatus: (words: string[], status: LexiconStatus) => void;
  onSaveText: (title: string, level: string, content: string) => string;
  onSaveMediaPosition: (mediaKey: string, data: { timeSec: number; delaySec: number; ptDelaySec?: number; bookmarks: { timeSec: number; label: string }[] }) => void;
  onUpsertImmersion: (rec: Omit<ImmersionRecord, 'id' | 'updatedAt'> & { id?: string }) => void;
  onDeleteImmersion: (id: string) => void;
  onNotify: (msg: string) => void;
}

export function ImmersionHub({
  state,
  currentLevel,
  initialSubView = 'reader',
  initialGuideLevel,
  initialTextId,
  initialSceneId,
  initialChapterId,
  onAddCard,
  onRecordReading,
  onSaveReadingPosition,
  onToggleReadingFavorite,
  onRecordSubtitle,
  onRecordListening,
  onRecordAttempt,
  onRecordStoryChapter,
  onUpsertLexicon,
  onToggleKnownWord,
  onMarkWordsBatchStatus,
  onSaveText,
  onSaveMediaPosition,
  onUpsertImmersion,
  onDeleteImmersion,
  onNotify
}: Props) {
  const [subView, setSubView] = useState<ImmersionSubView>(initialSubView);
  const [subtitleLevelFilter, setSubtitleLevelFilter] = useState<CefrLevel | undefined>(undefined);

  return (
    <div>
      {/* ==================== CABEÇALHO UNIFICADO DE IMERSÃO ==================== */}
      <div className="page-intro">
        <div>
          <span className="page-kicker">Imersão</span>
          <h1 className="page-title">Leitura, Histórias e Vídeo</h1>
          <p className="page-desc">
            Pratique compreensão real com textos graduados, narrativa contínua do ano, cenas com legendas em inglês e seus próprios vídeos locais.
          </p>
        </div>
      </div>

      <div className="subnav-bar" role="tablist" aria-label="Subseções de Imersão">
        <button className={`subnav-tab ${subView === 'reader' ? 'active' : ''}`} onClick={() => setSubView('reader')}>
          <BookOpen size={14} /> Leitor Interativo
        </button>
        <button className={`subnav-tab ${subView === 'story' ? 'active' : ''}`} onClick={() => setSubView('story')}>
          <BookMarked size={14} /> História Contínua <span className="subnav-count">12</span>
        </button>
        <button className={`subnav-tab ${subView === 'listening' ? 'active' : ''}`} onClick={() => setSubView('listening')}>
          <Headphones size={14} /> Escuta <span className="subnav-count">{LISTENING_ACTIVITIES.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'subtitles' ? 'active' : ''}`} onClick={() => setSubView('subtitles')}>
          <Film size={14} /> Legendas
        </button>
        <button className={`subnav-tab ${subView === 'media' ? 'active' : ''}`} onClick={() => setSubView('media')}>
          <PlaySquare size={14} /> Player Local
        </button>
        <button className={`subnav-tab ${subView === 'library' ? 'active' : ''}`} onClick={() => setSubView('library')}>
          <Compass size={14} /> Minha Imersão
        </button>
      </div>

      {subView === 'reader' && (
        <ReaderModule
          state={state}
          initialTextId={initialTextId}
          onAddCard={onAddCard}
          onRecordReading={onRecordReading}
          onSaveReadingPosition={onSaveReadingPosition}
          onToggleReadingFavorite={onToggleReadingFavorite}
          onUpsertLexicon={onUpsertLexicon}
          onToggleKnownWord={onToggleKnownWord}
          onMarkWordsBatchStatus={onMarkWordsBatchStatus}
          onSaveText={onSaveText}
          onNotify={onNotify}
        />
      )}

      {subView === 'story' && onRecordStoryChapter && (
        <StoryCampaignModule
          state={state}
          initialChapterId={initialChapterId}
          onRecordStoryChapter={onRecordStoryChapter}
          onAddCard={onAddCard}
        />
      )}

      {subView === 'listening' && onRecordListening && onRecordAttempt && (
        <ListeningLabModule
          state={state}
          currentLevel={currentLevel}
          onRecordListening={onRecordListening}
          onRecordAttempt={onRecordAttempt}
          onAddCard={onAddCard}
          onNotify={onNotify}
        />
      )}

      {subView === 'subtitles' && (
        <SubtitleTrainer
          bestWpm={state.bestWpm}
          cards={state.cards}
          currentLevel={currentLevel}
          initialSceneId={initialSceneId}
          initialLevelFilter={subtitleLevelFilter}
          audioRate={state.settings.audioRate}
          audioVoiceName={state.settings.audioVoiceName}
          translationSupport={state.settings.translationSupport}
          onRecordSubtitle={onRecordSubtitle}
          onUpsertLexicon={onUpsertLexicon}
          onAddCard={onAddCard}
          onNotify={onNotify}
        />
      )}

      {subView === 'media' && (
        <MediaPlayerModule
          state={state}
          onSaveMediaPosition={onSaveMediaPosition}
          onAddCard={onAddCard}
          onUpsertLexicon={onUpsertLexicon}
          onNotify={onNotify}
        />
      )}

      {subView === 'library' && (
        <div>
          <MyImmersionModule
            state={state}
            onUpsertRecord={onUpsertImmersion}
            onDeleteRecord={onDeleteImmersion}
          />
          <ImmersionGuide
            initialLevel={initialGuideLevel || currentLevel}
            onStartSubtitleTrainer={(lv) => {
              setSubtitleLevelFilter(lv);
              setSubView('subtitles');
            }}
          />
        </div>
      )}
    </div>
  );
}
