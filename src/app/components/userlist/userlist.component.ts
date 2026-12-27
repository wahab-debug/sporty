import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../service/auth.service';
import { errorText } from '../../shared/helpers';

@Component({
  selector: 'app-userlist',
  templateUrl: './userlist.component.html',
  styleUrl: './userlist.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UserlistComponent implements OnInit {
  userList: any[] = [];

  constructor(
    private service: AuthService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.service.getAllUsers().subscribe({
      next: (res) => (this.userList = res as any[]),
      error: (err) => this.toastr.error(errorText(err, 'The users could not be loaded.')),
    });
  }
}
