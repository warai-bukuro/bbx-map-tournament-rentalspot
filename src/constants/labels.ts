import type { EventType, AgeCategory, TournamentGrade, RentalChain } from '../types';

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  'b4store': 'B4ストア',
  's1': 'S1イベント',
  'ambassador': 'アンバサダー',
  'extreme-cup': 'エクストリームカップ',
  'casual-battle': 'カジュアルバトルデイ',
  'tour': '出張イベント',
  'other': 'その他',
  'fan': 'ファン主催',
};

export const AGE_CATEGORY_LABELS: Record<AgeCategory, string> = {
  open: 'オープン',
  regular: 'レギュラー',
};

export const GRADE_LABELS: Record<TournamentGrade, string> = {
  G3: 'G3',
  G2: 'G2',
  G1: 'G1',
  S1: 'S1',
  other: 'その他',
};

export const RENTAL_CHAIN_LABELS: Record<RentalChain, string> = {
  'katsuatsu': '快活クラブ',
  'kidsland-us': 'キッズランドUS',
  'cote-dazur': 'コート・ダジュール',
  'beyblade-bar-tokyo': 'BEYBLADE BAR TOKYO',
  'katori-jinja': '香取神社',
  'hotel-monday': 'hotel MONday',
  'round1-spoccha': 'ラウンドワン スポッチャ',
  'other': 'その他',
};
