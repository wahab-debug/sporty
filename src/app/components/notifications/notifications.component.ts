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

  constructor(
    private toastr: ToastrService,
    private notificationService: NotificationService,
  ) {}

  ngOnInit() {
    this.notificationService.fetchNotifications().subscribe({
      next: (res) => {
        this.loading = false;
        this.notifications = res;
      },
      error: (err) => {
        this.loading = false;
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
        this.notifications = this.notifications.filter((n) => n !== notification);
        this.toastr.success(message);
      },
      error: (err) => this.toastr.warning(errorText(err)),
    });
  }
}
