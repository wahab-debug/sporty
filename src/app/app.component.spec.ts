import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { RouterModule } from '@angular/router';

describe('AppComponent', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [RouterModule],
      declarations: [AppComponent, NavbarComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  const linksFor = (role?: string): string[] => {
    if (role) {
      sessionStorage.setItem('token', 'x');
      sessionStorage.setItem('role', role);
    }
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return Array.from(fixture.nativeElement.querySelectorAll('a')).map((a) => (a as HTMLElement).getAttribute('href') ?? '');
  };

  it('shows only public links to visitors', () => {
    const links = linksFor();
    expect(links).toContain('/commonInstructions');
    ['/userlist', '/teams', '/enroll-team', '/search-all'].forEach((link) => expect(links).not.toContain(link));
  });

  it('shows the links of each role', () => {
    expect(linksFor('Admin')).toContain('/userlist');
    expect(linksFor('User')).toContain('/enroll-team');
    expect(linksFor('Mod')).toContain('/schedules/create-schedule/mine');
  });
});
