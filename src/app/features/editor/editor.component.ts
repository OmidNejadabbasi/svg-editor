import { Component } from '@angular/core';
import { SvgCanvasComponent } from './svg-canvas/svg-canvas.component';
import { InspectorComponent } from './inspector/inspector.component';
import { DevicesPanelComponent } from './devices-panel/devices-panel.component';
import { ZardResizableComponent, ZardResizableHandleComponent, ZardResizablePanelComponent } from '../../shared/components/resizable';

@Component({
  selector: 'app-editor',
  imports: [
    SvgCanvasComponent,
    InspectorComponent,
    DevicesPanelComponent,
    ZardResizableComponent,
    ZardResizableHandleComponent,
    ZardResizablePanelComponent,
  ],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.scss',
})
export class EditorComponent {}
