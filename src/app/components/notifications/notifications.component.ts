import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { NotificationService } from '../../service/notification.service';
import { errorText } from '../../shared/helpers';

interface MatchNotification {
  FixtureId: number;
  IsRead: number;
  Team1Name: string;
  Team2Name: string;
  MatchType: string;
  MatchDate: string;
  WinnerTeam: string;
}

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NotificationsComponent implements OnInit {
  notifications: MatchNotification[] = [];
  loading = true;
  failed = false;
  page = 1;
  total = 0;

  constructor(
    private toastr: ToastrService,
    private notificationService: NotificationService,
  ) {}

  ngOnInit() {
    this.loadPage(1);
  }

  loadPage(page: number) {
    this.loading = true;
    this.notificationService.fetchNotifications(page).subscribe({
      next: (res) => {
        this.loading = false;
        this.failed = false;
        this.page = page;
        this.total = res.total;
        this.notifications = res.items;
      },
      error: (err) => {
        this.loading = false;
        this.failed = true;
        this.toastr.error(errorText(err, 'The notifications could not be loaded.'));
      },
    });
  }

  markAsRead(notification: MatchNotification) {
    if (notification.IsRead) return;
    notification.IsRead = 1;
    this.notificationService.markAsRead(notification.FixtureId).subscribe({
      error: (err) => {
        notification.IsRead = 0;
        this.toastr.warning(errorText(err));
      },
    });
  }

  /** The match disappears at once and comes back if the server refuses. */
  unfollow(notification: MatchNotification) {
    this.notifications = this.notifications.filter((n) => n !== notification);
    this.loading = this.notifications.length === 0; // no "empty" message before the page is loaded again
    this.notificationService.removeNotification(notification.FixtureId).subscribe({
      next: (message) => {
        this.toastr.success(message);
        // The last match of a page: show the page before it.
        this.loadPage(this.notifications.length === 0 ? Math.max(1, this.page - 1) : this.page);
      },
      error: (err) => {
        this.loadPage(this.page);
        this.toastr.warning(errorText(err));
      },
    });
  }
}
