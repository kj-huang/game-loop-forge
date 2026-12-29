import octalysis from '../data/octalysis.json' with { type: 'json' };
import cards from '../data/cards.json' with { type: 'json' };
import archetypes from '../data/archetypes.json' with { type: 'json' };
import nationcraft from '../data/nationcraft.json' with { type: 'json' };
import schema from './design.schema.json' with { type: 'json' };

export { cards, archetypes, nationcraft, schema };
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
/** Stands in for the place until someone names one. */
export const PLACE_TO_WRITE = 'To write: which country, region or city?';

/** Scores this far out shape a nationwide design the most. */
const LOW = 3;
const HIGH = 8;

/** The conditions a design has scored, in the framework's order, with what the score means and asks. */
export const conditionsOf = (nation) => nationcraft.variables.filter(({ id }) => nation.variables?.[id]).map((variable) => {
  const { score, because, so } = nation.variables[variable.id];
  const side = score <= LOW ? 'low' : score >= HIGH ? 'high' : null;
  return { ...variable, score, because, so, side, means: side && variable[side], ask: side && variable[side === 'low' ? 'askLow' : 'askHigh'] };
});
