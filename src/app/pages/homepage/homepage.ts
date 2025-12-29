import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Footer } from '../footer/footer';
import { Backendconnection } from '../../backendconnection';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, Footer],
  templateUrl: './homepage.html',
  styleUrl: './homepage.css'
})
export class Homepage implements OnInit {

  username = '';
  usertype = '';

  stats = {
    totalUsers: 0,
    todayUsers: 0,
    weekUsers: 0
  };

  financialSummary = {
    income: 0,
    expense: 0,
    balance: 0
  };

  topCategory: string = '';
  topCategoryCount: number = 0;


  recentUsers: any[] = [];


  // USER DASHBOARD HANDLING
  userSummary = {
    balance: 0,
    monthIncome: 0,
    monthExpense: 0,
    budgetLeft: 0
  };

  recentTransactions: any[] = [];

  constructor(
    private backend: Backendconnection,
    private router: Router
  ) { }

  ngOnInit() {
    this.username = sessionStorage.getItem('name') || '';
    this.usertype = sessionStorage.getItem('usertype') || '';

    if (this.usertype === 'admin') {
      this.loadAdminDashboard();
      this.loadFinancialSummary();
      this.loadCategoryReport();
    }

    if (this.usertype === 'user') {
      this.initUserDashboard();
    }
  }


  loadAdminDashboard() {


    console.log('yes inside')
    this.backend.homepageApi({
      action: 'ADMIN_DASHBOARD',
      usertype: this.usertype
    }).subscribe(res => {

      if (!res || !res.success) {
        console.error('Admin dashboard load failed', res);
        return;
      }

      this.stats = res.stats;
      this.recentUsers = res.recentUsers;
    });
  }

  loadFinancialSummary() {
    this.backend.homepageApi({ action: 'ADMIN_FINANCIAL_SUMMARY' })
      .subscribe(res => {
        if (res.success) {
          this.financialSummary.income = res.data.income;
          this.financialSummary.expense = res.data.expense;
          this.financialSummary.balance =
            res.data.income - res.data.expense;
        }
      });
  }

  loadCategoryReport() {
    this.backend.homepageApi({ action: 'ADMIN_CATEGORY_REPORT' })
      .subscribe(res => {
        if (res.success && res.data) {
          this.topCategory = res.data.category;
          this.topCategoryCount = res.data.total_count;
        }
      });
  }

  /** USER DASHBOARD INITIALIZATION */
  private initUserDashboard() {
    this.fetchUserSummary();
    this.fetchRecentTransactions();
  }

  /** Fetch user financial overview */
  private fetchUserSummary() {
    const userid = sessionStorage.getItem('userid');

    if (!userid) {
      console.error('User ID missing. Dashboard cannot load.');
      return;
    }

    this.backend.homepageApi({
      action: 'USER_SUMMARY',
      userid: userid
    }).subscribe(res => {
      if (res?.success) {
        this.userSummary = res.data;
      } else {
        console.error('Failed loading user summary', res);
      }
    });
  }

  /** Fetch last 5 transactions for the user */
  private fetchRecentTransactions() {
    const userid = sessionStorage.getItem('userid');

    if (!userid) {
      console.error('User ID missing. Cannot load transactions.');
      return;
    }

    this.backend.homepageApi({
      action: 'RECENT_TRANSACTIONS',
      userid: userid
    }).subscribe(res => {
      if (res?.success) {
        this.recentTransactions = res.data;
      } else {
        console.error('Failed loading recent transactions', res);
      }
    });
  }

  /** Navigation helper used in user quick actions */
  navigateTo(path: string) {
    this.router.navigate([path]);
  }


}
