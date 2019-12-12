// @ts-ignore
import { mapFields, mapMultiRowFields } from 'vuex-map-fields';
import { DateTime } from 'luxon';

import eventBus from '../other/eventBus';
import { EntriesAverage, SleepWindowEntry, SleepWindow } from '../models/sleepWindowModels';
import { entriesAverage } from '../other/sleepWindowHelpers';

const template = `
	<div class="sleep-window sleep-window-list mb-5 mt-5">
		<table v-for="window in windows">
			<thead>
				<th class="w-50">{{ labelNightBefore }}</th>
				<th>{{ labelQuality }}</th>
				<th>{{ labelEfficiency }}</th>
			</thead>
			<tbody>
				<tr>
					<th colspan="3"><strong>Sömnfönster</strong> {{ window.inBed }} - {{ window.outOfBed }}</th>
				</tr>
				<tr v-for="entry in window.entries" @click="onEntryClick(entry)">
					<td>{{ formatDate(entry.nightBefore) }}</td>
					<td>
						<div class="sleep-window-list-quality d-flex align-items-center">
							<img :src="getQualityIcon(entry.quality)" class="mr-2"/>
							<span>{{ entry.quality }}</span>
						</div>
					</td>
					<td class="d-flex align-items-center">
						<span class="c-blue-dark mr-3">{{ entry.effectivity }}%</span>
						<img class="sleep-window-list-first-place" v-if="isEffectivityFirstPlace(entry.effectivity)" src="icons/1st_place_black.svg">
					</td>
				</tr>
			</tbody>
			<tfoot>
				<tr>
					<td>{{ labelAverage }}</td>
					<td>{{ average(window).quality }}</td>
					<td>{{ average(window).effectivity }}%</td>
				</tr>
			</tfoot>
		</table>

		<!-- NOW FEJKERI -->
		<div class="p-3 mt-5 mb-5" style="border: 2px solid red">
			<strong>Fejka dagens datum:</strong>
			<input :value="fakeNow"/>
			<span style="color: red; font-size:5rem;" @click="decFakeNow">&#xab</span>
			<span style="color: green; font-size:5rem; float: right" @click="incFakeNow">&#xbb</span>
		</div>
    </div>
`;

export default {
    props: {
		instanceId: String,
		sectionIndex: String,
		labelNightBefore: {
			type: String,
			default: 'Natten till'
		},
		labelQuality: {
			type: String,
			default: 'Kvalitet'
		},
		labelEfficiency: {
			type: String,
			default: 'Effektivitet'
		},
		labelAverage: {
			type: String,
			default: 'Genomsnitt:'
		},
	},
	template,
	mounted() {
		const thisAny = this as any;
		eventBus.$on('action_sleep_window_list_focus', thisAny.focus);
	},
	destroyed() {
		const thisAny = this as any;
		eventBus.$off('action_sleep_window_list_focus', thisAny.focus);
	},
	methods: {
		focus() {
			const thisAny = this as any;
			eventBus.$emit('scrollToSection', thisAny.sectionIndex);
		},
		decFakeNow() {
			const thisAny = this as any;
			const fakeNow = DateTime.fromISO(thisAny.fakeNow);

			thisAny.fakeNow = fakeNow.minus({'days': 1}).toISODate();
		},
		incFakeNow() {
			const thisAny = this as any;
			const fakeNow = DateTime.fromISO(thisAny.fakeNow);

			thisAny.fakeNow = fakeNow.plus({'days': 1}).toISODate();
		},
		formatDate(date: string): string {
			return DateTime.fromISO(date)
				.toLocaleString({locale: 'sv-SE', weekday: 'short', day: 'numeric', month: 'short'})
		},
		getQualityIcon(quality: number) {
			return `icons/sleepwindow/quality_${quality}_active.svg`;
		},
		isEffectivityFirstPlace(effectivity: number): boolean {
			// TODO: Config value for threshold
			return (effectivity > 85);
		},
		average(window: SleepWindow): EntriesAverage {
			return entriesAverage(window.entries || []);
		},
		onEntryClick(entry: SleepWindowEntry) {
			const thisAny = this as any;
			eventBus.$emit('sleepWindowRegisterShowEntry', entry);
			eventBus.$emit('next', {
				sectionIndex: thisAny.sectionIndex
			});
		},
	},
	computed: {
		...mapFields('sleepWindow', [
			'fakeNow',
			'activeWindow',
		]),
		...mapMultiRowFields('sleepWindow', [
			'windows'
		]),
	},
	components: {
	},
};
