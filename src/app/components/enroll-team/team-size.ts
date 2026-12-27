export type TeamType = 'SingleUser' | 'DualUser' | 'TeamUser';

/** Players to choose besides the captain. */
export const TEAM_SIZES: Record<TeamType, { label: string; min: number; max: number }> = {
  SingleUser: { label: 'Single player', min: 0, max: 0 },
  DualUser: { label: 'Pair', min: 1, max: 1 },
  TeamUser: { label: 'Full team', min: 8, max: 10 },
};

/** First guess for a sport, from its name (for example "Badminton-single") and the way it is scored. */
export function suggestTeamType(game: string, scoringType: string): TeamType {
  const name = game.toLowerCase();
  if (name.includes('double')) return 'DualUser';
  return name.includes('single') || scoringType === 'turnbase' ? 'SingleUser' : 'TeamUser';
}

/** Text for the numbers the server returns when it refuses a new team. */
export function enrolmentProblem(errorcode: number | undefined): string {
  const problems: Record<number, string> = {
    1: 'Enrolment is closed: the session has already started or none is planned.',
    3: 'Another team already uses this name.',
    4: 'You are already the captain of a team in this sport.',
    6: 'Your registration number is not in the list of students.',
    7: 'This sport is not offered in the current session.',
    10: 'All places in this sport are taken.',
  };
  return problems[errorcode ?? 0] ?? '';
}
