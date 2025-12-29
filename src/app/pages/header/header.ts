import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Backendconnection } from '../../backendconnection';
import { CommonModule, NgIf } from '@angular/common';

@Component({
  selector: 'app-header',
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})

export class Header {

  isHeaderHidden = false;

  usertype: string | null = '';
  userid: number = 0;

  constructor(private router: Router, private backend: Backendconnection) { }


  ngOnInit() {
    console.log('User type from session storage');
    this.usertype = sessionStorage.getItem('usertype');
    const useridStr = sessionStorage.getItem('userid');
    this.userid = useridStr !== null ? Number(useridStr) : 0;
    console.log(this.usertype);
  }

  toggleHeader() {
    this.isHeaderHidden = !this.isHeaderHidden;

    // Toggle body class to adjust padding
    if (this.isHeaderHidden) {
      document.body.classList.add('header-hidden');
    } else {
      document.body.classList.remove('header-hidden');
    }
  }



  logout() {
    this.router.navigate(['/firstpage']);
  }

  home() {
    this.router.navigate(['/homepage']);
  }

  transaction() {
    this.router.navigate(['/transaction']);
  }

  reports() {
    this.router.navigate(['/reports']);
  }

  correction() {
    this.router.navigate(['/correction']);
  }

  profile() {
    this.router.navigate(['/profile']);
  }

  settings() {
    this.router.navigate(['/settings']);
  }

  contact() {
    this.router.navigate(['/contact']);
  }

  manageusers() {
    this.router.navigate(['/users']);
  }
}
