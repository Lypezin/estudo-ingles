import type { InterfaceLanguageLevel, NavTab } from '../types';

export interface UiCopy {
  nav: Record<NavTab, { label: string; short: string }>;
  searchLabel: string;
  todayKickerPrefix: string;
  startStudying: string;
  continueStage: string;
  focusModeOn: string;
  focusModeOff: string;
  completeSession: string;
  unmarkSession: string;
  practiceTitle: string;
  practiceDesc: string;
  learnTitle: string;
  learnDesc: string;
  progressTitle: string;
  progressDesc: string;
  nextQuestion: string;
  hintLabel: string;
  seeLesson: string;
  showTranslation: string;
}

export function getUiCopy(lang: InterfaceLanguageLevel): UiCopy {
  if (lang === 'en_mostly') {
    return {
      nav: {
        today: { label: 'Today', short: 'Today' },
        learn: { label: 'Learn', short: 'Learn' },
        practice: { label: 'Practice', short: 'Practice' },
        vocab: { label: 'Vocabulary', short: 'Vocab' },
        immersion: { label: 'Immersion', short: 'Media' },
        progress: { label: 'Progress', short: 'Progress' }
      },
      searchLabel: 'Search',
      todayKickerPrefix: 'TODAY (SP)',
      startStudying: 'Start Studying',
      continueStage: 'Continue Stage',
      focusModeOn: 'Exit Focus',
      focusModeOff: 'Focus Mode',
      completeSession: 'Complete session & prepare next day',
      unmarkSession: 'Unmark session (reverts manual time)',
      practiceTitle: 'Practice Center',
      practiceDesc:
        'Train unseen cumulative exercises (50% current / 30% review / 20% weak spots), recover errors, play Game Lab scenarios, and take reserved assessments.',
      learnTitle: 'Learning Track & Reference',
      learnDesc:
        'Deep weekly lessons, 48-skill Knowledge Tree, Brazilian grammar traps, annual schedule, and Sentence Decoder.',
      progressTitle: 'Receptive Progress & Evidence',
      progressDesc:
        'Track real timed study, deduplicated vocabulary mastery, comprehension performance, autonomy, and editable study history.',
      nextQuestion: 'Next question',
      hintLabel: 'Hint',
      seeLesson: 'Open lesson',
      showTranslation: 'Show PT translation'
    };
  }

  if (lang === 'en_prompts') {
    return {
      nav: {
        today: { label: 'Today', short: 'Today' },
        learn: { label: 'Learn', short: 'Learn' },
        practice: { label: 'Practice', short: 'Practice' },
        vocab: { label: 'Vocab', short: 'Vocab' },
        immersion: { label: 'Immersion', short: 'Media' },
        progress: { label: 'Progress', short: 'Progress' }
      },
      searchLabel: 'Search',
      todayKickerPrefix: 'TODAY (SP)',
      startStudying: 'Start Session',
      continueStage: 'Continue Stage',
      focusModeOn: 'Exit Focus',
      focusModeOff: 'Focus Mode',
      completeSession: 'Finish session & move to next day',
      unmarkSession: 'Unmark session',
      practiceTitle: 'Practice Hub · Exercícios e Avaliações',
      practiceDesc:
        'Solve unseen cumulative items, clear your Error Notebook, train RPG scenarios, and take reserved exams.',
      learnTitle: 'Learn Hub · Trilha 2027',
      learnDesc:
        'Weekly deep lessons, 48-skill Knowledge Tree, grammar comparisons, and Sentence Decoder.',
      progressTitle: 'Progress · Evolução Comprovada',
      progressDesc:
        'Effort, deduplicated vocabulary mastery, comprehension accuracy, autonomy, and editable session history.',
      nextQuestion: 'Next question',
      hintLabel: 'Hint',
      seeLesson: 'Open lesson',
      showTranslation: 'Show translation'
    };
  }

  if (lang === 'pt_reduced') {
    return {
      nav: {
        today: { label: 'Hoje', short: 'Hoje' },
        learn: { label: 'Trilha', short: 'Trilha' },
        practice: { label: 'Treino', short: 'Treino' },
        vocab: { label: 'Vocab', short: 'Vocab' },
        immersion: { label: 'Mídia', short: 'Mídia' },
        progress: { label: 'Painel', short: 'Painel' }
      },
      searchLabel: 'Buscar',
      todayKickerPrefix: 'HOJE (SP)',
      startStudying: 'Começar sessão',
      continueStage: 'Continuar Etapa',
      focusModeOn: 'Sair do Foco',
      focusModeOff: 'Foco',
      completeSession: 'Concluir sessão e avançar',
      unmarkSession: 'Desmarcar dia',
      practiceTitle: 'Central de Prática',
      practiceDesc: 'Exercícios cumulativos, Caderno de Erros, Laboratório de Jogos e Avaliações reservadas.',
      learnTitle: 'Trilha & Referência 2027',
      learnDesc: 'Aulas aprofundadas, Árvore de Habilidades, Gramática Contrastiva e Decodificador.',
      progressTitle: 'Painel de Evolução',
      progressDesc: 'Esforço real, vocabulário deduplicado, desempenho, autonomia e histórico editável.',
      nextQuestion: 'Próxima',
      hintLabel: 'Dica',
      seeLesson: 'Aula',
      showTranslation: 'Espiar PT'
    };
  }

  return {
    nav: {
      today: { label: 'Hoje', short: 'Hoje' },
      learn: { label: 'Aprender', short: 'Aprender' },
      practice: { label: 'Praticar', short: 'Praticar' },
      vocab: { label: 'Vocabulário', short: 'Vocab' },
      immersion: { label: 'Imersão', short: 'Imersão' },
      progress: { label: 'Evolução', short: 'Evolução' }
    },
    searchLabel: 'Buscar',
    todayKickerPrefix: 'HOJE REAL (SP)',
    startStudying: 'Começar a estudar',
    continueStage: 'Continuar Etapa',
    focusModeOn: 'Sair do Foco',
    focusModeOff: 'Modo Focado',
    completeSession: 'Concluir sessão e preparar próximo dia',
    unmarkSession: 'Desmarcar dia (mantém tempo cronometrado real)',
    practiceTitle: 'Central de Prática',
    practiceDesc:
      'Resolva exercícios inéditos com revisão cumulativa, recupere erros no caderno conceitual, pratique cenários de jogos e realize avaliações reservadas.',
    learnTitle: 'Aprender · Trilha 2027',
    learnDesc:
      'Aulas aprofundadas semanais, árvore de 48 habilidades, comparações gramaticais, decodificador de frases e cronograma anual.',
    progressTitle: 'Evolução Baseada em Evidências',
    progressDesc:
      'Acompanhe esforço real sem duplicação, vocabulário único consolidado, desempenho, autonomia e histórico editável de estudos.',
    nextQuestion: 'Próxima questão',
    hintLabel: 'Dica',
    seeLesson: 'Ver aula',
    showTranslation: 'Ver tradução'
  };
}
