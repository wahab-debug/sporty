export const EXTRAS = ['No-Ball', 'Wide', 'Byes', 'Leg Byes', 'Penalty Runs'];
const WICKETS = ['Bowled', 'Caught', 'LBW', 'Run Out', 'Stumped', 'Hit Wicket'];

/** Splits the runs of one ball into runs off the bat and extras. Wides and no-balls add one run. */
export function splitRuns(runs: number, extra: string | null) {
  switch (extra) {
    case null:
      return { runs_scored: runs, extra_runs: 0 };
    case 'No-Ball':
      return { runs_scored: runs, extra_runs: 1 };
    case 'Wide':
      return { runs_scored: 0, extra_runs: runs + 1 };
    default:
      return { runs_scored: 0, extra_runs: runs };
  }
}

/** Ways of getting out that are possible off this kind of ball. */
export function possibleWickets(extra: string | null): string[] {
  if (extra === 'No-Ball') return ['Run Out'];
  if (extra === 'Wide') return ['Run Out', 'Stumped', 'Hit Wicket'];
  return extra === 'Penalty Runs' ? [] : WICKETS;
}

export function needsFielder(wicket: string | null): boolean {
  return wicket === 'Caught' || wicket === 'Stumped' || wicket === 'Run Out';
}

/** Batsmen for the next ball: they change ends on odd runs and after an over; the one who is out leaves. */
export function nextBatsmen(
  striker: number | null,
  nonStriker: number | null,
  runs: number,
  extra: string | null,
  overFinished: boolean,
  dismissed: number | null,
): [number | null, number | null] {
  const ranOdd = extra !== 'Penalty Runs' && runs % 2 === 1;
  const pair: [number | null, number | null] = ranOdd !== overFinished ? [nonStriker, striker] : [striker, nonStriker];
  return [pair[0] === dismissed ? null : pair[0], pair[1] === dismissed ? null : pair[1]];
}
