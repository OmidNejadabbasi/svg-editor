import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { SvgCanvasComponent } from './svg-canvas/svg-canvas.component';
import { InspectorComponent } from './inspector/inspector.component';
import { DevicesPanelComponent } from './devices-panel/devices-panel.component';
import {
  ZardResizableComponent,
  ZardResizableHandleComponent,
  ZardResizablePanelComponent,
} from '../../shared/components/resizable';
import { PreviewService } from '../../core/services/preview.service';
import { SvgCanvasService } from '../../core/services/svg-canvas.service';
import { ZardButtonComponent } from '../../shared/components/button';

@Component({
  selector: 'app-editor',
  imports: [
    SvgCanvasComponent,
    InspectorComponent,
    DevicesPanelComponent,
    ZardResizableComponent,
    ZardResizableHandleComponent,
    ZardResizablePanelComponent,
    ZardButtonComponent,
  ],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.scss',
})
export class EditorComponent {
  private readonly preview = inject(PreviewService);
  private readonly svgCanvas = inject(SvgCanvasService);

  readonly importInput = viewChild<ElementRef<HTMLInputElement>>('importInput');

  readonly previewMode = this.preview.previewMode;
  readonly loaded = this.svgCanvas.loaded;

  togglePreviewMode(): void {
    this.preview.togglePreviewMode();
  }

  exportSvg(): void {
    this.svgCanvas.exportSvg('plant.svg');
  }

  openImportDialog(): void {
    this.importInput()?.nativeElement.click();
  }

  async onImportSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file || this.previewMode()) {
      return;
    }

    try {
      await this.svgCanvas.loadFromFile(file);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to import SVG';
      this.svgCanvas.loadError.set(message);
      this.svgCanvas.loaded.set(false);
    }
  }
}
