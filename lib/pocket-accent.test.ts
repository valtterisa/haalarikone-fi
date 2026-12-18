import { describe, expect, it } from 'vitest';
import overallData from '@/data/overall_data.json';
import {
  descriptionMentionsPockets,
  formatPocketAccentSentence,
  parsePocketAccent,
  withPocketAccentDescription,
} from '@/lib/pocket-accent';

describe('parsePocketAccent', () => {
  it('detects Dentina-style corner pockets', () => {
    expect(
      parsePocketAccent(
        'background: black; background-image: linear-gradient(to top right, black 80%, white 81%);',
      ),
    ).toEqual({ bodyColor: 'black', pocketColors: ['white'] });
  });

  it('ignores half/half split gradients', () => {
    expect(
      parsePocketAccent(
        'background: black; background-image: linear-gradient(120deg, black 49%, blue 51%);',
      ),
    ).toBeNull();
  });

  it('ignores solid colors', () => {
    expect(parsePocketAccent('background: black; color: white;')).toBeNull();
  });

  it('keeps multi-color pocket accents', () => {
    expect(
      parsePocketAccent(
        'background: blue; background-image: linear-gradient(to top right, blue 77%, yellow 78%, yellow 88%, red 89%);',
      ),
    ).toEqual({ bodyColor: 'blue', pocketColors: ['yellow', 'red'] });
  });
});

describe('formatPocketAccentSentence', () => {
  const dentina =
    'background: black; background-image: linear-gradient(to top right, black 80%, white 81%);';
  const rela =
    'background: black; background-image: linear-gradient(to top right, black 80%, deeppink 81%);';

  it('formats Finnish like Kvantti (body partitive + pocket adessive)', () => {
    expect(formatPocketAccentSentence(dentina, 'fi')).toBe(
      'Opiskelijahaalarit ovat mustia valkoisilla taskuilla.',
    );
    expect(formatPocketAccentSentence(rela, 'fi')).toBe(
      'Opiskelijahaalarit ovat mustia pinkeillä taskuilla.',
    );
  });

  it('formats English and Swedish', () => {
    expect(formatPocketAccentSentence(dentina, 'en')).toBe(
      'Members wear black overalls with white pockets.',
    );
    expect(formatPocketAccentSentence(dentina, 'sv')).toBe(
      'Medlemmarna bär svarta overalls med vita fickor.',
    );
  });
});

describe('withPocketAccentDescription', () => {
  const hex =
    'background: black; background-image: linear-gradient(to top right, black 80%, white 81%);';

  it('appends when description has no pocket mention', () => {
    expect(
      withPocketAccentDescription(
        'Kuopion hammaslääketieteen opiskelijoiden ainejärjestö.',
        hex,
        'fi',
      ),
    ).toBe(
      'Kuopion hammaslääketieteen opiskelijoiden ainejärjestö. Opiskelijahaalarit ovat mustia valkoisilla taskuilla.',
    );
  });

  it('does not duplicate when pockets are already mentioned', () => {
    const existing =
      'Kvantti ry on kilta. Killan opiskelijahaalarit ovat tummansinisiä valkoisilla taskuilla.';
    expect(withPocketAccentDescription(existing, hex, 'fi')).toBe(existing);
  });

  it('returns pocket sentence alone when there is no description', () => {
    expect(withPocketAccentDescription(null, hex, 'en')).toBe(
      'Members wear black overalls with white pockets.',
    );
  });

  it('detects pocket mentions across locales', () => {
    expect(descriptionMentionsPockets('with white pockets')).toBe(true);
    expect(descriptionMentionsPockets('med vita fickor')).toBe(true);
    expect(descriptionMentionsPockets('ainejärjestö Lahdessa.')).toBe(false);
  });
});

describe('pocket accent coverage', () => {
  it('formats every to-top-right pocket overall in fi/en/sv', () => {
    const rows = (overallData as Array<{ id: string; metadata?: { hex?: string } }>).filter((row) =>
      parsePocketAccent(row.metadata?.hex ?? ''),
    );
    expect(rows.length).toBeGreaterThan(30);

    for (const row of rows) {
      const hex = row.metadata!.hex!;
      expect(formatPocketAccentSentence(hex, 'fi'), `fi missing for id ${row.id}`).toBeTruthy();
      expect(formatPocketAccentSentence(hex, 'en'), `en missing for id ${row.id}`).toBeTruthy();
      expect(formatPocketAccentSentence(hex, 'sv'), `sv missing for id ${row.id}`).toBeTruthy();
    }
  });
});
