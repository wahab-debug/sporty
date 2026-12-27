import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../environments/environment';
import { requireLogin } from '../guard/auth.guard';
import { authInterceptor } from '../shared/auth.interceptor';
import { AuthService } from './auth.service';

describe('login', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  const warning = jasmine.createSpy('warning');

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', children: [] }]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: ToastrService, useValue: { warning } },
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const login = (role: string) => {
    auth.login('2021-Arid-0001', 'password').subscribe();
    http
      .expectOne(environment.apiBaseUrl + 'user/login')
      .flush({ token: 'abc', id: 1, name: 'A', registration_no: '2021-Arid-0001', role });
  };
  const canOpen = (...roles: string[]) =>
    TestBed.runInInjectionContext(() =>
      requireLogin(...roles)({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  it('sends the token to our API only', () => {
    login('User');
    TestBed.inject(HttpClient).get(environment.apiBaseUrl + 'team/getUserAppliedTeams').subscribe();
    TestBed.inject(HttpClient).get('https://other.example/api').subscribe();
    const own = http.expectOne(environment.apiBaseUrl + 'team/getUserAppliedTeams');
    expect(own.request.headers.get('Authorization')).toBe('Bearer abc');
    expect(http.expectOne('https://other.example/api').request.headers.has('Authorization')).toBeFalse();
  });

  it('never keeps the password and forgets everything on logout', () => {
    login('Admin');
    expect(JSON.stringify(sessionStorage)).not.toContain('password');
    auth.logout();
    expect(sessionStorage.length).toBe(0);
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('logs out when the server no longer accepts the token', () => {
    login('User');
    TestBed.inject(HttpClient).get(environment.apiBaseUrl + 'x').subscribe({ error: () => {} });
    http.expectOne(environment.apiBaseUrl + 'x').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('guards pages by role', () => {
    expect(canOpen('Admin') instanceof UrlTree).toBeTrue();
    login('User');
    expect(canOpen()).toBeTrue();
    expect(canOpen('User', 'Captain')).toBeTrue();
    expect(canOpen('Admin') instanceof UrlTree).toBeTrue();
    expect(warning).toHaveBeenCalled();
  });
});
