import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, map, merge, Subject, Subscription, switchMap, tap } from 'rxjs';
import { AuthService, LoginResponse } from '../../service/auth.service';
import { errorText } from '../../shared/helpers';

@Component({
  selector: 'app-userlist',
  templateUrl: './userlist.component.html',
  styleUrl: './userlist.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UserlistComponent implements OnInit, OnDestroy {
  readonly pageSize = 25;
  userList: LoginResponse[] = [];
  total = 0;
  page = 1;
  searchText = '';
  loading = true;
  failed = false;
  readonly search = new Subject<string>();
  readonly goTo = new Subject<number>();
  private loader?: Subscription;

  constructor(
    private service: AuthService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    const typed = this.search.pipe(
      map((text) => text.trim()),
      debounceTime(300),
      distinctUntilChanged(),
      map(() => 1),
    );
    // switchMap drops the answer of an older search that arrives late.
    this.loader = merge(typed, this.goTo)
      .pipe(
        tap((page) => {
          this.page = page;
          this.loading = true;
        }),
        switchMap((page) =>
          this.service.getUsers({ search: this.searchText.trim(), page, pageSize: this.pageSize }).pipe(
            catchError((err) => {
              this.loading = false;
              this.failed = true;
              this.userList = [];
              this.toastr.error(errorText(err, 'The users could not be loaded.'));
              return EMPTY;
            }),
          ),
        ),
      )
      .subscribe((res) => {
        this.loading = false;
        this.failed = false;
        this.userList = res.items;
        this.total = res.total;
      });
    this.goTo.next(1);
  }

  ngOnDestroy(): void {
    this.loader?.unsubscribe();
  }
}
