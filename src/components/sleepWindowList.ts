// @ts-ignore
import { mapFields, mapMultiRowFields } from 'vuex-map-fields';
import { DateTime } from 'luxon';

import eventBus from '../other/eventBus';
import alert from './alert';
import { EntriesAverage, SleepWindowEntry, SleepWindow } from '../models/sleepWindowModels';
import { entriesAverage } from '../other/sleepWindowHelpers';

const template = `
	<div>
	<alert v-if="false">
		<div>
			<h3>Dags att ändra sömnfönster</h3>
			<p>Men du har missat två dagar, så först behöver du estimera sömnen för de dagarna.</p>
		</div>
	</alert>

		<button class="btn btn-block btn-primary" @click="onRegisterClick">{{ labelRegister }}</button>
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
					<tr v-for="entry in entriesWithMissingDates(window.entries)" @click="onEntryClick(entry)" :class="{ 'bg-c-pink-bright': !entry.quality }">
						<td>{{ formatDate(entry.nightBefore) }}</td>
						<td>
							<div class="sleep-window-list-quality d-flex align-items-center">
								<img :src="getQualityIcon(entry.quality)" class="mr-2"/>
								<span v-if="entry.quality">{{ entry.quality }}</span>
							</div>
						</td>
						<td class="d-flex align-items-center">
							<div v-if="entry.effectivity">
								<span class="c-blue-dark mr-3">{{ entry.effectivity }}%</span>
								<img class="sleep-window-list-first-place" v-if="isEffectivityFirstPlace(entry.effectivity)" src="icons/1st_place_black.svg">
							</div>

							<img v-else :src="getQualityIcon(0)"/>
						</td>
					</tr>
				</tbody>
				<tfoot>
					<tr :class="{ 'bg-c-pink-bright': datesToRegister.length , 'c-orange-medium': datesToRegister.length}">
						<td>{{ labelAverage }}</td>
						<td>
							<span v-if="!datesToRegister.length">{{ average(window).quality }}</span>
							<img v-else :src="getQualityIcon(0)"/>
						</td>
						<td>
							<span v-if="!datesToRegister.length">{{ average(window).effectivity }}%</span>
							<img v-else :src="getQualityIcon(0)"/>
						</td>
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
	</div>
`;

export default {
    props: {
		instanceId: String,
		namespace: String,
		sectionIndex: String,
		labelRegister: {
			type: String,
			default: 'Registrera sömn'
		},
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
	async created() {
		//@ts-ignore
		await this.$store.dispatch('sleepWindow/load', this.namespace, this.instanceId); // TODO: Not sure which component to put this in
	},
	mounted() {
		const thisAny = this as any;
		eventBus.$on('action_sleep_window_list_focus', thisAny.focus);
		eventBus.$on('action_save', thisAny.onSave);
	},
	destroyed() {
		const thisAny = this as any;
		eventBus.$off('action_sleep_window_list_focus', thisAny.focus);
		eventBus.$off('action_save', thisAny.onSave);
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
		entriesWithMissingDates(entries: SleepWindowEntry[]): SleepWindowEntry[] {
			//@ts-ignore
			const datesToRegister: string[] = this.datesToRegister;

			const withMissingDates = [
				...entries,
				...datesToRegister.map(date => {
					const entry: SleepWindowEntry = {
						nightBefore: date,
						toBed: '',
						outOfBed: '',
						awake: '',
						quality: 0,
						effectivity: 0,
					}

					return entry;
				})
			];

			return withMissingDates.sort((first, second) => first.nightBefore < second.nightBefore ? -1 : (first.nightBefore === second.nightBefore ? 0 : 1));
		},
		getQualityIcon(quality: number) {
			if (quality === 0) {
				return `icons/sleepwindow/missingDay.svg`;
			} else {
				return `icons/sleepwindow/quality_${quality}_active.svg`;
			}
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
		onRegisterClick() {
			const thisAny = this as any;
			eventBus.$emit('sleepWindowRegisterEntry');
			eventBus.$emit('next', {
				sectionIndex: thisAny.sectionIndex
			});
		},
		onSave() {
			// @ts-ignore
			this.$store.dispatch('sleepWindow/save', this.namespace, this.instanceId); // TODO: Not sure in which component to put this in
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
		datesToRegister(): string[] {
			// @ts-ignore
			return this.$store.getters['sleepWindow/datesToRegister'];
		},
	},
	components: {
		alert,
	},
};
