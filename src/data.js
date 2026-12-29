import octalysis from '../data/octalysis.json' with { type: 'json' };
import cards from '../data/cards.json' with { type: 'json' };
import archetypes from '../data/archetypes.json' with { type: 'json' };
import schema from './design.schema.json' with { type: 'json' };

export { cards, archetypes, schema };
export const { drives, phases, credit } = octalysis;
export const cardsById = new Map(cards.map((card) => [card.id, card]));
/** Every card a design can use, by id: the built-in ones and its own. */
export const cardsFor = (design) => (design.ownCards?.length
  ? new Map([...cardsById, ...design.ownCards.map((card) => [card.id, card])])
  : cardsById);
export const drivesById = new Map(drives.map((drive) => [drive.id, drive]));
export const archetypesById = new Map(archetypes.map((archetype) => [archetype.id, archetype]));

/** Stands in for the pitch until someone writes one. */
export const PITCH_TO_WRITE = 'To write: who is the player, what do they do, and why do they care?';
