import { Component, ChangeDetectionStrategy, inject, signal, computed, effect } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BudgetService } from '../data-access/budget.service';
import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';

@Component({
  selector: 'app-select-budget-page',
  standalone: true,
  templateUrl: './select-budget-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectBudgetPageComponent {
  private readonly budgetService = inject(BudgetService);

  // Convert RxJS streams to signals
  readonly budgetsSig = toSignal(
    this.budgetService.allBudgets$,
    { initialValue: { overview: [] as BudgetRecord[], budgets: [] as Budget[] } }
  );

  readonly showFilter = signal(false);

  // Derived state
  readonly totalBudgets = computed(() => this.budgetsSig().budgets.length);
  readonly overviewBudgets = computed(() => this.budgetsSig().overview);

  // Example effect: log when budgets change
  private readonly logEffect = effect(() => {
    console.log('Budgets updated:', this.totalBudgets());
  });

  toogleFilter(event: boolean) {
    this.showFilter.set(event);
  }

  applyFilter(event: any) {
    // implement filter logic
  }

  openDialog(isEdit: boolean) {
    // open dialog logic
  }
}
📂 libs/features/budgetting/budgets/src/lib/select-budget-page/select-budget-page.component.html
html
<app-page>
  <div>
    <kujali-finance-toolbar>
      <kujali-finance-search-header-card header
        (toogleFilterEvent)="toogleFilter($event)"
        (searchTableEvent)="applyFilter($event)"
        [tableData]="[]">
        <div add-new>
          <button mat-flat-button (click)="openDialog(false)" class="add-new">
            <i class="bi bi-plus-circle-fill"></i>
            {{ 'HEADER-ADD-NEW' | transloco }}
          </button>
        </div>
      </kujali-finance-search-header-card>
    </kujali-finance-toolbar>

    @if (showFilter()) {
      <div class="filter-section">
        <!-- filter component -->
      </div>
    }

    <div class="table-container">
      <!-- Pass signal instead of observable -->
      <app-budget-table [budgets]="budgetsSig"></app-budget-table>
    </div>
  </div>
</app-page>
📂 libs/features/budgetting/budgets/src/lib/budget-table/budget-table.component.ts
ts
import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';

import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';
import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class BudgetTableComponent {
  // ✅ Signal-based input
  readonly budgets = input<{ overview: BudgetRecord[]; budgets: Budget[] }>({ required: true });
  readonly canPromote = input<boolean>(false);

  readonly doPromote = new EventEmitter<void>();

  dataSource = new MatTableDataSource<Budget>();
  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('sort', { static: true }) sort: MatSort;

  // Derived signals
  readonly overviewBudgets = computed(() => this.budgets().overview);
  readonly tableBudgets = computed(() => this.budgets().budgets);

  constructor(private router: Router, private dialog: MatDialog) {}

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  ngOnChanges(): void {
    this.dataSource.data = this.tableBudgets();
  }

  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) this.dataSource.paginator.firstPage();
  }

  promote() {
    if (this.canPromote()) this.doPromote.emit();
  }

  openShareBudgetDialog(parent: Budget | false): void {
    this.dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent ?? false,
    });
  }

  openCloneBudgetDialog(parent: Budget | false): void {
    this.dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false,
    });
  }

  openChildBudgetDialog(parent: Budget): void {
    let children = this.overviewBudgets().find(b => b.budget.id === parent.id)?.children;
    children = children?.map(c => c.budget);
    this.dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent, budgets: children },
    });
  }

  goToDetail(budgetId: string, action: string) {
    this.router.navigate(['budgets', budgetId, action]).then(() => this.dialog.closeAll());
  }

  deleteBudget(budget: Budget) {
    // implement deletion
  }

  translateStatus(status: number) {
    switch (status) {
      case 1: return 'BUDGET.STATUS.ACTIVE';
      case 0: return 'BUDGET.STATUS.DESIGN';
      case 9: return 'BUDGET.STATUS.NO-USE';
      case -1: return 'BUDGET.STATUS.DELETED';
      default: return '';
    }
  }
}