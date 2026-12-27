import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../service/auth.service';
import { errorText } from '../../shared/helpers';

const HOME_PAGES: Record<string, string> = { Captain: '/my-team', User: '/allsports' };

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoginComponent implements OnInit {
  loginObj = { registration_no: '', password: '' };
  busy = false;

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private service: AuthService,
  ) {}

  ngOnInit(): void {
    this.service.logout();
  }

  onLogin() {
    this.busy = true;
    this.service.login(this.loginObj.registration_no.trim(), this.loginObj.password).subscribe({
      next: (user) => this.router.navigate([HOME_PAGES[user.role] ?? '/']),
      error: (err) => {
        this.busy = false;
        this.toastr.warning(errorText(err, 'Login failed. Please try again.'));
      },
    });
  }
}
