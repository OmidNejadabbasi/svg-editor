import {
  AfterViewInit,
  Component,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';
import { SvgCanvasService } from '../../../core/services/svg-canvas.service';
import { PreviewService } from '../../../core/services/preview.service';

@Component({
  selector: 'app-svg-canvas',
  imports: [],
  templateUrl: './svg-canvas.component.html',
  styleUrl: './svg-canvas.component.scss',
})
export class SvgCanvasComponent implements AfterViewInit {
  private readonly svgCanvas = inject(SvgCanvasService);
  private readonly preview = inject(PreviewService);

  @ViewChild('canvasHost', { static: true }) canvasHost!: ElementRef<HTMLElement>;

  readonly loaded = this.svgCanvas.loaded;
  readonly loadError = this.svgCanvas.loadError;

  ngAfterViewInit(): void {
    void this.loadDefaultSvg();
  }

  private async loadDefaultSvg(): Promise<void> {
    try {
      await this.svgCanvas.loadDefault(this.canvasHost.nativeElement);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load plant.svg';
      this.svgCanvas.loadError.set(message);
      this.svgCanvas.loaded.set(false);
    }
  }

  onCanvasClick(event: MouseEvent): void {
    if (!this.loaded() || this.preview.previewMode()) return;
    this.svgCanvas.selectAt(event.target);
  }
}
