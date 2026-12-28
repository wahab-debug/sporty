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
    this.notificationService.markAsRead(notification.FixtureId).subscribe({
      next: () => (notification.IsRead = 1),
      error: (err) => this.toastr.warning(errorText(err)),
    });
  }

  unfollow(notification: MatchNotification) {
    this.notificationService.removeNotification(notification.FixtureId).subscribe({
      next: (message) => {
        this.toastr.success(message);
        // The last match of a page: show the page before it.
        this.loadPage(this.notifications.length === 1 ? Math.max(1, this.page - 1) : this.page);
      },
      error: (err) => this.toastr.warning(errorText(err)),
    });
  }
}
