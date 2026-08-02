import type {
  PlayingCard,
  TableauColumn,
  FoundationPile,
  StockPile,
  WastePile,
  MoveSource,
  MoveDestination,
  Suit,
} from '@/types';
import { RANK_ORDER } from '@/constants/game';

/** Get the top face-up cards from a tableau column (a valid movable sequence) */
export function getMovableSequence(column: TableauColumn, fromIndex: number): PlayingCard[] {
  const faceUpCards = column.cards.filter((c) => c.faceUp);
  const faceUpStartIndex = column.cards.length - faceUpCards.length;

  if (fromIndex < faceUpStartIndex) return [];
  return column.cards.slice(fromIndex);
}

/** Check if a sequence of cards is a valid descending alternating-color sequence */
export function isValidSequence(cards: PlayingCard[]): boolean {
  if (cards.length === 0) return false;
  for (let i = 0; i < cards.length - 1; i++) {
    const current = cards[i];
    const next = cards[i + 1];
    // Must be descending by 1 rank
    if (RANK_ORDER.indexOf(current.rank) - RANK_ORDER.indexOf(next.rank) !== 1) return false;
    // Must alternate colors
    if (current.color === next.color) return false;
  }
  return true;
}

/** Validate a tableau-to-tableau move */
export function canMoveTableauToTableau(
  sourceColumn: TableauColumn,
  destColumn: TableauColumn,
  sourceCardIndex: number
): boolean {
  const cards = getMovableSequence(sourceColumn, sourceCardIndex);
  if (cards.length === 0) return false;
  if (!isValidSequence(cards)) return false;

  const movingCard = cards[0];

  if (destColumn.cards.length === 0) {
    // Empty column: only a King can be placed
    return movingCard.rank === 'K';
  }

  const destTop = destColumn.cards[destColumn.cards.length - 1];
  if (!destTop.faceUp) return false;

  // Destination must be one rank higher and opposite color
  const destRankIndex = RANK_ORDER.indexOf(destTop.rank);
  const movingRankIndex = RANK_ORDER.indexOf(movingCard.rank);
  return destRankIndex - movingRankIndex === 1 && destTop.color !== movingCard.color;
}

/** Validate a card-to-foundation move */
export function canMoveToFoundation(
  card: PlayingCard,
  foundation: FoundationPile
): boolean {
  if (foundation.cards.length === 0) {
    return card.rank === 'A';
  }

  const topCard = foundation.cards[foundation.cards.length - 1];
  if (foundation.suit !== null && card.suit !== foundation.suit) return false;
  if (topCard.suit !== card.suit) return false;

  const topRankIndex = RANK_ORDER.indexOf(topCard.rank);
  const cardRankIndex = RANK_ORDER.indexOf(card.rank);
  return cardRankIndex - topRankIndex === 1;
}

/** Validate a foundation-to-tableau move */
export function canMoveFoundationToTableau(
  card: PlayingCard,
  destColumn: TableauColumn
): boolean {
  if (destColumn.cards.length === 0) {
    return card.rank === 'K';
  }

  const destTop = destColumn.cards[destColumn.cards.length - 1];
  if (!destTop.faceUp) return false;

  const destRankIndex = RANK_ORDER.indexOf(destTop.rank);
  const cardRankIndex = RANK_ORDER.indexOf(card.rank);
  return destRankIndex - cardRankIndex === 1 && destTop.color !== card.color;
}

/** Check if any tableau column matches the given suit and would accept this card */
export function findFoundationForCard(
  card: PlayingCard,
  foundations: FoundationPile[]
): FoundationPile | null {
  for (const f of foundations) {
    if (canMoveToFoundation(card, f)) return f;
  }
  return null;
}

