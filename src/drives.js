// Reads which Core Drives a design actually leans on.
// Every point comes with its reason. The numbers are this project's own rough
// guide to emphasis. They are not Yu-kai Chou's scoring and not a prediction.

import { isRandomGain } from './model.js';
import { cardsFor, drives, drivesById, phases } from './data.js';

export const POINTS = {
  cardInAction: 3,
  cardInPhase: 2,
  cardSecondary: 1,
  progress: 2,
  chance: 2,
  risk: 2,
  limit: 2,
  otherPeople: 2,
  choice: 1,
};

export function readDrives(design) {
  const signals = [];
  const add = (drive, points, why) => signals.push({ drive, points, why });
  const kindOf = new Map(design.resources.map((resource) => [resource.id, resource.kind]));

  const known = cardsFor(design);
  const addCard = (id, points, where) => {
    const card = known.get(id);
    add(card.drive, points, `card "${card.name}" in ${where}`);
    card.also?.forEach((drive) => add(drive, POINTS.cardSecondary, `card "${card.name}" in ${where}`));
  };

  for (const action of design.actions) {
    const where = `"${action.name}"`;
    const gains = Object.entries(action.gains ?? {});
    action.cards?.forEach((id) => addCard(id, POINTS.cardInAction, where));
    if (gains.some(([id]) => kindOf.get(id) === 'progress')) add('accomplishment', POINTS.progress, `${where} moves something forward for good`);
    if (gains.some(([, gain]) => isRandomGain(gain))) add('unpredictability', POINTS.chance, `${where} has an uncertain result`);
    if (action.risk) add('avoidance', POINTS.risk, `${where} can cost you something`);
    if (Object.keys(action.costs ?? {}).some((id) => kindOf.get(id) === 'limit')) add('scarcity', POINTS.limit, `${where} uses up something limited`);
    if (action.choice) add('creativity', POINTS.choice, `${where} asks for a decision`);
  }
  for (const phase of phases) {
    design.journey?.[phase.id]?.cards?.forEach((id) => addCard(id, POINTS.cardInPhase, `the ${phase.name} phase`));
  }
  if (design.players?.min >= 2) add('social', POINTS.otherPeople, 'it takes other people to play');

  const pointsFor = (test) => signals.filter((signal) => test(drivesById.get(signal.drive))).reduce((sum, signal) => sum + signal.points, 0);
  return {
    signals,
    levels: Object.fromEntries(drives.map(({ id }) => [id, Math.min(10, pointsFor((drive) => drive.id === id))])),
    total: pointsFor(() => true),
    hats: Object.fromEntries(['white', 'middle', 'black'].map((hat) => [hat, pointsFor((drive) => drive.hat === hat)])),
    sides: Object.fromEntries(['left', 'centre', 'right'].map((side) => [side, pointsFor((drive) => drive.side === side)])),
  };
}
