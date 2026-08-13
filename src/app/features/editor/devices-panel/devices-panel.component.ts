import { NgClass } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  of,
  Subject,
  switchMap,
} from 'rxjs';
import { Device } from '../../../core/models/Device';
import { DevicesApiService } from '../../../core/services/devices-api.service';
import { SvgCanvasService } from '../../../core/services/svg-canvas.service';
import { normalizeDeviceId } from '../../../core/utils/normalize-device-id';
import { ZardInputComponent } from '../../../shared/components/input';
import { PreviewService } from '../../../core/services/preview.service';
import { RecentDevicesService } from '../../../core/services/recent-devices.service';
import { ChipComponent } from '../../../shared/components/chip';

@Component({
  selector: 'app-devices-panel',
  imports: [ZardInputComponent, NgClass, ChipComponent],
  templateUrl: './devices-panel.component.html',
  styleUrl: './devices-panel.component.scss',
})
export class DevicesPanelComponent {
  deviceTypeColorMap = new Map<string, string>([
    ['valve', 'bg-cyan-200'],
    ['pump', 'bg-blue-200'],
    ['motor', 'bg-orange-200'],
    ['tank', 'bg-red-200'],
    ['compressor', 'bg-rose-200'],
    ['fan', 'bg-green-200'],
  ]);

  private readonly devicesApi = inject(DevicesApiService);
  private readonly svgCanvas = inject(SvgCanvasService);
  private readonly preview = inject(PreviewService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchTerm$ = new Subject<string>();

  recentDevicesService = inject(RecentDevicesService);
  recentDevices = this.recentDevicesService.recentDevices$;

  devices = signal<Device[]>([]);
  selectedDeviceId = signal<string | null>(null);

  constructor() {
    this.searchTerm$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) =>
          this.devicesApi.searchDevices(query).pipe(
            catchError(() => of({ data: [] as Device[] })),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        this.devices.set(response.data);
      });

    this.searchTerm$.next('');
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm$.next(value);
  }

  selectDevice(device: Device): void {
    if (this.isDeviceSelected(device)) {
      this.selectedDeviceId.set(null);
      return;
    }

    this.selectedDeviceId.set(device.id);

    if (this.preview.previewMode()) {
      return;
    }

    this.svgCanvas.highlightByDeviceId(device.id);
    this.recentDevicesService.addDevice(device);
  }

  hasOnDrawing(device: Device): boolean {
    return this.svgCanvas.hasElementForDevice(device.id);
  }

  display(value: string | null | undefined, fallback = '—'): string {
    const trimmed = value?.trim();
    return trimmed ? trimmed : fallback;
  }

  isDeviceSelected(device: Device): boolean {
    return (
      normalizeDeviceId(this.selectedDeviceId()) ===
      normalizeDeviceId(device.id)
    );
  }

  onDismissRecentDevice(event: Event, device: Device): void {

    event.stopPropagation();
    this.recentDevicesService.removeDevice(device);
  }

  clickChip(device: Device): void {
    this.selectDevice(device);
  }
}
