import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Device } from '../models/Device';

@Injectable({
  providedIn: 'root',
})
export class DevicesApiService {
  private readonly http = inject(HttpClient);

  searchDevices(query: string, _page: number = 1, _per_page: number = 10) {
    return this.http.get<{ data: Device[] }>(`/api/devices`, {
      params: { _page, _per_page, "name:contains": query },
    });
  }
}
