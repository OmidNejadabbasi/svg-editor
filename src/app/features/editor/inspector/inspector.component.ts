import { Component, inject } from '@angular/core';
import { SvgCanvasService } from '../../../core/services/svg-canvas.service';

@Component({
  selector: 'app-inspector',
  imports: [],
  templateUrl: './inspector.component.html',
  styleUrl: './inspector.component.scss'
})
export class InspectorComponent {
  private readonly svgCanvas = inject(SvgCanvasService);

  selectedElementAttributes = this.svgCanvas.selectedAttributes
}
