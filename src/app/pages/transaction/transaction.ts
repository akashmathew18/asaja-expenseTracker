import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { Backendconnection } from '../../backendconnection';
import { Footer } from "../footer/footer";
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-transaction',
  imports: [Footer, FormsModule, CommonModule],
  templateUrl: './transaction.html',
  styleUrls: ['./transaction.css'],
})
export class Transaction implements OnInit {

  clientname: string = '';
  usertype: string | null = '';

  categories: string[] = []; // holds category names fetched from DB

  transaction = {
    amount: '',
    type: '',
    mode: '',
    category: '',
    description: '',
    userid: '',
    name: '',
  };

  showErrorDialog = false;
  showSuccessDialog = false;

  /* ------------------FOR ADMIN VIEW------------------------- */
  newCategory = '';           // for input box
  adminCategories: any[] = []; // for table

  constructor(private router: Router, private backend: Backendconnection) { }

  ngOnInit() {
    // Load session values
    this.transaction.userid = sessionStorage.getItem("userid") ?? "";
    this.usertype = sessionStorage.getItem("usertype");
    this.clientname = sessionStorage.getItem("name") ?? "";

    // User dropdown
    this.loadCategories();

    // Admin table
    if (this.usertype === 'admin') {
      this.loadAdminCategories();
    }
  }

  loadCategories() {
    this.backend.savetransaction({ action: "GET_CATEGORIES" }).subscribe((res: any) => {
      if (res.success) {
        this.categories = res.data;
      }
    });
  }


  savetransaction() {
    const { amount, category, type, mode } = this.transaction;

    if (!amount || !category || !type || !mode) {
      this.showErrorDialog = true;
      return;
    }

    this.transaction.name = this.clientname;

    this.backend.savetransaction(this.transaction).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showSuccessDialog = true;

          // Reset form
          this.transaction.amount = '';
          this.transaction.type = '';
          this.transaction.mode = '';
          this.transaction.category = '';
          this.transaction.description = '';
        }
      }
    });
  }

  closeErrorDialog() {
    this.showErrorDialog = false;
  }

  addAnother() {
    this.showSuccessDialog = false;
  }

  goHome() {
    this.showSuccessDialog = false;
    this.router.navigate(['/dashboard']);
  }

  /* ----------------------------------- ADMIN SIDE ------------------------------------- */
  // ADMIN: load all categories
  loadAdminCategories() {
    this.backend.categoryApi({ action: 'GET_ALL_CATEGORIES' })
      .subscribe(res => {
        if (res.success) {
          this.adminCategories = res.data;
        }
      });
  }

  // ADMIN: add category
  addCategory() {
    if (!this.newCategory.trim()) return;

    this.backend.categoryApi({
      action: 'ADD_CATEGORY',
      category_name: this.newCategory.trim()
    }).subscribe(res => {
      if (res.success) {
        this.newCategory = '';
        this.loadAdminCategories();
        this.loadCategories(); // update user dropdown too
      }
    });
  }

  deleteCategory(id: number) {
    if (!confirm("Are you sure you want to delete this category?")) return;

    this.backend.categoryApi({
      action: "DELETE_CATEGORY",
      category_id: id
    }).subscribe(res => {
      if (res.success) {
        this.loadAdminCategories(); // refresh admin table
        this.loadCategories();      // refresh user dropdown
      }
    });
  }


}
