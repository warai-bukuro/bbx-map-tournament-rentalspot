import { describe, it, expect } from 'vitest';
import { mapEventType, mapAgeCategory, mapTournamentGrade, getBadgeLabel, getBadgeColor } from '../../utils/mappers';
import type { ApiEvent } from '../index';

function makeEvent(overrides: Partial<ApiEvent> = {}): ApiEvent {
  return {
    id: 1,
    event_type_id: 1,
    event_type_name: '',
    event_type_open_name: '',
    event_type_other: null,
    name: null,
    start_date: '2026/06/07 13:00:00',
    shop_name: '',
    address1: '',
    address2: '',
    place_name: '',
    place_address: '',
    place_address1: '',
    place_address2: '',
    fee: null,
    capacity: 0,
    price: null,
    shikaku: '',
    houhou: null,
    annai: '',
    detail_link_url: null,
    uketsuke: 0,
    state: 0,
    media: null,
    keishiki: '',
    motimono: '',
    tyuui: null,
    event_shubetsu: '',
    ...overrides,
  };
}

describe('mapAgeCategory', () => {
  it('returns "regular" when keishiki contains "レギュラー"', () => {
    const e = makeEvent({ keishiki: 'レギュラー大会' });
    expect(mapAgeCategory(e)).toBe('regular');
  });

  it('returns "regular" when event_type_open_name contains "regular" (case-insensitive)', () => {
    const e = makeEvent({ event_type_open_name: 'Regular Event' });
    expect(mapAgeCategory(e)).toBe('regular');
  });

  it('returns "open" when no regular indicator found', () => {
    const e = makeEvent({
      keishiki: 'オープン大会',
      event_shubetsu: 'G1',
      event_type_open_name: 'B4大会',
      event_type_name: 'B4',
    });
    expect(mapAgeCategory(e)).toBe('open');
  });

  it('returns "regular" when event_shubetsu contains "regular"', () => {
    const e = makeEvent({ event_shubetsu: 'レギュラー' });
    expect(mapAgeCategory(e)).toBe('regular');
  });
});

describe('mapTournamentGrade', () => {
  it('returns "G1" for G1 events', () => {
    const e = makeEvent({ event_shubetsu: 'G1' });
    expect(mapTournamentGrade(e)).toBe('G1');
  });

  it('returns "G2" for G2 events', () => {
    const e = makeEvent({ event_shubetsu: 'G2' });
    expect(mapTournamentGrade(e)).toBe('G2');
  });

  it('returns "G3" for G3 events', () => {
    const e = makeEvent({ event_shubetsu: 'G3' });
    expect(mapTournamentGrade(e)).toBe('G3');
  });

  it('returns "S1" for S1 events', () => {
    const e = makeEvent({ event_shubetsu: 'S1' });
    expect(mapTournamentGrade(e)).toBe('S1');
  });

  it('returns "other" for unknown grades', () => {
    const e = makeEvent({ event_shubetsu: 'カジュアルバトル' });
    expect(mapTournamentGrade(e)).toBe('other');
  });

  it('searches in event_type_open_name too', () => {
    const e = makeEvent({ event_shubetsu: '', event_type_open_name: 'G1大会' });
    expect(mapTournamentGrade(e)).toBe('G1');
  });
});

describe('mapEventType', () => {
  it('maps "B4大会" to "b4store"', () => {
    const e = makeEvent({ event_type_open_name: 'B4大会' });
    expect(mapEventType(e)).toBe('b4store');
  });

  it('maps "S1大会" to "s1"', () => {
    const e = makeEvent({ event_type_open_name: 'S1大会' });
    expect(mapEventType(e)).toBe('s1');
  });

  it('maps "アンバサダーイベント" to "ambassador"', () => {
    const e = makeEvent({ event_type_open_name: 'アンバサダーイベント' });
    expect(mapEventType(e)).toBe('ambassador');
  });

  it('maps "エクストリームカップ" to "extreme-cup"', () => {
    const e = makeEvent({ event_type_open_name: 'エクストリームカップ' });
    expect(mapEventType(e)).toBe('extreme-cup');
  });

  it('maps "カジュアルバトルデイ" to "casual-battle"', () => {
    const e = makeEvent({ event_type_open_name: 'カジュアルバトルデイ' });
    expect(mapEventType(e)).toBe('casual-battle');
  });

  it('maps "出張イベント" to "tour"', () => {
    const e = makeEvent({ event_type_open_name: '出張イベント' });
    expect(mapEventType(e)).toBe('tour');
  });

  it('maps "ファン主催イベント" to "fan"', () => {
    const e = makeEvent({ event_type_open_name: 'ファン主催イベント' });
    expect(mapEventType(e)).toBe('fan');
  });

  it('returns "other" for unknown type', () => {
    const e = makeEvent({ event_type_open_name: '未知のイベント' });
    expect(mapEventType(e)).toBe('other');
  });

  it('falls back to event_type_name when event_type_open_name is empty', () => {
    const e = makeEvent({ event_type_open_name: '', event_type_name: 'B4大会' });
    expect(mapEventType(e)).toBe('b4store');
  });
});

describe('getBadgeLabel', () => {
  it('returns grade string when grade is not "other"', () => {
    const event = { grade: 'G1' as const, type: 'b4store' as const };
    expect(getBadgeLabel(event)).toBe('G1');
  });

  it('returns type label when grade is "other"', () => {
    const event = { grade: 'other' as const, type: 'extreme-cup' as const };
    expect(getBadgeLabel(event)).toBe('エクストリームカップ');
  });
});

describe('getBadgeColor', () => {
  it('returns grade color when grade is not "other"', () => {
    const event = { grade: 'G3' as const, type: 'b4store' as const };
    expect(getBadgeColor(event)).toBe('#29b6f6');
  });

  it('returns overridden color for ambassador', () => {
    const event = { grade: 'other' as const, type: 'ambassador' as const };
    expect(getBadgeColor(event)).toBe('#9ccc65');
  });

  it('returns fallback color for unknown type', () => {
    const event = { grade: 'other' as const, type: 'other' as const };
    expect(getBadgeColor(event)).toBe('#78909c');
  });
});
