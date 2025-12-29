import { Component, OnInit } from '@angular/core';
import { Footer } from '../footer/footer';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Backendconnection } from '../../backendconnection';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [Footer, FormsModule, CommonModule],
  templateUrl: './settings.html',
  styleUrls: ['./settings.css']
})
export class Settings implements OnInit {

  themeMode: 'light' | 'dark' = 'light';
  appVersion = '1.0.0';

  showPasswordForm = false;
  showDeleteOptions = false;

  password = {
    current: '',
    new: '',
    confirm: ''
  };

  usertype: string | null = '';
  userid = Number(sessionStorage.getItem('userid'));

  constructor(private backend: Backendconnection) { }

  ngOnInit() {

    this.usertype = sessionStorage.getItem('usertype');

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      this.themeMode = savedTheme;
      this.applyTheme();
    }
  }

  /* ============ THEME ============ */
  applyTheme() {
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(this.themeMode);
    localStorage.setItem('theme', this.themeMode);
  }

  /* ============ PASSWORD ============ */
  togglePasswordForm() {
    this.showPasswordForm = !this.showPasswordForm;
  }

  changePassword() {
    if (!this.password.current || !this.password.new || !this.password.confirm) {
      alert('All fields required');
      return;
    }

    if (this.password.new.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    if (this.password.new !== this.password.confirm) {
      alert('Passwords do not match');
      return;
    }

    this.backend.usersApi({
      action: 'CHANGE_PASSWORD',
      userid: this.userid,
      currentPassword: this.password.current,
      newPassword: this.password.new
    }).subscribe(res => {
      if (res.success) {
        alert('Password updated');
        this.password = { current: '', new: '', confirm: '' };
        this.showPasswordForm = false;
      } else {
        alert(res.message);
      }
    });
  }

  /* ============ DELETE INFORMATION ============ */
  toggleDeleteInfo() {
    this.showDeleteOptions = !this.showDeleteOptions;
  }

  deleteAccount() {
    if (!confirm('Delete account?')) return;

    this.backend.settingsApi({
      action: 'DELETE_ACCOUNT',
      userid: this.userid
    }).subscribe(res => {
      if (res.success) {
        alert('Account deleted, contact Admin if deleted my mistake!');
        sessionStorage.clear();
        localStorage.clear();
        location.href = '/login';
      } else {
        alert(res.message);
      }
    });
  }

  deleteTransactions() {
    if (!confirm('Delete all your transactions?')) return;

    this.backend.settingsApi({
      action: 'DELETE_TRANSACTIONS',
      userid: this.userid
    }).subscribe(res => {
      if (res.success) {
        alert('Transactions deleted successfully.');
      } else {
        alert(res.message);
      }
    });
  }

  /* ============ EXPORT DATA ============ */
  exportData() {
    this.backend.usersApi({
      action: 'EXPORT_DATA',
      userid: this.userid
    }).subscribe(res => {
      if (res.success) {
        const blob = new Blob(
          [JSON.stringify(res.data, null, 2)],
          { type: 'application/json' }
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'my-data.json';
        a.click();
        URL.revokeObjectURL(url);
      }
    });
  }

  /* ============ RESET SETTINGS ============ */
  resetSettings() {
    localStorage.clear();
    this.themeMode = 'light';
    this.applyTheme();
    alert('App settings reset');
  }
}
