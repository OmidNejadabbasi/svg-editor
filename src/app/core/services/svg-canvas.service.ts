import { Injectable, signal } from '@angular/core';

const DEFAULT_SVG_PATH = 'assets/plant.svg';

@Injectable({ providedIn: 'root' })
export class SvgCanvasService {
  readonly loaded = signal(false);
  readonly loadError = signal<string | null>(null);

  private rootSvg: SVGSVGElement | null = null;

  get svgRoot(): SVGSVGElement | null {
    return this.rootSvg;
  }

  async loadDefault(host: HTMLElement): Promise<void> {
    const response = await fetch(DEFAULT_SVG_PATH);
    if (!response.ok) {
      throw new Error(`Failed to load SVG (${response.status})`);
    }
    await this.loadSvgText(await response.text(), host);
  }

  async loadSvgText(svgText: string, host: HTMLElement): Promise<void> {
    this.loadError.set(null);

    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    const parseError = doc.querySelector('parsererror');
    if (parseError) {
      const message = 'Invalid SVG file';
      this.loadError.set(message);
      this.loaded.set(false);
      throw new Error(message);
    }

    const svg = doc.documentElement;
    if (!(svg instanceof SVGSVGElement)) {
      const message = 'File does not contain a valid SVG root element';
      this.loadError.set(message);
      this.loaded.set(false);
      throw new Error(message);
    }

    host.replaceChildren(svg);
    this.rootSvg = svg;
    this.loaded.set(true);
  }
}
