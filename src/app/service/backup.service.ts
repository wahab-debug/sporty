import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface Backup {
  name: string;
  size: number;
  created: string;
}

@Injectable({
  providedIn: 'root',
})
export class BackupService {
  private readonly url = environment.apiBaseUrl + 'backup/';
  readonly picturesUrl = this.url + 'pictures';

  constructor(private http: HttpClient) {}

  list() {
    return this.http.get<Backup[]>(this.url + 'list');
  }

  create() {
    return this.http.post<string>(this.url + 'create', null);
  }

  downloadUrl(name: string): string {
    return this.url + 'download?name=' + encodeURIComponent(name);
  }
}
