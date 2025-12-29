import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Footer } from "../footer/footer";

@Component({
  selector: 'app-firstpage',
  templateUrl: './firstpage.html',
  styleUrls: ['./firstpage.css'],
  imports: [Footer],
})
export class Firstpage {

  constructor(private router: Router) { }

  goToRegister() {
    console.log('Navigating to Register page');
    setTimeout(() => {
      this.router.navigate(['/register']);
    }, 0);
  }
  
  goToLogin() {
    console.log('Navigating to Login page');
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 0);
  }

}