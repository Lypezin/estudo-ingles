import { useState } from 'react';
import { BookOpen, Film, PlaySquare, Compass, BookMarked } from 'lucide-react';
import type {
  AppState,
  CefrLevel,
  DeckName,
  ImmersionRecord,
  LexiconStatus,
  ReadingHistoryEntry,
  SRSCard,
  SubtitleHistoryEntry
} from '../types';
import { ReaderModule } from './ReaderModule';
import { SubtitleTrainer } from './SubtitleTrainer';
import { MediaPlayerModule } from './MediaPlayerModule';
import { MyImmersionModule } from './MyImmersionModule';
import { ImmersionGuide } from './ImmersionGuide';
import { StoryCampaignModule } from './StoryCampaignModule';

export type ImmersionSubView = 'reader' | 'story' | 'subtitles' | 'media' | 'library';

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
      <div className="row-gap" style={{ marginBottom: 18 }}>
        <button className={`btn btn-sm ${subView === 'reader' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('reader')}>
          <BookOpen size={14} /> Leitor Interativo
        </button>
        <button className={`btn btn-sm ${subView === 'story' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('story')}>
          <BookMarked size={14} /> História Contínua (12 Cap.)
        </button>
        <button className={`btn btn-sm ${subView === 'subtitles' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('subtitles')}>
          <Film size={14} /> Treinador de Legendas
        </button>
        <button className={`btn btn-sm ${subView === 'media' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('media')}>
          <PlaySquare size={14} /> Player de Mídia Local
        </button>
        <button className={`btn btn-sm ${subView === 'library' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('library')}>
          <Compass size={14} /> Minha Imersão &amp; Catálogo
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
