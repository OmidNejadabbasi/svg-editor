import { computed, Injectable, signal } from '@angular/core';
import { Device } from '../models/Device';
import { SvgDeviceBinding } from '../models/svg-device-binding';
import { normalizeDeviceId } from '../utils/normalize-device-id';
import { statusToColor } from '../utils/status-to-color';

const DEFAULT_SVG_PATH = 'assets/plant.svg';

@Injectable({ providedIn: 'root' })
export class SvgCanvasService {
  readonly loaded = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly selectedElement = signal<Element | null>(null);
  readonly highlightedDeviceId = signal<string | null>(null);
  readonly boundDevices = signal<SvgDeviceBinding[]>([]);

  readonly selectedAttributes = computed(() => {
    const el = this.selectedElement();
    if (!el) return [];
    return Array.from(el.attributes).map((attr) => ({
      name: attr.name,
      value: attr.value,
    }));
  });

  private rootSvg: SVGSVGElement | null = null;
  private canvasHost: HTMLElement | null = null;
  private readonly deviceElementIndex = new Map<string, Element[]>();
  private readonly originalFills = new Map<Element, string | null>();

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
    this.canvasHost = host;
    this.resetCanvasState();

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
    this.indexDeviceElements();
    this.loaded.set(true);
  }

  async loadFromFile(file: File): Promise<void> {
    if (!this.canvasHost) {
      throw new Error('Canvas is not ready');
    }
    await this.loadSvgText(await file.text(), this.canvasHost);
  }

  exportSvg(filename = 'drawing.svg'): void {
    if (!this.rootSvg) {
      return;
    }

    const clone = this.rootSvg.cloneNode(true) as SVGSVGElement;
    clone
      .querySelectorAll('.selected-obj, .highlighted-obj')
      .forEach((element) => {
        element.classList.remove('selected-obj', 'highlighted-obj');
      });

    const svgText = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  getElementsByDeviceId(deviceId: string): readonly Element[] {
    return this.deviceElementIndex.get(normalizeDeviceId(deviceId)) ?? [];
  }

  hasElementForDevice(deviceId: string): boolean {
    return this.getElementsByDeviceId(deviceId).length > 0;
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

  applyStatusColors(devices: Device[]): void {
    const statusById = new Map<string, string | null>();
    for (const device of devices) {
      const id = normalizeDeviceId(device.id);
      if (!id || statusById.has(id)) {
        continue;
      }
      statusById.set(id, device.status ?? null);
    }

    for (const binding of this.boundDevices()) {
      const color = statusToColor(statusById.get(binding.normalizedId));
      this.paintElement(binding.element, color);
    }
  }

  restorePreviewColors(): void {
    this.originalFills.forEach((fill, element) => {
      if (fill === null) {
        element.removeAttribute('fill');
      } else {
        element.setAttribute('fill', fill);
      }
    });
    this.originalFills.clear();
  }

  private paintElement(element: Element, color: string): void {
    const shapes = element.querySelectorAll('circle, rect, path, ellipse, polygon');
    const targets =
      shapes.length > 0
        ? shapes
        : element.matches('circle, rect, path, ellipse, polygon')
          ? [element]
          : [];

    targets.forEach((node) => {
      if (!(node instanceof SVGElement)) {
        return;
      }
      if (!this.originalFills.has(node)) {
        this.originalFills.set(node, node.getAttribute('fill'));
      }
      node.setAttribute('fill', color);
    });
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

  highlightByDeviceId(deviceId: string): void {
    this.clearDeviceHighlight();

    const normalizedId = normalizeDeviceId(deviceId);

    const elements = this.getElementsByDeviceId(deviceId);
    if (elements.length === 0) {
      return;
    }

    this.highlightedDeviceId.set(normalizedId);
    for (const element of elements) {
      element.classList.add('highlighted-obj');
    }
  }

  clearDeviceHighlight(): void {
    for (const elements of this.deviceElementIndex.values()) {
      for (const element of elements) {
        element.classList.remove('highlighted-obj');
      }
    }
    this.highlightedDeviceId.set(null);
  }

  private indexDeviceElements(): void {
    this.deviceElementIndex.clear();

    if (!this.rootSvg) {
      this.boundDevices.set([]);
      return;
    }

    const bindings: SvgDeviceBinding[] = [];

    this.rootSvg.querySelectorAll('[data-device-id]').forEach((element) => {
      const deviceId = element.getAttribute('data-device-id');
      if (!deviceId?.trim()) {
        return;
      }

      const normalizedId = normalizeDeviceId(deviceId);
      const existing = this.deviceElementIndex.get(normalizedId) ?? [];
      existing.push(element);
      this.deviceElementIndex.set(normalizedId, existing);

      bindings.push({ deviceId, normalizedId, element });
    });

    this.boundDevices.set(bindings);
  }

  private resetCanvasState(): void {
    this.clearSelection();
    this.clearDeviceHighlight();
    this.restorePreviewColors();
    this.deviceElementIndex.clear();
    this.boundDevices.set([]);
    this.rootSvg = null;
    this.loaded.set(false);
  }

  private resolveSelectableElement(el: Element): Element | null {
    if (el instanceof SVGSVGElement) return null;
    if (el.closest('defs')) return null;

    const deviceEl = el.closest('[data-device-id]');
    if (deviceEl && this.rootSvg!.contains(deviceEl)) {
      return deviceEl;
    }

    const namedGroup = el.closest('g[id]');
    if (namedGroup && this.rootSvg!.contains(namedGroup)) {
      return namedGroup;
    }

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

  updateSelectedItemAttribute(name: string, value: string): void {
    const selectedElement = this.selectedElement();
    if (!selectedElement) return;
    const trimmed = value.trim();
    if (trimmed === '') {
      selectedElement.removeAttribute(name);
    } else {
      selectedElement.setAttribute(name, trimmed);
    }
  }
  updateSelectedItemAttributes(attributes: { name: string; value: string }[]): void {
    const selectedElement = this.selectedElement();
    if (!selectedElement) return;
    for (const { name, value } of attributes) {
      this.updateSelectedItemAttribute(name, value);
    }
  }
}
