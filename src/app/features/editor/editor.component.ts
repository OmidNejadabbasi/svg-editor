import { Component } from '@angular/core';
import { SvgCanvasComponent } from './svg-canvas/svg-canvas.component';

@Component({
  selector: 'app-editor',
  imports: [SvgCanvasComponent],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.scss',
})
export class EditorComponent {}
