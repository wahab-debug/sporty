import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../service/auth.service';
import { errorText } from '../../../shared/helpers';

@Component({
  selector: 'app-edit-user',
  templateUrl: './edit-user.component.html',
  styleUrl: './edit-user.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditUserComponent implements OnInit {
  userDetail = { id: 0, name: '', registration_no: '', role: '', password: '' };
  saving = false;
  private originalRegNo = ''; // the server finds the user by the number before the change

  constructor(
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private service: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.originalRegNo = this.route.snapshot.paramMap.get('registration_no') ?? '';
    this.service.getById(this.originalRegNo).subscribe({
      next: (user) => (this.userDetail = { ...this.userDetail, ...user }),
      error: (err) => this.toastr.error(errorText(err, 'The user could not be loaded.')),
    });
  }

  onSubmit() {
    this.saving = true;
    this.service.updateData(this.originalRegNo, this.userDetail).subscribe({
      next: () => {
        this.toastr.success('User updated');
        this.router.navigate(['/userlist']);
      },
      error: (err) => {
        this.saving = false;
        this.toastr.warning(errorText(err, 'The user could not be updated.'));
      },
    });
  }
}
