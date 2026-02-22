import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Column } from '../../features/kanban/models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getColumns(): Observable<Column[]> {
    return this.http.get<Column[]>(`${this.baseUrl}/columns`);
  }
}