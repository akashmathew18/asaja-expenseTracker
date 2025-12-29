import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Backendconnection } from '../../backendconnection';
import { CommonModule, NgIf } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { Homepage } from '../homepage/homepage';
import { Transaction } from "../transaction/transaction";
import { Reports } from "../reports/reports";
import { Correction } from "../correction/correction";
import { Users } from "../users/users";
import { Profile } from "../profile/profile";
import { Contact } from "../contact/contact";
import { Settings } from "../settings/settings";


@Component({
  selector: 'app-header',
  imports: [CommonModule, Homepage, Transaction, Reports, Correction, Users, Profile, Contact, Settings],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})

export class Dashboard {

  isHeaderHidden = false;
  selectedtab: string = 'home'; //
  tab: string | null = ''; //

  usertype: string | null = '';
  userid: number = 0;

  constructor(private router: Router, private backend: Backendconnection, private cdr: ChangeDetectorRef) { }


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


  tabselectednow(taken: string) {
    this.selectedtab = taken;
    this.cdr.detectChanges(); // forces update

  }

  logout() {
    this.router.navigate(['/firstpage']);
  }
}
