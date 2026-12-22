import type { InvitationData } from '../types';

const standard = {
  verseText:
    '"Dan di antara tanda-tanda kekuasaan-Nya diciptakan-Nya untukmu pasangan hidup dari jenismu sendiri supaya kamu dapat ketenangan hati dan dijadikannya kasih sayang di antara kamu. Sesungguhnya yang demikian menjadi tanda-tanda kebesaran-Nya bagi orang-orang yang berpikir".',
  verseRef: 'Q.S. Ar-Rum: 21',
};
const formal = {
  verseText: '“Mencintai bukanlah saling memandang mata, melainkan bersama-sama memandang ke arah yang sama.”',
  verseRef: 'Antoine de Saint-Exupery',
};
const previousFormal = {
  verseText: '“Berat sama dipikul, ringan sama dijinjing.”',
  verseRef: 'Peribahasa Indonesia',
};

// Only replace the original template wording, including in older saved demos.
export function weddingCopy<T extends Partial<InvitationData>>(draft: T, themeId = draft.themeId): T {
  const neutral = themeId === 'animasi-sparkle';
  if (!neutral && draft.themeId !== 'animasi-sparkle') return draft;
  const from = neutral ? standard : formal;
  const replaceQuote = [from, previousFormal].some(
    quote => draft.verseText === quote.verseText && draft.verseRef === quote.verseRef
  );
  const oldTitle = neutral ? 'Akad Nikah' : 'Upacara Pernikahan';
  return {
    ...draft,
    themeId,
    ...(replaceQuote ? (neutral ? formal : standard) : {}),
    events: draft.events?.map(event => event.title === oldTitle
      ? { ...event, title: neutral ? 'Upacara Pernikahan' : 'Akad Nikah' }
      : event),
  };
}
