import { Directive, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PlayerService } from '../../service/player.service';
import { ScoringService } from '../../service/scoring.service';
import { TeamService } from '../../service/team.service';
import { errorText, TeamRef } from '../../shared/helpers';

export interface MatchPlayer {
  playerId: number;
  playerName: string;
  reg_no: string;
}

export interface TeamWithPlayers extends TeamRef {
  players: MatchPlayer[];
}

/** What every scoring page needs: the match, its two teams and their players. */
@Directive()
export abstract class MatchScoring implements OnInit {
  protected readonly route = inject(ActivatedRoute);
  protected readonly router = inject(Router);
  protected readonly toastr = inject(ToastrService);
  protected readonly scoring = inject(ScoringService);
  private readonly teamService = inject(TeamService);
  private readonly playerService = inject(PlayerService);

  readonly fixtureId = Number(this.route.snapshot.paramMap.get('id'));
  readonly game = this.route.snapshot.paramMap.get('game') ?? '';
  teams: TeamWithPlayers[] = [];

  ngOnInit() {
    this.teamService.playingTeams(this.fixtureId).subscribe({
      next: (res: any) => {
        this.teams = [
          { teamid: res.team1Id, Tname: res.Team1, players: [] },
          { teamid: res.team2Id, Tname: res.Team2, players: [] },
        ];
        this.teams.forEach((team) =>
          this.playerService.getTeamPlayers(team.teamid).subscribe({
            next: (players) => (team.players = players),
            error: (err) => this.toastr.error(errorText(err, `The players of ${team.Tname} could not be loaded.`)),
          }),
        );
        this.onTeamsLoaded();
      },
      error: (err) => this.toastr.error(errorText(err, 'The teams could not be loaded.')),
    });
  }

  protected onTeamsLoaded() {}

  /** Saved number of goals or sets of both teams. */
  protected loadScore(type: string, field: string, target: number[]) {
    this.scoring.matchScores(this.fixtureId).subscribe({
      next: (res) => {
        const saved = res.ScoreDetails.find((detail: any) => detail.Type === type)?.Score ?? [];
        this.teams.forEach((team, i) => {
          target[i] = saved.find((score: any) => score.TeamId === team.teamid)?.[field] ?? 0;
        });
      },
      error: (err) => this.toastr.error(errorText(err, 'The saved score could not be loaded.')),
    });
  }

  showResult() {
    this.router.navigate(['/score-board', this.game, 'match', this.fixtureId]);
  }
}
