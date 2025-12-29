import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Backendconnection {

  private apiUrl = 'http://localhost/api/sample_app'; // adjust path

  constructor(private http: HttpClient) { }

  /**--------------------------------- USER REGISTRATION ------------------------------- */
  registerUser(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register.php`, userData);
  }

  /**--------------------------------- CHECKFOR DUPLICATE EMAIL OR PHONE NUMBER------------------------------- */

  checkDuplicate(field: string, value: string): Observable<{ emailExists?: boolean; phoneExists?: boolean }> {
    return this.http.post<{ emailExists?: boolean; phoneExists?: boolean }>(
      `${this.apiUrl}/check_duplicate.php`,
      { field, value }
    );
  }
  /**--------------------------------- LOGIN USER AND CHECK EMAIL EXISTANCE ------------------------------- */

  loginUser(userdata: any): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/login.php`,
      userdata
    );
  }

  /**--------------------------------- VIEW PROFILE -------------------------------------------------- */

  loadProfile(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/profile.php?userid=${id}`);
  }

  /**--------------------------------- UPDATE PROFILE OF THE USER ------------------------------- */

  updateProfile(profile: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/profile.php`, profile);
  }


  /**------------------------------------ SAVE THE TRANSACTIONS ----------------------------------- */

  savetransaction(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/transaction.php`, data);
  }

  getCategories() {
    return this.http.post<any>(
      `${this.apiUrl}/transaction.php`,
      { action: 'GET_CATEGORIES' }
    );
  }

  /** ---------------------------------------ADD CATEGORY (ADMIN)------------------------------------*/

  categoryApi(payload: any) {
    return this.http.post<any>(`${this.apiUrl}/category.php`, payload);
  }

  /**------------------------------------ VIEW THE TRANSACTIONS IN REPORTS (REPORTS PAGE) ------------------------------*/

  gettransaction(userid: number, usertype: string) {
    return this.http.get<any>(
      `${this.apiUrl}/get_transaction.php`,
      {
        params: {
          userid: userid.toString(),
          usertype: usertype
        }
      }
    );
  }

  /**--------------------------------- CORRECTION PAGE ------------------------------- */

  /* ===============================
    FETCH TRANSACTIONS (CORRECTION)
 ================================ */
  correcttransaction(userid: number, usertype: string) {
    return this.http.get<any>(
      `${this.apiUrl}/correction.php`,
      {
        params: {
          userid: userid,
          usertype: usertype
        }
      }
    );
  }


  /* ===============================
     DELETE TRANSACTION
  ================================ */
  deleteTransaction(payload: {
    action: string;
    transaction_id: number;
    userid: number;
    usertype: string;
  }) {
    return this.http.post<any>(
      `${this.apiUrl}/correction.php`,
      payload
    );
  }


  undoDeleteTransaction(payload: {
    action: string;
    transaction_id: number;
    userid: number;
    usertype: string;
  }) {
    return this.http.post<any>(
      `${this.apiUrl}/correction.php`,
      payload
    );

  }

  /**---------------------------------- MANAGE USERS ---------------------------------- */
  usersApi(payload: any) {
    return this.http.post<any>(
      `${this.apiUrl}/users.php`,
      payload
    );
  }

  /**--------------------------------- ADMIN AND USER HOMEPAGE ------------------------------- */
  homepageApi(payload: any) {
    return this.http.post<any>(
      `${this.apiUrl}/homepage.php`, payload
    );
  }


  /**================================= SETTINGS PAGE ========================================== */

  // DELETE INFORMATIONS

  settingsApi(payload: any) {
    return this.http.post<any>(
      `${this.apiUrl}/settings.php`,
      payload
    );
  }

}

