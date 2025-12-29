import { Component } from '@angular/core';
import { Footer } from "../footer/footer";
import { Backendconnection } from '../../backendconnection';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  imports: [Footer, FormsModule, CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {

  profile: any = {};

  profiletoupdate: any = {};

  name: string = '';
  userid: number = 0;

  isedit: boolean = false;
  edit: number = 0;

  constructor(private router: Router, private backend: Backendconnection) { }

  ngOnInit() {
    this.userid = Number(sessionStorage.getItem('userid'));
    this.loadProfile(this.userid);

    this.isedit = false;
    this.edit = 0;
  }


  loadProfile(id?: number) {
    console.log("User ID:", id);

    const uid = id || this.userid;
    console.log("Loading profile...");

    this.backend.loadProfile(uid).subscribe({
      next: (res: any) => {
        console.log("Profile loaded successfully", res);
        this.profile = res.data;
      },
      error: (err) => {
        console.error("Error loading profile:", err);
        alert("Failed to load profile. Please try again.");
      }
    });
  }

  editProfile() {
    this.edit = 1;
  }
  updateProfile() {

    // attach userid (VERY IMPORTANT)
    this.profile.userid = this.userid;

    this.backend.updateProfile(this.profile).subscribe({
      next: (res: any) => {
        alert("Profile updated successfully.");
        this.edit = 0;
        this.loadProfile(this.userid);
      },
      error: (err) => {
        console.error("Error updating profile:", err);
        alert("Failed to update profile.");
      }
    });
  }


}
