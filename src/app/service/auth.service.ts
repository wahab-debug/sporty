import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoginResponse {
  id: number;
  name: string;
  registration_no: string;
  role: string;
}

export interface UserPage {
  total: number;
  items: LoginResponse[];
}

/**
 * The login itself is a cookie that scripts cannot read; the server sets and checks it.
 * Only the name and role are kept here, to know which links and pages to show.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly url = environment.apiBaseUrl + 'user/';
  private static readonly keys = ['id', 'name', 'registration_no', 'role'] as const;

  constructor(private http: HttpClient) {}

  login(registration_no: string, password: string) {
    return this.http
      .post<LoginResponse>(this.url + 'login', { registration_no, password })
      .pipe(tap((user) => AuthService.keys.forEach((key) => localStorage.setItem(key, String(user[key])))));
  }

  /** Also asks the server to remove the login cookie. */
  logout() {
    if (!this.isLoggedIn()) return;
    this.forget();
    this.http.post(this.url + 'logout', null).subscribe({ error: () => {} });
  }

  forget() {
    AuthService.keys.forEach((key) => localStorage.removeItem(key));
  }

  get registrationNo(): string {
    return localStorage.getItem('registration_no') ?? '';
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('role');
  }

  getUserRole(): string {
    return this.isLoggedIn() ? (localStorage.getItem('role') ?? '') : '';
  }

  getUsers(filter: { search?: string; role?: string; page?: number; pageSize?: number }) {
    return this.http.get<UserPage>(this.url + 'userlist', { params: filter });
  }

  /** Sport run by the logged-in event manager. */
  getEmSport() {
    return this.http.get<string>(this.url + 'getEmSport');
  }

  getEventManagers() {
    return this.http.get(this.url + 'getEventManagers');
  }

  /** Gender of the logged-in student, as a list with at most one value. */
  HandleUser() {
    return this.http.get<string[]>(this.url + 'HandleUser');
  }

  getById(registrationNo: string) {
    return this.http.get(this.url + 'getById/' + encodeURIComponent(registrationNo));
  }

  registerData(inputData: any) {
    return this.http.post(this.url + 'postuser', inputData);
  }

  updateData(registrationNo: string, inputData: any) {
    return this.http.post(this.url + 'updateUser/' + encodeURIComponent(registrationNo), inputData);
  }

  removeData(registrationNo: string) {
    return this.http.delete(this.url + 'deleteUser/' + encodeURIComponent(registrationNo));
  }
}
