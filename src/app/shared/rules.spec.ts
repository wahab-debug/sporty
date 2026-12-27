import { knockoutRounds } from '../components/schedules/bracket';
import { nextBatsmen, possibleWickets, splitRuns } from '../components/scoring/sc-cricket/cricket-rules';
import { enrolmentProblem, suggestTeamType } from '../components/enroll-team/team-size';
import { LOGO_SIZE, preparePicture } from './picture';
import { errorText, imageProblem, localDateTime, resultText, serverImage } from './helpers';

describe('cricket rules', () => {
  it('splits runs and extras', () => {
    expect(splitRuns(4, null)).toEqual({ runs_scored: 4, extra_runs: 0 });
    expect(splitRuns(6, 'No-Ball')).toEqual({ runs_scored: 6, extra_runs: 1 });
    expect(splitRuns(0, 'Wide')).toEqual({ runs_scored: 0, extra_runs: 1 });
    expect(splitRuns(2, 'Wide')).toEqual({ runs_scored: 0, extra_runs: 3 });
    expect(splitRuns(2, 'Byes')).toEqual({ runs_scored: 0, extra_runs: 2 });
  });

  it('changes ends on odd runs and after an over', () => {
    expect(nextBatsmen(1, 2, 0, null, false, null)).toEqual([1, 2]);
    expect(nextBatsmen(1, 2, 1, null, false, null)).toEqual([2, 1]);
    expect(nextBatsmen(1, 2, 0, null, true, null)).toEqual([2, 1]);
    expect(nextBatsmen(1, 2, 1, null, true, null)).toEqual([1, 2]);
    expect(nextBatsmen(1, 2, 1, 'Wide', false, null)).toEqual([2, 1]);
    expect(nextBatsmen(1, 2, 5, 'Penalty Runs', false, null)).toEqual([1, 2]);
  });

  it('removes the batsman who is out', () => {
    expect(nextBatsmen(1, 2, 0, null, false, 1)).toEqual([null, 2]);
    expect(nextBatsmen(1, 2, 1, null, false, 2)).toEqual([null, 1]);
  });

  it('allows only possible wickets', () => {
    expect(possibleWickets(null)).toContain('LBW');
    expect(possibleWickets('No-Ball')).toEqual(['Run Out']);
    expect(possibleWickets('Wide')).not.toContain('Bowled');
  });
});

describe('knock-out rounds', () => {
  it('has one match less than teams and ends with the final', () => {
    [4, 8, 16, 32].forEach((teams) => {
      const rounds = knockoutRounds(teams);
      expect(rounds.length).toBe(teams - 1);
      expect(rounds.at(-1)).toBe('Final');
    });
    expect(knockoutRounds(8).filter((round) => round === 'Quarter Final').length).toBe(4);
    expect(knockoutRounds(6)).toEqual([]);
  });
});

describe('enrolment', () => {
  it('suggests the team type', () => {
    expect(suggestTeamType('Badminton-single', 'pointbase')).toBe('SingleUser');
    expect(suggestTeamType('Table Tennis Doubles', 'pointbase')).toBe('DualUser');
    expect(suggestTeamType('Chess', 'turnbase')).toBe('SingleUser');
    expect(suggestTeamType('Cricket', 'Cricket')).toBe('TeamUser');
  });

  it('explains why a team is refused', () => {
    expect(enrolmentProblem(3)).toContain('name');
    expect(enrolmentProblem(undefined)).toBe('');
  });
});

describe('helpers', () => {
  it('describes every result', () => {
    expect(resultText(null, 1, 'A', 'B')).toBe('Match not started');
    expect(resultText(0, 1, 'A', 'B')).toBe('Match is being played');
    expect(resultText(-1, 1, 'A', 'B')).toBe('Match drawn');
    expect(resultText(1, 1, 'A', 'B')).toBe('Winner: A');
    expect(resultText(2, 1, 'A', 'B')).toBe('Winner: B');
  });

  it('builds picture addresses', () => {
    expect(serverImage('/uploads/a.png', 'Resources')).toMatch(/\/Resources\/uploads\/a\.png$/);
    expect(serverImage('uploads\\a.png')).toMatch(/\/uploads\/a\.png$/);
    expect(serverImage(null)).toBe('');
  });

  it('shows the message of the server', () => {
    expect(errorText({ status: 400, error: { Message: 'No' } })).toBe('No');
    expect(errorText({ status: 0 })).toContain('reach the server');
    expect(errorText({ status: 500, error: '<html>' }, 'Oops')).toBe('Oops');
  });

  it('checks pictures and formats local time', () => {
    expect(imageProblem(new File(['x'], 'a.png', { type: 'image/png' }), 2)).toBe('');
    expect(imageProblem(new File(['x'], 'a.svg', { type: 'image/svg+xml' }), 2)).not.toBe('');
    expect(localDateTime(new Date(2026, 0, 2, 3, 4, 5))).toBe('2026-01-02T03:04:05');
  });
});

describe('pictures', () => {
  const draw = (width: number, height: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return new Promise<File>((resolve) => canvas.toBlob((blob) => resolve(new File([blob!], 'a.png', { type: 'image/png' }))));
  };

  it('makes large pictures small and WebP', async () => {
    const picture = await preparePicture(await draw(1000, 500), 2, LOGO_SIZE);
    const size = await createImageBitmap(picture);
    expect(picture.type).toBe('image/webp');
    expect([size.width, size.height]).toEqual([256, 128]);
  });

  it('refuses other files', async () => {
    await expectAsync(preparePicture(new File(['x'], 'a.pdf', { type: 'application/pdf' }), 2, 256)).toBeRejected();
  });
});
