import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../environments/environment';
import { requireLogin } from '../guard/auth.guard';
import { authInterceptor } from '../shared/auth.interceptor';
import { errorText } from '../shared/helpers';
import { AuthService } from './auth.service';

describe('login', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  const warning = jasmine.createSpy('warning');

  beforeEach(() => {
    localStorage.clear();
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
      .flush({ id: 1, name: 'A', registration_no: '2021-Arid-0001', role });
  };
  const canOpen = (...roles: string[]) =>
    TestBed.runInInjectionContext(() =>
      requireLogin(...roles)({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  it('lets the browser send the login cookie to our API only', () => {
    login('User');
    TestBed.inject(HttpClient).get(environment.apiBaseUrl + 'team/getUserAppliedTeams').subscribe();
    TestBed.inject(HttpClient).get('https://other.example/api').subscribe();
    const own = http.expectOne(environment.apiBaseUrl + 'team/getUserAppliedTeams');
    expect(own.request.withCredentials).toBeTrue();
    expect(own.request.headers.has('X-Requested-With')).toBeTrue();
    const other = http.expectOne('https://other.example/api').request;
    expect(other.withCredentials).toBeFalse();
    expect(other.headers.has('X-Requested-With')).toBeFalse();
  });

  it('never keeps the password and forgets everything on logout', () => {
    login('Admin');
    expect(JSON.stringify(localStorage)).not.toContain('password');
    auth.logout();
    http.expectOne(environment.apiBaseUrl + 'user/logout');
    expect(localStorage.length).toBe(0);
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('logs out when the server no longer accepts the login', () => {
    login('User');
    TestBed.inject(HttpClient).get(environment.apiBaseUrl + 'x').subscribe({ error: () => {} });
    http.expectOne(environment.apiBaseUrl + 'x').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('stops waiting for an answer, later for changes than for reads', () => {
    jasmine.clock().install();
    try {
      const client = TestBed.inject(HttpClient);
      const messages: string[] = [];
      const error = (err: unknown) => messages.push(errorText(err));
      client.get(environment.apiBaseUrl + 'slow').subscribe({ error });
      client.post(environment.apiBaseUrl + 'change', {}).subscribe({ error });
      const read = http.expectOne(environment.apiBaseUrl + 'slow');
      const change = http.expectOne(environment.apiBaseUrl + 'change');

      jasmine.clock().tick(44_000);
      expect(messages).toEqual([]);
      jasmine.clock().tick(2_000);
      expect(read.cancelled).toBeTrue();
      expect(change.cancelled).toBeFalse();
      expect(messages[0]).toContain('too long');
      expect(messages[0]).not.toContain('saved');

      jasmine.clock().tick(75_000);
      expect(change.cancelled).toBeTrue();
      expect(messages[1]).toContain('whether your change was saved');
    } finally {
      jasmine.clock().uninstall();
    }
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
