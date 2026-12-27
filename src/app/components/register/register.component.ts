import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../service/auth.service';
import { errorText } from '../../shared/helpers';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RegisterComponent {
  signupObj = { name: '', registration_no: '', password: '' };
  confirmPassword = '';
  busy = false;

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private service: AuthService,
  ) {}

  onSignup() {
    this.busy = true;
    this.service.registerData(this.signupObj).subscribe({
      next: () => {
        this.toastr.success('Account created. You can log in now.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.busy = false;
        this.toastr.warning(errorText(err, 'The account could not be created.'));
      },
    });
  }
}
