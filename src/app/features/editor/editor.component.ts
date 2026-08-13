import { Component, inject } from '@angular/core';
import { SvgCanvasComponent } from './svg-canvas/svg-canvas.component';
import { InspectorComponent } from './inspector/inspector.component';
import { DevicesPanelComponent } from './devices-panel/devices-panel.component';
import {
  ZardResizableComponent,
  ZardResizableHandleComponent,
  ZardResizablePanelComponent,
} from '../../shared/components/resizable';
import { PreviewService } from '../../core/services/preview.service';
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

  readonly previewMode = this.preview.previewMode;

  togglePreviewMode(): void {
    this.preview.togglePreviewMode();
  }
}
