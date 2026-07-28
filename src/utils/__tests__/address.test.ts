import { describe, it, expect } from 'vitest';
import { resolveAddress, resolvePrefecture } from '../address';
import type { ApiEvent } from '../../types';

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

describe('resolveAddress', () => {
  it('returns deduplicated place_address when present', () => {
    const e = makeEvent({ place_address: '東京都渋谷区1-1-1' });
    expect(resolveAddress(e)).toBe('東京都渋谷区1-1-1');
  });

  it('deduplicates prefecture in place_address', () => {
    const e = makeEvent({ place_address: '愛知県愛知県名古屋市...' });
    expect(resolveAddress(e)).toBe('愛知県名古屋市...');
  });

  it('returns address2 alone when address1 is empty (pattern 1)', () => {
    const e = makeEvent({ address1: '', address2: '東京都渋谷区1-1-1' });
    expect(resolveAddress(e)).toBe('東京都渋谷区1-1-1');
  });

  it('returns address1 + address2 when address1 is present and address2 is not prefixed by address1', () => {
    const e = makeEvent({ address1: '東京都', address2: '渋谷区1-1-1' });
    expect(resolveAddress(e)).toBe('東京都渋谷区1-1-1');
  });

  it('returns address2 alone when address2 starts with address1', () => {
    const e = makeEvent({ address1: '東京都', address2: '東京都渋谷区1-1-1' });
    expect(resolveAddress(e)).toBe('東京都渋谷区1-1-1');
  });

  it('returns address2 when address1 is "NONE"', () => {
    const e = makeEvent({ address1: 'NONE', address2: '東京都渋谷区1-1-1' });
    expect(resolveAddress(e)).toBe('東京都渋谷区1-1-1');
  });

  it('returns empty string when both address1 and address2 are empty/missing', () => {
    const e = makeEvent({ address1: '', address2: '' });
    expect(resolveAddress(e)).toBe('');
  });

  it('prefers place_address over address1/address2', () => {
    const e = makeEvent({
      place_address: '大阪府大阪市北区1-1-1',
      address1: '東京都',
      address2: '渋谷区',
    });
    expect(resolveAddress(e)).toBe('大阪府大阪市北区1-1-1');
  });
});

describe('resolvePrefecture', () => {
  it('returns place_address1 when present', () => {
    const e = makeEvent({ place_address1: '東京都', address1: '埼玉県' });
    expect(resolvePrefecture(e)).toBe('東京都');
  });

  it('returns address1 when place_address1 is empty', () => {
    const e = makeEvent({ place_address1: '', address1: '埼玉県' });
    expect(resolvePrefecture(e)).toBe('埼玉県');
  });

  it('returns empty string when place_address1 is empty and address1 is "NONE"', () => {
    const e = makeEvent({ place_address1: '', address1: 'NONE' });
    expect(resolvePrefecture(e)).toBe('');
  });

  it('returns empty string when both are empty', () => {
    const e = makeEvent({ place_address1: '', address1: '' });
    expect(resolvePrefecture(e)).toBe('');
  });
});
