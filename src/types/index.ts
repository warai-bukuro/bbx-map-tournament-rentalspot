export type EventType =
  | 'b4store'
  | 's1'
  | 'ambassador'
  | 'extreme-cup'
  | 'casual-battle'
  | 'tour'
  | 'other'
  | 'fan';

export type AgeCategory = 'open' | 'regular';
export type TournamentGrade = 'G3' | 'G2' | 'G1' | 'S1' | 'other';

export interface TournamentEvent {
  id: string;
  name: string;
  type: EventType;
  ageCategory: AgeCategory;
  grade: TournamentGrade;
  /** "2026/06/07 13:00:00" 形式 */
  startDate: string;
  venue: string;
  address: string;
  prefecture: string;
  lat: number;
  lng: number;
  /** 当日受付 (1=あり, 0=なし) */
  uketsuke: number;
  price?: string;
  capacity?: number;
  shikaku?: string;
  /** 参加方法 */
  houhou?: string;
  /** 案内 */
  annai?: string;
  /** 告知媒体 */
  media?: string;
  /** 大会形式 */
  keishiki?: string;
  /** 持ち物 */
  motimono?: string;
  /** お知らせ */
  tyuui?: string;
  detailUrl?: string;
}

/** 公式APIのレスポンス形式 */
export interface ApiEvent {
  id: number;
  event_type_id: number;
  event_type_name: string;
  event_type_open_name: string;
  event_type_other: string | null;
  name: string | null;
  start_date: string;
  shop_name: string;
  address1: string;
  address2: string;
  place_name: string;
  place_address: string;
  place_address1: string;
  place_address2: string;
  fee: number | null;
  capacity: number;
  price: string | null;
  shikaku: string;
  houhou: string | null;
  annai: string;
  detail_link_url: string | null;
  uketsuke: number;
  state: number;
  media: string | null;
  keishiki: string;
  motimono: string;
  tyuui: string | null;
  event_shubetsu: string;
}

export interface ApiResponse {
  state: string;
  events: ApiEvent[];
}

/** レンタル店舗チェーン */
export type RentalChain =
  | 'katsuatsu'
  | 'kidsland-us'
  | 'cote-dazur'
  | 'beyblade-bar-tokyo'
  | 'katori-jinja'
  | 'hotel-monday'
  | 'round1-spoccha'
  | 'other';

export interface RentalSpot {
  id: string;
  name: string;
  chain: RentalChain;
  address: string;
  prefecture?: string;
  phone?: string;
  lat: number | null;
  lng: number | null;
}

/** レンタル店舗データ全体（JSONから読み込む形式） */
export interface RentalSpotsData {
  fetchedAt: string;
  source: string;
  chainColors: Record<RentalChain, string>;
  spots: RentalSpot[];
}

/** マーカー共通インターフェース（イベント・店舗共通で扱う用） */
export interface MapMarker {
  id: string;
  type: 'event' | 'rental';
  lat: number;
  lng: number;
  label: string;
  color: string;
  chain?: RentalChain;
  eventType?: EventType;
  grade?: TournamentGrade;
}
