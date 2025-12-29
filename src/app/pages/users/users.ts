import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Footer } from '../footer/footer';
import { Backendconnection } from '../../backendconnection';
// removed incorrect express Router import; Angular Router not required here

@Component({
  selector: 'app-manage-users',
  standalone: true,
  imports: [CommonModule, FormsModule, Footer],
  templateUrl: './users.html',
  styleUrls: ['./users.css']
})
export class Users implements OnInit {

  users: any[] = [];
  editUserId: number | null = null;

  viewMode: 'ACTIVE' | 'DELETED' = 'ACTIVE';

  constructor(private backend: Backendconnection) { }

  ngOnInit() {
    this.loadActiveUsers();
  }

  /* ===== TOGGLE VIEW ===== */
  toggleView() {
    if (this.viewMode === 'ACTIVE') {
      this.showDeletedUsers();
    } else {
      this.loadActiveUsers();
    }
  }

  /* ===== ACTIVE USERS ===== */
  loadActiveUsers() {
    this.viewMode = 'ACTIVE';
    this.editUserId = null;
    this.users = []; // 🔴 CRITICAL FIX

    this.backend.usersApi({ action: 'GET_USERS' })
      .subscribe(res => {
        if (res.success) {
          this.users = res.data;
        }
      });
  }

  enableEdit(userid: number) {
    this.editUserId = userid;
  }

  cancelEdit() {
    this.editUserId = null;
    this.loadActiveUsers();
  }

  updateUser(user: any) {
    this.backend.usersApi({
      action: 'UPDATE_USER',
      userid: user.userid,
      name: user.name,
      email: user.email
    }).subscribe(res => {
      if (res.success) {
        this.loadActiveUsers();
      }
    });
  }

  deleteUser(userid: number) {
    if (!confirm('Deactivate this user?')) return;

    this.backend.usersApi({
      action: 'DELETE_USER',
      userid
    }).subscribe(res => {
      if (res.success) {
        this.loadActiveUsers();
      }
    });
  }

  /* ===== DELETED USERS ===== */
  showDeletedUsers() {
    this.viewMode = 'DELETED';
    this.editUserId = null;
    this.users = []; // 🔴 CRITICAL FIX

    this.backend.usersApi({ action: 'GET_DELETED_USERS' })
      .subscribe(res => {
        if (res.success) {
          this.users = res.data;
        }
      });
  }

  restoreUser(userid: number) {
    if (!confirm('Activate this user again?')) return;

    this.backend.usersApi({
      action: 'RESTORE_USER',
      userid
    }).subscribe(res => {
      if (res.success) {
        this.loadActiveUsers();
      }
    });
  }
}
