import { Component } from '@angular/core';
import { Footer } from "../footer/footer";
import { Backendconnection } from '../../backendconnection';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-correction',
  imports: [Footer, CommonModule, FormsModule],
  templateUrl: './correction.html',
  styleUrl: './correction.css',
})
export class Correction {

  transactions: any[] = [];
  filteredTransactions: any[] = [];

  userid = 0;
  usertype = '';

  searchText = '';
  startDate = '';
  endDate = '';

  constructor(private backend: Backendconnection) { }

  ngOnInit() {
    this.userid = Number(sessionStorage.getItem("userid"));
    this.usertype = String(sessionStorage.getItem("usertype"));
    this.loadTransactions();
  }

  loadTransactions() {
    this.backend.correcttransaction(this.userid, this.usertype)
      .subscribe(res => {
        if (res.success) {
          this.transactions = res.data;
          this.filteredTransactions = [...this.transactions];
        }
      });
  }

  applySearch() {
    const q = this.searchText.toLowerCase();
    this.filteredTransactions = this.transactions.filter(t =>
      Object.values(t).some(v => String(v).toLowerCase().includes(q))
    );
  }

  applyDateFilter() {
    if (!this.startDate || !this.endDate) return;

    const s = new Date(this.startDate);
    const e = new Date(this.endDate);

    this.filteredTransactions = this.transactions.filter(t => {
      const d = new Date(t.date_time);
      return d >= s && d <= e;
    });
  }

  deleteTransaction(t: any) {
    const msg = this.usertype === 'admin'
      ? 'This will permanently delete this transaction. Continue?'
      : 'This transaction will be removed from your view. Continue?';

    if (!confirm(msg)) return;

    this.backend.deleteTransaction({
      action: 'DELETE_TRANSACTION',
      transaction_id: t.transaction_id,
      userid: this.userid,
      usertype: this.usertype
    }).subscribe(res => {
      if (res.success) {
        this.loadTransactions();
      }
    });
  }
}
