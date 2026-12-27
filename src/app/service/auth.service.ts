import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoginResponse {
  token: string;
  id: number;
  name: string;
  registration_no: string;
  role: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly url = environment.apiBaseUrl + 'user/';
  private static readonly keys = ['token', 'id', 'name', 'registration_no', 'role'] as const;

  constructor(private http: HttpClient) {}

  login(registration_no: string, password: string) {
    return this.http
      .post<LoginResponse>(this.url + 'login', { registration_no, password })
      .pipe(tap((user) => AuthService.keys.forEach((key) => sessionStorage.setItem(key, String(user[key])))));
  }

  logout() {
    AuthService.keys.forEach((key) => sessionStorage.removeItem(key));
  }

  get token(): string | null {
    return sessionStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  getUserRole(): string {
    return this.isLoggedIn() ? (sessionStorage.getItem('role') ?? '') : '';
  }

  getAllUsers() {
    return this.http.get(this.url + 'userlist');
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