/** Check if a card can be auto-moved to foundation safely */
export function isSafeAutoFoundation(
  card: PlayingCard,
  tableau: TableauColumn[],
  foundations: FoundationPile[]
): boolean {
  if (!findFoundationForCard(card, foundations)) return false;

  // Low cards (Ace through 4) are almost always safe to auto-move
  const rankIndex = RANK_ORDER.indexOf(card.rank);
  if (rankIndex <= 3) return true;

  // For higher cards, check if moving would block tableau play
  // A card is safe if its opposite-color counterpart of rank-1 is already
  // in a foundation or is accessible (face-up on tableau or waste)
  const prevRank = RANK_ORDER[rankIndex - 1];
  if (!prevRank) return true;

  const oppositeColor = card.color === 'red' ? 'black' : 'red';

  // Check if the card one rank lower of opposite color is already in foundations
  for (const f of foundations) {
    if (f.cards.length > 0) {
      const top = f.cards[f.cards.length - 1];
      if (top.rank === prevRank && top.color === oppositeColor) {
        // The complementary card is already in foundation, so this is safe
        return true;
      }
    }
  }

  // For mid-range cards, be more conservative
  if (rankIndex >= 8) return false;

  return rankIndex <= 5;
}

/** Get the top visible card from a tableau column */
export function getTopCard(column: TableauColumn): PlayingCard | null {
  if (column.cards.length === 0) return null;
  const top = column.cards[column.cards.length - 1];
  return top.faceUp ? top : null;
}

/** Check if the tableau has any face-down cards remaining */
export function hasFaceDownCards(tableau: TableauColumn[]): boolean {
  return tableau.some((col) => col.cards.some((c) => !c.faceUp));
}

/** Check if all tableau cards are face-up */
export function allCardsFaceUp(tableau: TableauColumn[]): boolean {
  return !hasFaceDownCards(tableau);
}

/** Validate the complete game state for integrity */
export function validateDeckIntegrity(
  tableau: TableauColumn[],
  foundations: FoundationPile[],
  stock: StockPile,
  waste: WastePile
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const allCards: PlayingCard[] = [];

  for (const col of tableau) allCards.push(...col.cards);
  for (const f of foundations) allCards.push(...f.cards);
  allCards.push(...stock.cards);
  allCards.push(...waste.cards);

  if (allCards.length !== 52) {
    errors.push(`Expected 52 cards, found ${allCards.length}`);
  }

  const ids = new Map<string, number>();
  for (const card of allCards) {
    ids.set(card.id, (ids.get(card.id) || 0) + 1);
  }
  for (const [id, count] of ids) {
    if (count > 1) errors.push(`Duplicate card ID: ${id}`);
  }

  // Check all suit/rank combos exist
  const combos = new Set<string>();
  for (const card of allCards) {
    combos.add(`${card.suit}_${card.rank}`);
  }
  if (combos.size !== 52) {
    errors.push(`Only ${combos.size}/52 unique suit-rank combinations found`);
  }

  // Check tableau sequences are valid
  for (let i = 0; i < tableau.length; i++) {
    const faceUpCards = tableau[i].cards.filter((c) => c.faceUp);
    if (faceUpCards.length > 0) {
      // All face-down cards must be below face-up cards
      let foundFaceUp = false;
      for (const c of tableau[i].cards) {
        if (c.faceUp) foundFaceUp = true;
        if (foundFaceUp && !c.faceUp) {
          errors.push(`Column ${i}: face-down card found above face-up card`);
        }
      }
      // Face-up cards must form valid alternating descending sequence
      if (faceUpCards.length > 1 && !isValidSequence(faceUpCards)) {
        errors.push(`Column ${i}: invalid face-up sequence`);
      }
    }
  }

  // Check foundation validity
  for (let i = 0; i < foundations.length; i++) {
    const f = foundations[i];
    if (f.cards.length > 0) {
      if (f.suit === null) {
        errors.push(`Foundation ${i}: has cards but null suit`);
      }
      for (let j = 0; j < f.cards.length - 1; j++) {
        if (f.cards[j].suit !== f.cards[j + 1].suit) {
          errors.push(`Foundation ${i}: suit mismatch`);
        }
        const currIdx = RANK_ORDER.indexOf(f.cards[j].rank);
        const nextIdx = RANK_ORDER.indexOf(f.cards[j + 1].rank);
        if (nextIdx - currIdx !== 1) {
          errors.push(`Foundation ${i}: rank order invalid`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
