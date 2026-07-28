import type { ApiEvent, EventType, AgeCategory, TournamentGrade } from '../types';
import { EVENT_TYPE_LABELS } from '../constants/labels';
import { GRADE_COLORS, TYPE_OVERRIDE_COLORS } from '../constants/colors';

const TYPE_NAME_MAP: Record<string, EventType> = {
  'B4大会': 'b4store',
  'B4イベント': 'b4store',
  'S1大会': 's1',
  'S1イベント': 's1',
  'アンバサダーイベント': 'ambassador',
  'エクストリームカップ': 'extreme-cup',
  'カジュアルバトルデイ': 'casual-battle',
  'CASUAL BATTLE DAY': 'casual-battle',
  '出張イベント': 'tour',
  'ファン主催イベント': 'fan',
};

export function mapEventType(apiEvent: ApiEvent): EventType {
  const key = apiEvent.event_type_open_name || apiEvent.event_type_name;
  return TYPE_NAME_MAP[key] ?? 'other';
}

export function mapAgeCategory(apiEvent: ApiEvent): AgeCategory {
  const s = [apiEvent.keishiki, apiEvent.event_shubetsu, apiEvent.event_type_open_name, apiEvent.event_type_name]
    .filter(Boolean).join(' ');
  if (/レギュラー|regular/i.test(s)) return 'regular';
  return 'open';
}

export function mapTournamentGrade(apiEvent: ApiEvent): TournamentGrade {
  const s = [apiEvent.event_shubetsu, apiEvent.event_type_open_name, apiEvent.event_type_name]
    .filter(Boolean).join(' ');
  if (/\bG1\b/i.test(s)) return 'G1';
  if (/\bG2\b/i.test(s)) return 'G2';
  if (/\bG3\b/i.test(s)) return 'G3';
  if (/\bS1\b/i.test(s)) return 'S1';
  return 'other';
}

export function getBadgeLabel(event: { grade: TournamentGrade; type: EventType }): string {
  if (event.grade !== 'other') return event.grade;
  return EVENT_TYPE_LABELS[event.type];
}

export function getBadgeColor(event: { grade: TournamentGrade; type: EventType }): string {
  if (event.grade !== 'other') return GRADE_COLORS[event.grade];
  return TYPE_OVERRIDE_COLORS[event.type] ?? GRADE_COLORS.other;
}

export function extractPrefecture(address: string): string {
  const match = address.match(/^(北海道|青森県|岩手県|宮城県|秋田県|山形県|福島県|茨城県|栃木県|群馬県|埼玉県|千葉県|東京都|神奈川県|新潟県|富山県|石川県|福井県|山梨県|長野県|岐阜県|静岡県|愛知県|三重県|滋賀県|京都府|大阪府|兵庫県|奈良県|和歌山県|鳥取県|島根県|岡山県|広島県|山口県|徳島県|香川県|愛媛県|高知県|福岡県|佐賀県|長崎県|熊本県|大分県|宮崎県|鹿児島県|沖縄県)/);
  return match ? match[1] : '';
}
