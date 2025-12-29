import { Component } from '@angular/core';
import { Footer } from "../footer/footer";
import { CommonModule } from '@angular/common';
import { Backendconnection } from '../../backendconnection';
import { FormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * All possible report modes used by the UI
 * (must match HTML conditions exactly)
 */
type ReportType =
  | 'ALL'
  | 'INCOME'
  | 'EXPENSE'
  | 'CATEGORY'
  | 'MODE'
  | 'USER'
  | 'MONTHLY'
  | 'Top_Spenders'
  | 'High_Value'
  | 'Deleted_transaction'
  | 'Deleted_Users';

@Component({
  selector: 'app-reports',
  imports: [Footer, CommonModule, FormsModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports {

  /* =========================
     DATA STORES
  ========================= */

  /** Active (non-deleted) transactions */
  transactions: any[] = [];


  /** Deleted transactions (is_active = 0) */
  deletedTransactions: any[] = [];

  /** What is currently rendered in the table */
  filteredTransactions: any[] = [];

  /* =========================
     USER / SESSION
  ========================= */

  userid: number = 0;
  usertype: string | null = '';

  /* =========================
     FILTER / UI STATE
  ========================= */

  searchText = '';
  startDate: string = '';
  endDate: string = '';

  activeReport: ReportType = 'ALL';
  showSummary = true;

  /* =========================
     SUMMARY TOTALS
  ========================= */

  totalIncome = 0;
  totalExpense = 0;

  /* =========================
     DROPDOWN VALUES
  ========================= */

  categories: string[] = [];
  modes: string[] = [];
  users: string[] = [];
  years: number[] = [];

  selectedCategory = '';
  selectedMode = '';
  selectedUser = '';
  selectedYear = new Date().getFullYear();

  constructor(private backend: Backendconnection) { }

  /* =========================
     INITIAL LOAD
  ========================= */

  ngOnInit() {
    this.userid = Number(sessionStorage.getItem('userid'));
    this.usertype = String(sessionStorage.getItem('usertype'));

    this.backend.gettransaction(this.userid, this.usertype).subscribe(res => {
      if (!res.success) return;

      // Split once. Never think about it again.
      const all = res.data.sort(
        (a: any, b: any) =>
          new Date(b.date_time).getTime() - new Date(a.date_time).getTime()
      );

      this.transactions = all.filter((t: any) => t.is_active === 1);
      this.deletedTransactions = all.filter((t: any) => t.is_active === 0);

      this.filteredTransactions = [...this.transactions];

      // Populate dropdown filters from ACTIVE data only
      this.categories = [...new Set(this.transactions.map(t => t.category))];
      this.modes = [...new Set(this.transactions.map(t => t.mode))];
      this.users = [...new Set(this.transactions.map(t => t.name))];

      this.updateTotals();
    });
  }

  /* =========================
     UNDO DELETE (ADMIN ONLY)
  ========================= */

  undoDeletionTransaction(t: any) {
    if (this.usertype !== 'admin') {
      alert('You are not authorized to restore this transaction.');
      return;
    }

    if (!confirm('This will restore this transaction. Continue?')) return;

    this.backend.undoDeleteTransaction({
      action: 'UNDO_DELETE_TRANSACTION',
      transaction_id: t.transaction_id,
      userid: this.userid,
      usertype: this.usertype!
    }).subscribe(res => {
      if (!res.success) return;

      // Move transaction from deleted → active
      this.deletedTransactions =
        this.deletedTransactions.filter(x => x.transaction_id !== t.transaction_id);

      t.is_active = 1;
      this.transactions.unshift(t);

      this.showDeletedTransaction();
    });
  }

  /* =========================
     SEARCH
  ========================= */

  applySearch() {
    const q = this.searchText.trim().toLowerCase();

    this.filteredTransactions = q
      ? this.transactions.filter(t =>
        Object.values(t).some(v =>
          String(v).toLowerCase().includes(q)
        )
      )
      : [...this.transactions];

    this.updateTotals();
  }

  /* =========================
     TOTALS
  ========================= */

  updateTotals() {
    this.totalIncome = this.filteredTransactions
      .filter(t => t.type === 'CREDIT')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    this.totalExpense = this.filteredTransactions
      .filter(t => t.type === 'DEBIT')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  /* =========================
     REPORT SWITCHES
  ========================= */

  loadDefaultReport() {
    this.activeReport = 'ALL';
    this.filteredTransactions = [...this.transactions];
    this.showSummary = true;
    this.updateTotals();
  }

  showIncomeReport() {
    this.activeReport = 'INCOME';
    this.filteredTransactions = this.transactions.filter(t => t.type === 'CREDIT');
    this.showSummary = false;
    this.updateTotals();
  }

  showExpenseReport() {
    this.activeReport = 'EXPENSE';
    this.filteredTransactions = this.transactions.filter(t => t.type === 'DEBIT');
    this.showSummary = false;
    this.updateTotals();
  }

  showCategoryReport() {
    this.activeReport = 'CATEGORY';
    this.filteredTransactions = [...this.transactions].sort((a, b) =>
      a.category.localeCompare(b.category)
    );
    this.showSummary = false;
    this.updateTotals();
  }

  showModeReport() {
    this.activeReport = 'MODE';
    this.filteredTransactions = [...this.transactions].sort((a, b) =>
      a.mode.localeCompare(b.mode)
    );
    this.showSummary = false;
    this.updateTotals();
  }

  showUserReport() {
    this.activeReport = 'USER';
    this.filteredTransactions = [...this.transactions].sort(
      (a, b) => a.userid - b.userid
    );
    this.showSummary = false;
    this.updateTotals();
  }

  showMonthlyReport() {
    this.activeReport = 'MONTHLY';
    const month = new Date().getMonth();

    this.filteredTransactions = this.transactions.filter(t =>
      new Date(t.date_time).getMonth() === month
    );
    this.showSummary = false;
    this.updateTotals();
  }

  showTopSpenders() {
    this.activeReport = 'Top_Spenders';
    this.filteredTransactions = [...this.transactions]
      .sort((a, b) => Number(b.amount) - Number(a.amount))
      .slice(0, 10);
    this.showSummary = false;
    this.updateTotals();
  }

  showHighValueReport() {
    this.activeReport = 'High_Value';
    this.filteredTransactions = this.transactions.filter(
      t => Number(t.amount) >= 5000
    );
    this.showSummary = false;
    this.updateTotals();
  }

  showDeletedTransaction() {
    this.activeReport = 'Deleted_transaction';
    this.filteredTransactions = [...this.deletedTransactions];
    this.showSummary = false;
    this.updateTotals();
  }

  /* =========================
     DATE RANGE
  ========================= */

  applyDateFilter() {
    if (!this.startDate || !this.endDate) return;

    const start = new Date(this.startDate);
    const end = new Date(this.endDate);

    this.filteredTransactions = this.transactions.filter(t => {
      const d = new Date(t.date_time);
      return d >= start && d <= end;
    });

    this.showSummary = false;
    this.updateTotals();
  }

  /* =========================
     DROPDOWN FILTERS
  ========================= */

  applyCategoryFilter() {
    this.filteredTransactions = this.selectedCategory
      ? this.transactions.filter(t => t.category === this.selectedCategory)
      : [...this.transactions];
  }

  applyModeFilter() {
    this.filteredTransactions = this.selectedMode
      ? this.transactions.filter(t => t.mode === this.selectedMode)
      : [...this.transactions];
  }

  applyUserFilter() {
    this.filteredTransactions = this.selectedUser
      ? this.transactions.filter(t => t.name === this.selectedUser)
      : [...this.transactions];
  }

  applyMonthlyFilter() {
    this.filteredTransactions = this.transactions.filter(t =>
      new Date(t.date_time).getFullYear() === this.selectedYear
    );
  }

  /* =========================
     QUICK FILTER BUTTONS
  ========================= */

  showAll() {
    this.activeReport = 'ALL';
    this.filteredTransactions = [...this.transactions];
    this.showSummary = true;
    this.updateTotals();
  }

  showDebitReport() {
    this.activeReport = 'EXPENSE';
    this.filteredTransactions = this.transactions.filter(t => t.type === 'DEBIT');
    this.showSummary = false;
    this.updateTotals();
  }

  showCreditReport() {
    this.activeReport = 'INCOME';
    this.filteredTransactions = this.transactions.filter(t => t.type === 'CREDIT');
    this.showSummary = false;
    this.updateTotals();
  }

  /* =========================
     PDF EXPORT
  ========================= */

  downloadPDF() {
    const doc = new jsPDF('p', 'mm', 'a4');

    doc.text('Transaction Report', 14, 10);

    autoTable(doc, {
      head: [[
        'Sl No', 'User ID', 'Name', 'Amount',
        'Type', 'Mode', 'Category', 'Description', 'Date'
      ]],
      body: this.filteredTransactions.map((t, i) => [
        i + 1,
        t.userid,
        t.name,
        t.amount,
        t.type,
        t.mode,
        t.category,
        t.description,
        this.formatDate(t.date_time),
      ]),
      startY: 20,
      styles: { fontSize: 8 }
    });
-
    doc.save('Transaction_Report.pdf');
  }

  formatDate(dateStr: string): string {
    return dateStr
      ? new Date(dateStr).toLocaleDateString('en-GB')
      : '-';
  }
}
