import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

/** Response times in milliseconds. */
export interface Speed {
  action: string;
  requests: number;
  errors: number;
  p50: number;
  p95: number;
  slowest: number;
}

export interface ServerReport {
  total: Speed;
  actions: Speed[];
  errors: { time: string; id: string | null; action: string; error: string | null }[];
  /** False when a day had more requests than the log can hold. */
  complete: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class MonitorService {
  constructor(private http: HttpClient) {}

  summary(hours: number) {
    return this.http.get<ServerReport>(environment.apiBaseUrl + 'monitor/summary', { params: { hours } });
  }
}
