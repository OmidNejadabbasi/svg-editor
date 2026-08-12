import { Component, ElementRef, inject, input, signal, ViewChild,  } from '@angular/core';
import { DevicesApiService } from '../../../core/services/devices-api.service';
import { CommonModule } from '@angular/common';
import { Device } from '../../../core/models/Device';
import { debounceTime, fromEvent, switchMap } from 'rxjs';
import { ZardInputComponent } from '../../../shared/components/input';

@Component({
  selector: 'app-devices-panel',
  imports: [ZardInputComponent],
  templateUrl: './devices-panel.component.html',
  styleUrl: './devices-panel.component.scss',
})
export class DevicesPanelComponent {

  @ViewChild('searchInput', {read: ElementRef}) searchInput!: ElementRef<HTMLInputElement>;
  private readonly devicesApi = inject(DevicesApiService);

  devices = signal<Device[]>([]);

  ngAfterViewInit(): void {
    fromEvent(this.searchInput.nativeElement, 'input').pipe(
      debounceTime(300),
      switchMap(() => this.devicesApi.searchDevices(this.searchInput.nativeElement.value)),
    ).subscribe((devices) => {
      this.devices.set(devices.data);
    });
    this.devicesApi.searchDevices('').subscribe((devices) => {
      this.devices.set(devices.data);
    });
  }
}
