export interface Quote {
  text: string;
  source: string;
}

// Famous lines from public-domain novels and poems, chosen for a reflective,
// hopeful tone. Public domain keeps wording and attribution reliable. Slashes
// mark line breaks in verse.
const QUOTES: Quote[] = [
  {
    text: "“Hope” is the thing with feathers— / That perches in the soul—",
    source: "Emily Dickinson",
  },
  {
    text: "Two roads diverged in a wood, and I— / I took the one less traveled by.",
    source: "Robert Frost, “The Road Not Taken”",
  },
  {
    text: "To strive, to seek, to find, and not to yield.",
    source: "Alfred, Lord Tennyson, “Ulysses”",
  },
  {
    text: "The woods are lovely, dark and deep, / But I have promises to keep.",
    source: "Robert Frost, “Stopping by Woods on a Snowy Evening”",
  },
  {
    text: "To see a world in a grain of sand, / And a heaven in a wild flower.",
    source: "William Blake, “Auguries of Innocence”",
  },
  {
    text: "No man is an island, entire of itself.",
    source: "John Donne, “Meditation XVII”",
  },
  {
    text: "I celebrate myself, and sing myself.",
    source: "Walt Whitman, “Song of Myself”",
  },
  {
    text: "I am no bird; and no net ensnares me: I am a free human being with an independent will.",
    source: "Charlotte Brontë, “Jane Eyre”",
  },
  {
    text: "There is no charm equal to tenderness of heart.",
    source: "Jane Austen, “Emma”",
  },
  {
    text: "They flash upon that inward eye / Which is the bliss of solitude.",
    source: "William Wordsworth, “I Wandered Lonely as a Cloud”",
  },
  {
    text: "Beauty is truth, truth beauty,—that is all / Ye know on earth, and all ye need to know.",
    source: "John Keats, “Ode on a Grecian Urn”",
  },
  {
    text: "I dwell in Possibility— / A fairer House than Prose—",
    source: "Emily Dickinson",
  },
  {
    text: "Whatever our souls are made of, his and mine are the same.",
    source: "Emily Brontë, “Wuthering Heights”",
  },
  {
    text: "Life appears to me too short to be spent in nursing animosity or registering wrongs.",
    source: "Charlotte Brontë, “Jane Eyre”",
  },
  {
    text: "It is a far, far better thing that I do, than I have ever done.",
    source: "Charles Dickens, “A Tale of Two Cities”",
  },
  {
    text: "Shall I compare thee to a summer's day? / Thou art more lovely and more temperate.",
    source: "William Shakespeare, “Sonnet 18”",
  },
];

/** Pick a stable quote for a given entry, so it varies per entry but never flickers. */
export function getQuoteForEntry(entryId: number): Quote {
  return QUOTES[entryId % QUOTES.length];
}
