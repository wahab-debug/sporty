import { ChangeDetectionStrategy, Component, ElementRef, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NavbarComponent {
  @ViewChild('menu') private menu?: ElementRef<HTMLElement>;
  @ViewChild('menuButton') private menuButton?: ElementRef<HTMLButtonElement>;

  constructor(
    private service: AuthService,
    private router: Router,
  ) {
    // On a phone the open menu would cover the page that was just selected.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this.menu?.nativeElement.classList.contains('show')) this.menuButton?.nativeElement.click();
      });
  }

  get isLoggedIn(): boolean {
    return this.service.isLoggedIn();
  }

  get role(): string {
    return this.service.getUserRole();
  }

  toggleAuth() {
    this.service.logout();
    this.router.navigate(['/login']);
  }
}
