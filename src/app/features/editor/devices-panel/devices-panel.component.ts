import { Component, inject, input } from '@angular/core';
import { DevicesApiService } from '../../../core/services/devices-api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-devices-panel',
  imports: [CommonModule, ],
  templateUrl: './devices-panel.component.html',
  styleUrl: './devices-panel.component.scss',
})
export class DevicesPanelComponent {
  private readonly devicesApi = inject(DevicesApiService);
}
