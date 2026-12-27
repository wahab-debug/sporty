import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NavbarComponent {
  constructor(
    private service: AuthService,
    private router: Router,
  ) {}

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
