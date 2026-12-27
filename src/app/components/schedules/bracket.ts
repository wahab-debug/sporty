export const MATCH_TYPES = ['league', 'Round of 32', 'Round of 16', 'Quarter Final', 'Semi Final', 'Final'];

/** Round of every match of a knock-out tournament, first round first; empty when the number of teams does not fit. */
export function knockoutRounds(teams: number): string[] {
  if (![4, 8, 16, 32].includes(teams)) return [];
  const names: Record<number, string> = {
    16: 'Round of 32',
    8: 'Round of 16',
    4: 'Quarter Final',
    2: 'Semi Final',
    1: 'Final',
  };
  const rounds: string[] = [];
  for (let matches = teams / 2; matches >= 1; matches /= 2) rounds.push(...Array(matches).fill(names[matches]));
  return rounds;
}
