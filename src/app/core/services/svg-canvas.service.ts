import { computed, Injectable, signal } from '@angular/core';

const DEFAULT_SVG_PATH = 'assets/plant.svg';

@Injectable({ providedIn: 'root' })
export class SvgCanvasService {
  readonly loaded = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly selectedElement = signal<Element | null>(null);
  readonly selectedAttributes = computed(() => {
    const el = this.selectedElement();
    if (!el) return [];
    return Array.from(el.attributes).map((attr) => ({
      name: attr.name,
      value: attr.value,
    }));
  });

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

  selectAt(target: EventTarget | null): void {
    if (!(target instanceof Element) || !this.rootSvg?.contains(target)) {
      this.clearSelection();
      return;
    }
    const element = this.resolveSelectableElement(target);
    if (!element) {
      this.clearSelection();
      return;
    }
    this.setSelectedElement(element);
  }

  setSelectedElement(element: Element | null) {
    this.clearSelection();
    this.selectedElement.set(element);
    element?.classList.add('selected-obj');
  }
  clearSelection() {
    this.selectedElement()?.classList.remove('selected-obj');
    this.selectedElement.set(null);
  }

  private resolveSelectableElement(el: Element): Element | null {
    if (el instanceof SVGSVGElement) return null;
    if (el.closest('defs')) return null;
    // 1) Device-bound element or its group
    const deviceEl = el.closest('[data-device-id]');
    if (deviceEl && this.rootSvg!.contains(deviceEl)) {
      return deviceEl;
    }
    // 2) Named group (pump-1, tank-1, etc.)
    const namedGroup = el.closest('g[id]');
    if (namedGroup && this.rootSvg!.contains(namedGroup)) {
      return namedGroup;
    }
    // 3) The actual shape clicked
    if (el instanceof SVGGraphicsElement) {
      if (this.isBackground(el)) return null;
      return el;
    }
    return null;
  }

  private isBackground(el: Element): boolean {
    return (
      el.tagName === 'rect' &&
      el.getAttribute('width') === '900' &&
      el.getAttribute('height') === '520'
    );
  }
}
