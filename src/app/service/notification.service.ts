import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly url = environment.apiBaseUrl + 'Notifications/';

  constructor(private http: HttpClient) {}

  /** Follow a match. */
  addNotification(fixtureId: number) {
    return this.http.post<string>(this.url + 'addNotification', { fixture_id: fixtureId });
  }

  /** Stop following a match. */
  removeNotification(fixtureId: number) {
    return this.http.delete<string>(this.url + 'removeNotification?fixtureId=' + fixtureId);
  }

  markAsRead(fixtureId: number) {
    return this.http.put(this.url + 'markAsRead?fixtureId=' + fixtureId, null);
  }

  /** One page of the matches the logged-in user follows. */
  fetchNotifications(page: number) {
    return this.http.get<{ total: number; items: any[] }>(this.url + 'fetchNotifications', { params: { page } });
  }

  /** Ids of all matches the logged-in user follows. */
  followedMatches() {
    return this.http.get<number[]>(this.url + 'followedMatches');
  }
}
