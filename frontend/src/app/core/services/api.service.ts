import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Column, Card } from '../models/models';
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

  createColumn(data: { title: string }): Observable<Column> {
    return this.http.post<Column>(`${this.baseUrl}/columns`, data);
  }

   createCard(data: { title: string; description: string; columnId: number }): Observable<Card> {
    return this.http.post<Card>(`${this.baseUrl}/cards`, data);
  }

  updateCardColumn(cardId: number, columnId: number) {
  return this.http.patch(
    `http://localhost:3000/cards/${cardId}/move`,
    { columnId }
  );
}

    deleteCard(id: number) {
        return this.http.delete(`${this.baseUrl}/cards/${id}`);
}

    deleteColumn(id: number) {
        return this.http.delete(`${this.baseUrl}/columns/${id}`);
}
}
