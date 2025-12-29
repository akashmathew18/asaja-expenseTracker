import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Backendconnection } from '../../backendconnection';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  imports: [FormsModule, CommonModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})


export class Register {

  userdata = {
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm_pass: ''
  };

  emailExists = false;
  phoneExists = false;

  private emailSubject = new Subject<string>();
  private phoneSubject = new Subject<string>();

  constructor(private router: Router, private backend: Backendconnection) {

    // Email debounce
    this.emailSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(email => this.checkEmailAPI(email));

    this.phoneSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(phone => this.checkPhoneAPI(phone));

  }

  registerUser(form: any) {
    if (!this.validateInputs()) return;

    this.backend.registerUser(this.userdata).subscribe({
      next: (response) => {
        console.log('Backend response:', response);
        alert('Registration successful! from here');
        form.resetForm();
      },
      error: (err) => {
        console.error('Error from backend:', err);
        alert('Registration failed. Check console.');
        form.resetForm();
      }
    });
  }

  resetForm() {
    this.userdata = {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirm_pass: ''
    };
  }

  validateInputs() {
    if (this.userdata.password !== this.userdata.confirm_pass) {
      console.error("Passwords do not match!");
      alert("Passwords do not match");
      return false;
    }

    if (!this.userdata.email || !this.userdata.password || !this.userdata.name) {
      console.error("Missing required fields!");
      alert("Fill all required fields");
      return false;
    }

    return true;
  }

  checkEmail(email: string) {
    this.emailSubject.next(email);
  }

  checkPhone(phone: string) {
    this.phoneSubject.next(phone);
  }

  private checkEmailAPI(email: string) {
    if (!email) {
      this.emailExists = false;
      return;
    }

    this.backend.checkDuplicate('email', email).subscribe(res => {
      this.emailExists = !!res.emailExists;
    });
  }

  private checkPhoneAPI(phone: string) {
    if (!phone) {
      this.phoneExists = false;
      return;
    }

    this.backend.checkDuplicate('phone', phone).subscribe(res => {
      this.phoneExists = !!res.phoneExists;
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToFirstpage() {
    this.router.navigate(['/firstpage']);
  }

  showPassword = false;
  showConfirmPassword = false;

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

}
