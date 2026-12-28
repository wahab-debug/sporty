import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserlistComponent } from './components/userlist/userlist.component';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { RegisterComponent } from './components/register/register.component';
import { BackupsComponent } from './components/backups/backups.component';
import { MonitoringComponent } from './components/monitoring/monitoring.component';
import { requireLogin } from './guard/auth.guard';
import { SessionsComponent } from './components/sessions/sessions.component';
import { AddsessionComponent } from './components/sessions/addsession/addsession.component';
import { AddsportComponent } from './components/sessions/sports/addsport/addsport.component';
import { SportsComponent } from './components/sessions/sports/sports.component';
import { GamesComponent } from './components/sessions/sports/games/games.component';
import { OffergamesComponent } from './components/sessions/offergames/offergames.component';
import { EditUserComponent } from './components/userlist/edit-user/edit-user.component';
import { TeamComponent } from './components/team/team.component';
import { EditTeamComponent } from './components/team/edit-team/edit-team.component';
import { AddteamComponent } from './components/team/addteam/addteam.component';
import { PlayerComponent } from './components/team/player/player.component';
import { SchedulesComponent } from './components/schedules/schedules.component';
import { EnrollTeamComponent } from './components/enroll-team/enroll-team.component';
import { CreateScheduleComponent } from './components/schedules/create-schedule/create-schedule.component';
import { GameRulesComponent } from './components/game-rules/game-rules.component';
import { GameRulesModComponent } from './components/game-rules/game-rules-mod/game-rules-mod.component';
import { ScoringComponent } from './components/scoring/scoring.component';
import { ScoreboardComponent } from './components/scoreboard/scoreboard.component';
import { UpdateScheduleComponent } from './components/schedules/update-schedule/update-schedule.component';
import { PerformanceGistComponent } from './components/scoring/sc-cricket/performance-gist/performance-gist.component';
import { InstructionsallComponent } from './components/game-rules/instructionsall/instructionsall.component';
import { PerballupdateComponent } from './components/scoreboard/cricketscore/perballupdate/perballupdate.component';
import { SessionsummaryComponent } from './components/sessionsummary/sessionsummary.component';
import { MotmComponent } from './components/scoreboard/motm/motm.component';
import { SearchbarsComponent } from './components/searchbars/searchbars.component';
import { NotificationsComponent } from './components/notifications/notifications.component';
import { TaskworkComponent } from './components/taskwork/taskwork.component';

const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'userlist', component: UserlistComponent, canActivate: [requireLogin('Admin')] },
  { path: 'userlist/edit/:registration_no', component: EditUserComponent, canActivate: [requireLogin('Admin')] },
  { path: 'session', component: SessionsComponent },
  { path: 'addsession', component: AddsessionComponent, canActivate: [requireLogin('Admin')] },
  { path: 'addsport', component: AddsportComponent, canActivate: [requireLogin('Admin')] },
  { path: 'appgames', component: GamesComponent, canActivate: [requireLogin('Admin')] },
  { path: 'offergames', component: OffergamesComponent, canActivate: [requireLogin('Admin')] },
  { path: 'sessionsummary', component: SessionsummaryComponent, canActivate: [requireLogin('Admin')] },
  { path: 'backups', component: BackupsComponent, canActivate: [requireLogin('Admin')] },
  { path: 'monitoring', component: MonitoringComponent, canActivate: [requireLogin('Admin')] },
  { path: 'rules', component: GameRulesComponent, canActivate: [requireLogin('Admin')] },
  { path: 'allsports', component: SportsComponent },
  { path: 'allsports/schedules/:game', component: SchedulesComponent },
  { path: 'schedules/:game', component: SchedulesComponent },
  { path: 'schedules/create-schedule/:game', component: CreateScheduleComponent, canActivate: [requireLogin('Mod')] },
  { path: 'schedules/update-schedule/:game', component: UpdateScheduleComponent, canActivate: [requireLogin('Mod')] },
  { path: 'scoring/:game/match/:id', component: ScoringComponent, canActivate: [requireLogin('Mod')] },
  { path: 'gistAdd/:game/match/:id', component: PerformanceGistComponent, canActivate: [requireLogin('Mod')] },
  { path: 'mod-rules', component: GameRulesModComponent, canActivate: [requireLogin('Mod')] },
  { path: 'teams', component: TeamComponent, canActivate: [requireLogin('Mod')] },
  { path: 'teams/edit/:teamid', component: EditTeamComponent, canActivate: [requireLogin('Mod')] },
  { path: 'teams/team-player/:teamid', component: PlayerComponent, canActivate: [requireLogin()] },
  { path: 'approve-teams/team-player/:teamid', component: PlayerComponent, canActivate: [requireLogin()] },
  { path: 'my-team', component: AddteamComponent, canActivate: [requireLogin('User', 'Captain')] },
  { path: 'enroll-team', component: EnrollTeamComponent, canActivate: [requireLogin('User', 'Captain')] },
  { path: 'my-notifications', component: NotificationsComponent, canActivate: [requireLogin()] },
  { path: 'search-all', component: SearchbarsComponent, canActivate: [requireLogin()] },
  { path: 'score-board/:game/match/:id', component: ScoreboardComponent },
  { path: 'perBallUpdate/:game/score/:id', component: PerballupdateComponent },
  { path: 'motm/:id', component: MotmComponent },
  { path: 'cricket-search', component: TaskworkComponent },
  { path: 'commonInstructions', component: InstructionsallComponent },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { enableViewTransitions: true, scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
