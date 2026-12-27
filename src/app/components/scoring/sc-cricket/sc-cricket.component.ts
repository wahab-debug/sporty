import { ChangeDetectionStrategy, Component, ElementRef, inject, ViewChild } from '@angular/core';
import { CricketspecialService } from '../../../service/cricketspecial.service';
import { errorText, readAsDataUrl } from '../../../shared/helpers';
import { PHOTO_SIZE, preparePicture } from '../../../shared/picture';
import { MatchPlayer, MatchScoring } from '../match-scoring';
import { EXTRAS, needsFielder, nextBatsmen, possibleWickets, splitRuns } from './cricket-rules';

/** Score of one team as kept by the server. */
interface Innings {
  team_id: number;
  runs: number;
  wickets: number;
  over: number;
  ball: number;
  overs: string;
  deliveries: number;
  dismissed: number[];
  last: { striker_id: number; non_striker_id: number; bowler_id: number } | null;
}

@Component({
  selector: 'app-sc-cricket',
  templateUrl: './sc-cricket.component.html',
  styleUrl: './sc-cricket.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScCricketComponent extends MatchScoring {
  private readonly cricket = inject(CricketspecialService);
  @ViewChild('imagePicker') imagePicker?: ElementRef<HTMLInputElement>;

  readonly extraTypes = EXTRAS;
  readonly runOptions = [0, 1, 2, 3, 4, 5, 6, 7];
  readonly needsFielder = needsFielder;
  readonly end = (tieWinnerId?: number) => this.scoring.UpdateCricketWinner(this.fixtureId, tieWinnerId);

  innings: Innings[] = [];
  batting = 0; // 0 or 1: position of the batting team
  oversPerInnings = 4;

  striker: number | null = null;
  nonStriker: number | null = null;
  bowler: number | null = null;
  previousBowler: number | null = null; // bowled the last over, so may not bowl this one

  runs = 0;
  extra: string | null = null;
  wicket: string | null = null;
  dismissed: number | null = null;
  fielder: number | null = null;
  image = '';
  saving = false;

  protected override onTeamsLoaded() {
    this.loadInnings();
  }

  /** The score always comes from the server, so a page reload or a second device continues at the right ball. */
  loadInnings() {
    this.cricket.inningsState(this.fixtureId).subscribe({
      next: (res) => {
        this.innings = res as Innings[];
        // Continue with the team that batted last.
        this.selectTeam(this.innings[1]?.deliveries > 0 ? 1 : 0);
      },
      error: (err) => this.toastr.error(errorText(err, 'The score could not be loaded.')),
    });
  }

  get current(): Innings | undefined {
    return this.innings[this.batting];
  }

  get batsmen(): MatchPlayer[] {
    const out = this.current?.dismissed ?? [];
    return (this.teams[this.batting]?.players ?? []).filter((player) => !out.includes(player.playerId));
  }

  get fielders(): MatchPlayer[] {
    return this.teams[1 - this.batting]?.players ?? [];
  }

  get wicketTypes(): string[] {
    return possibleWickets(this.extra);
  }

  get inningsFinished(): string {
    if (!this.current) return '';
    if (this.current.over >= this.oversPerInnings) return `All ${this.oversPerInnings} overs are bowled.`;
    const players = this.teams[this.batting].players.length;
    return players > 0 && this.batsmen.length < 2 ? 'The team is all out.' : '';
  }

  selectTeam(index: number) {
    this.batting = index;
    const last = this.current?.last;
    const isOut = (id?: number) => id == null || !!this.current?.dismissed.includes(id);
    this.striker = isOut(last?.striker_id) ? null : last!.striker_id;
    this.nonStriker = isOut(last?.non_striker_id) ? null : last!.non_striker_id;
    const overStarts = this.current?.ball === 1;
    this.bowler = overStarts ? null : (last?.bowler_id ?? null);
    this.previousBowler = overStarts ? (last?.bowler_id ?? null) : null;
    this.resetBall();
    if (last) this.toastr.info('Check who is on strike before you continue.');
  }

  onExtraChange() {
    if (this.wicket && !this.wicketTypes.includes(this.wicket)) this.wicket = null;
    this.onWicketChange();
  }

  onWicketChange() {
    // Only a run out can remove the non-striker.
    this.dismissed = this.wicket ? this.striker : null;
    if (!needsFielder(this.wicket)) this.fielder = null;
  }

  playerName(id: number | null): string {
    return this.teams[this.batting]?.players.find((player) => player.playerId === id)?.playerName ?? '';
  }

  async onImage(input: HTMLInputElement) {
    const file = input.files?.[0];
    this.image = '';
    if (!file) return;
    this.saving = true; // nothing can be sent before the picture is ready
    try {
      this.image = await readAsDataUrl(await preparePicture(file, 5, PHOTO_SIZE));
    } catch (err) {
      this.toastr.warning((err as Error).message);
      input.value = '';
    } finally {
      this.saving = false;
    }
  }

  private problem(): string {
    if (!this.striker || !this.nonStriker) return 'Select the striker and the non-striker.';
    if (this.striker === this.nonStriker) return 'Striker and non-striker cannot be the same.';
    if (!this.bowler) return 'Select a bowler.';
    if (this.extra && this.extra !== 'No-Ball' && this.extra !== 'Wide' && this.runs === 0) {
      return `Select how many ${this.extra.toLowerCase()} there were.`;
    }
    return this.wicket && !this.dismissed ? 'Select who is out.' : '';
  }

  submitScore() {
    const problem = this.problem();
    if (problem || !this.current) {
      this.toastr.warning(problem || 'The score is still loading.');
      return;
    }
    const before = this.current;
    const dismissed = this.wicket
      ? this.wicket === 'Run Out'
        ? this.dismissed
        : this.striker
      : null;
    this.saving = true;
    this.cricket
      .AddCricketScore({
        fixture_id: this.fixtureId,
        team_id: this.teams[this.batting].teamid,
        deliveries_before: before.deliveries,
        striker_id: this.striker,
        non_striker_id: this.nonStriker,
        bowler_id: this.bowler,
        ...splitRuns(this.runs, this.extra),
        extras: this.extra,
        wicket_type: this.wicket,
        dismissed_player_id: dismissed,
        fielder_id: this.fielder,
        image_Path: this.image,
      })
      .subscribe({
        next: (res) => {
          const after = res as Innings;
          const overFinished = after.over > before.over;
          this.innings[this.batting] = after;
          [this.striker, this.nonStriker] = nextBatsmen(
            this.striker,
            this.nonStriker,
            this.runs,
            this.extra,
            overFinished,
            dismissed,
          );
          if (overFinished) {
            this.previousBowler = this.bowler;
            this.bowler = null;
          }
          this.resetBall();
          this.saving = false;
          this.toastr.success(`${after.runs}/${after.wickets} after ${after.overs} overs`);
        },
        error: (err) => {
          this.saving = false;
          this.toastr.error(errorText(err, 'The ball could not be saved.'));
          if (err.status === 409) this.loadInnings();
        },
      });
  }

  private resetBall() {
    this.runs = 0;
    this.extra = null;
    this.wicket = null;
    this.dismissed = null;
    this.fielder = null;
    this.image = '';
    if (this.imagePicker) this.imagePicker.nativeElement.value = '';
  }

  chooseManOfTheMatch() {
    this.router.navigate(['/gistAdd', this.game, 'match', this.fixtureId]);
  }
}
