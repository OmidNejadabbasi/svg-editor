import { Injectable, inject, signal } from '@angular/core';
import { interval, Subscription, catchError, of } from 'rxjs';
import { Device } from '../models/Device';
import { DevicesApiService } from './devices-api.service';
import { SvgCanvasService } from './svg-canvas.service';

const REFRESH_MS = 5000;

@Injectable({ providedIn: 'root' })
export class PreviewService {
  readonly previewMode = signal(false);

  private readonly devicesApi = inject(DevicesApiService);
  private readonly svgCanvas = inject(SvgCanvasService);
  private refreshSub?: Subscription;

  setPreviewMode(enabled: boolean): void {
    if (enabled === this.previewMode()) {
      return;
    }

    this.previewMode.set(enabled);

    if (enabled) {
      this.svgCanvas.clearSelection();
      this.svgCanvas.clearDeviceHighlight();
      this.start();
    } else {
      this.stop();
      this.svgCanvas.restorePreviewColors();
    }
  }

  togglePreviewMode(): void {
    this.setPreviewMode(!this.previewMode());
  }

  private start(): void {
    this.refresh();
    this.refreshSub?.unsubscribe();
    this.refreshSub = interval(REFRESH_MS).subscribe(() => this.refresh());
  }

  private stop(): void {
    this.refreshSub?.unsubscribe();
    this.refreshSub = undefined;
  }

  private refresh(): void {
    this.devicesApi
      .getAllDevices()
      .pipe(catchError(() => of([] as Device[])))
      .subscribe((devices) => this.svgCanvas.applyStatusColors(devices));
  }
}
