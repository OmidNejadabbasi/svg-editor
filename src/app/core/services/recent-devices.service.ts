import { computed, Injectable, signal } from '@angular/core';
import { Device } from '../models/Device';

@Injectable({ providedIn: 'root' })
export class RecentDevicesService {
  private readonly recentDevices = signal<Queue<Device>>(new Queue<Device>());
  readonly recentDevices$ = computed(() => this.recentDevices().getElements());
  readonly recentDevicesLength$ = computed(
    () => this.recentDevices().getElements().length,
  );
  addDevice(device: Device): void {
    this.recentDevices().push(device);
    this.recentDevices.set(this.recentDevices());
  }
  removeDevice(device: Device): void {
    this.recentDevices().remove(device);
    this.recentDevices.set(this.recentDevices());
  }
}

export class Queue<T> {
  maxElements: number = 5;
  getId: (element: T) => string;
  constructor(
    maxElements: number = 5,
    getId: (element: T) => string = (e:any) => e.id,
  ) {
    this.getId = getId;
    this.maxElements = maxElements;
  }
  elements: T[] = [];
  push(element: T): void {
    // only allow unique getId
    if (this.elements.some((e) => this.getId(e) === this.getId(element))) {
      return;
    }
    this.elements.push(element);
    if (this.elements.length > this.maxElements) {
      this.elements.shift();
    }
  }
  pop() {
    this.elements.pop();
  }
  remove(element: T): void {
    // use splice and getId
    this.elements.splice(this.elements.findIndex((e) => this.getId(e) === this.getId(element)), 1);
  }
  getElements(): T[] {
    return this.elements;
  }
  clear(): void {
    this.elements = [];
  }
}
