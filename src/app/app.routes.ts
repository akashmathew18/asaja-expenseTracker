import { RouterModule, Routes } from '@angular/router';
import { Firstpage } from './pages/firstpage/firstpage';
import { Register } from './pages/register/register';
import { Login } from './pages/login/login';
import { NgModule } from '@angular/core';
import { Homepage } from './pages/homepage/homepage';
import { Header } from './pages/header/header';
import { Settings } from './pages/settings/settings';
import { Profile } from './pages/profile/profile';
import { Footer } from './pages/footer/footer';
import { Transaction } from './pages/transaction/transaction';
import { Reports } from './pages/reports/reports';
import { Users } from './pages/users/users';
import { Correction } from './pages/correction/correction';
import { Contact } from './pages/contact/contact';
import { Dashboard } from './pages/dashboard/dashboard';


export const routes: Routes = [
  { path: '', redirectTo: 'firstpage', pathMatch: 'full' },
  { path: 'firstpage', component: Firstpage },
  { path: 'register', component: Register },
  { path: 'login', component: Login },
  { path: 'contact', component: Contact },
  { path: 'homepage', component: Homepage },
  { path: 'header', component: Header },
  { path: 'settings', component: Settings },
  { path: 'profile', component: Profile },
  { path: 'footer', component: Footer },
  { path: 'transaction', component: Transaction },
  { path: 'reports', component: Reports },
  { path: 'users', component: Users },
  { path: 'correction', component: Correction },
  { path: 'dashboard', component: Dashboard },

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
