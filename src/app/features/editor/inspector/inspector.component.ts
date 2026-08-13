import { Component, effect, inject, signal } from '@angular/core';
import { SvgCanvasService } from '../../../core/services/svg-canvas.service';
import { PreviewService } from '../../../core/services/preview.service';
import { ZardButtonComponent } from '../../../shared/components/button';
import { ZardInputComponent } from '../../../shared/components/input';

@Component({
  selector: 'app-inspector',
  imports: [ZardButtonComponent, ZardInputComponent],
  templateUrl: './inspector.component.html',
  styleUrl: './inspector.component.scss',
})
export class InspectorComponent {
  private readonly svgCanvas = inject(SvgCanvasService);
  private readonly preview = inject(PreviewService);

  selectedElementAttributes = this.svgCanvas.selectedAttributes;
  previewMode = this.preview.previewMode;

  draftAttributes = signal<{ name: string; value: string }[]>([]);

  constructor() {
    effect(() => {
      const attrs = this.svgCanvas.selectedAttributes();
      this.draftAttributes.set(attrs.map((a) => ({ ...a }))); // clone
    });
  }

  updateDraftValue(index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.draftAttributes.set(
      this.draftAttributes().map((a, i) => (i === index ? { ...a, value } : a)),
    );
  }

  save() {
    if (this.previewMode()) return;
    this.svgCanvas.updateSelectedItemAttributes(this.draftAttributes());
  }
  reset() {
    if (this.previewMode()) return;
    this.draftAttributes.set(
      this.svgCanvas.selectedAttributes().map((a) => ({ ...a })),
    );
  }
}
