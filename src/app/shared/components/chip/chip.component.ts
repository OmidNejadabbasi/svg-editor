import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
@Component({
  selector: 'app-chip',
  imports: [NgIconComponent],
  viewProviders: [provideIcons({ lucideX })],
  templateUrl: './chip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipComponent {
  readonly label = input('');
  readonly removable = input(true);
  readonly dismissed = output<Event>();
  readonly clicked = output<void>();
}
