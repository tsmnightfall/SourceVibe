import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { NotificationService } from './notification.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

// Entity → API → frontend field mapping:
//   See src/app/entity-api-mapping.ts for a full reference of endpoints and fields.
@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:4000/api';

  constructor(private http: HttpClient, private notify: NotificationService, private router: Router) {}

  private unwrap(response: any) {
    return response && response.data !== undefined ? response.data : response;
  }

  async get(path: string) {
    try {
      const response = await firstValueFrom(this.http.get(`${this.baseUrl}${path}`, { ...this.authHeaders() }));
      return this.unwrap(response);
    } catch (err: any) {
      this.handleError(err);
      throw err;
    }
  }

  async post(path: string, body: any) {
    try {
      const response = await firstValueFrom(this.http.post(`${this.baseUrl}${path}`, body, { ...this.authHeaders() }));
      return this.unwrap(response);
    } catch (err: any) {
      this.handleError(err);
      throw err;
    }
  }

  async put(path: string, body: any) {
    try {
      const response = await firstValueFrom(this.http.put(`${this.baseUrl}${path}`, body, { ...this.authHeaders() }));
      return this.unwrap(response);
    } catch (err: any) {
      this.handleError(err);
      throw err;
    }
  }

  async delete(path: string) {
    try {
      const response = await firstValueFrom(this.http.delete(`${this.baseUrl}${path}`, { ...this.authHeaders() }));
      return this.unwrap(response);
    } catch (err: any) {
      this.handleError(err);
      throw err;
    }
  }

  private authHeaders() {
    const token = localStorage.getItem('access_token');
    return token ? { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) } : {};
  }

  private handleError(err: HttpErrorResponse | any) {
    const message = err?.error?.message || err?.message || 'An error occurred';
    if (err?.status === 401) {
      this.notify.error('Unauthorized. Please login.');
      localStorage.removeItem('access_token');
      this.router.navigate(['/login']);
      return;
    }
    if (err?.status === 403) {
      this.notify.error('You do not have permission to perform this action.');
      this.router.navigate(['/projects']);
      return;
    }
    this.notify.error(message);
  }
}
