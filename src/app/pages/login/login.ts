import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Backendconnection } from '../../backendconnection';


@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {

  userdata = {
    email: '',
    password: ''
  };

  constructor(private router: Router, private backend: Backendconnection) { }

  loginUser() {
    if (!this.userdata) {
      alert('Enter email first and password first');
      return;
    }

    this.backend.loginUser(this.userdata).subscribe({
      next: (res: any) => {
        if (res.success) {
          // alert(res.message);
          // console.log(res);
          sessionStorage.setItem('usertype', res.usertype);
          sessionStorage.setItem('userid', res.userid);
          sessionStorage.setItem('name', res.name);
          this.router.navigate(['/dashboard']);
          console.log(sessionStorage.getItem('usertype'));
        } else {
          alert(res.message);
        }
      },
      error: (err) => {
        console.error(err);
        alert("Server error. Try again.");
      }
    });

  }


  goToRegister() {
    console.log('Navigating to Register page');
    this.router.navigate(['/register']);
  }

  goToFirstpage() {
    console.log('Navigating to Home page');
    this.router.navigate(['/firstpage']);
  }
}
