// @ts-ignore
import { mapFields, mapMultiRowFields } from 'vuex-map-fields';
import { DateTime } from 'luxon';

import eventBus from '../other/eventBus';
import alert from './alert';
import popup from './popup';
import popupPage from './popupPage';
import { SleepWindowEntry, SleepWindow, SleepWindowConfig } from '../models/sleepWindowModels';
import { entriesAverage, isWithinSleepWindow } from '../other/sleepWindowHelpers';
import { isoToShortWeekdayDateShortMonth } from '../other/utils';
import { TranslationKey } from '../models/translation';

const template = `
	<div>
		<alert v-if="isBeforeFirstNight" :title="labelNewWindowSavedHeader">
			<p>{{ labelNewWindowSavedText }}</p>
		</alert>
		<alert v-else-if="timeForNewWindow && datesToRegister().length" class="mb-5" :title="labelNewWindowHeader">
			<p>{{ labelMissingDays }}</p>

			<button class="btn btn-block btn-primary" @click="onRegisterClick">{{ labelMissingDaysButton }}</button>
		</alert>
		<alert v-else-if="timeForNewWindow" :title="labelNewWindowHeader">
			<p>{{ labelNewWindowText }}</p>

			<button class="btn btn-block btn-primary" @click="onNewWindowClick">{{ labelNewWindowButton }}</button>
		</alert>
		<alert v-else-if="isFirstNightRegistered" :title="labelFirstNightRegisteredHeader">
			<p>{{ labelFirstNightRegisteredText }}</p>
		</alert>

		<button v-if="!timeForNewWindow && datesToRegister().length" class="btn btn-block btn-primary" @click="onRegisterClick">{{ labelRegister }}</button>

		<div class="sleep-window sleep-window-list mb-5 mt-5">
			<table v-for="(window, index) in sortedWindows" class="registered-dates">
				<colgroup>
					<col class="w-10">
					<col>
					<col style="width: 50px;">
					<col style="width: 50px;">
				</colgroup>
				<thead>
					<th colspan="4"><strong>{{ sleepWindowText }}</strong> {{ window.inBed }} - {{ window.outOfBed }}</th>
				</thead>
				<tbody>
					<tr>
						<th><span class="ml-3">{{ labelNightBefore }}</span></th>
						<th class="text-center">{{ labelWithinWindow }}</th>
						<th colspan="2"><span class="ml-2">{{ labelQuality }}/{{ labelEfficiency }}</span></th>
					</tr>
					<tr v-for="entry in entriesWithMissingDates(window)" @click="onEntryClick(entry)" class="cursor-pointer" :class="{ 'bg-c-pink-bright': entry && !entry.quality }">
						<td>
							<span class="ml-3">{{ formatDate(entry) }}</span>
						</td>

						<td>
							<div v-if="entry && entry.toBed && entry.outOfBed" class="within-sleep-window d-flex justify-content-center" @click.stop="onWithinWindowClick">
								<div>
									<img v-if="isWithinSleepWindowToBed(entry, window)" class="icon success" src="icons/successBlack.svg" :title="entry.toBed" />
									<img v-else class="icon failure" src="icons/failureBlack.svg" :title="entry.toBed" />
								</div>

								<div class="ml-1">
									<img v-if="isWithinSleepWindowOutOfBed(entry, window)" class="icon success" src="icons/successBlack.svg" :title="entry.outOfBed" />
									<img v-else class="icon failure" src="icons/failureBlack.svg" :title="entry.outOfBed" />
								</div>
							</div>
						</td>

						<td>
							<div class="sleep-window-list-quality d-flex align-items-center">
								<img v-if="entry" :src="getQualityIcon(entry.quality)" class="icon"/>
								<span v-if="entry && entry.quality" class="quality-text">{{ entry.quality }}</span>
							</div>
						</td>

						<td class="d-flex align-items-center justify-content-end">
							<div v-if="entry && entry.effectivity">
								<span class="c-blue-dark mr-3 font-weight-bold">{{ entry.effectivity }}%</span>
							</div>

							<img v-else-if="entry" :src="getQualityIcon(0)" class="icon mr-3"/>
						</td>
					</tr>

					<tr class="table-section" :class="{ 'bg-c-pink-bright': datesToRegister(window).length }">
						<td colspan="2" :class="{ 'c-orange-medium': datesToRegister(window).length}"><span class="ml-3">{{ labelAverage }}</span></td>
						<td>
							<span v-if="!datesToRegister(window).length" class="font-weight-bold">{{ averageQualityDisplay(window) }}</span>
							<img v-else :src="getQualityIcon(0)" class="icon"/>
						</td>
						<td class="d-flex align-items-center justify-content-end" :class="{ 'bg-c-green-medium': !datesToRegister(window).length && isEffectivityFirstPlace(averageEffectivity(window), window) }">
							<div>
								<span v-if="!datesToRegister(window).length" class="font-weight-bold mr-3">{{ averageEffectivityDisplay(window) }}</span>
								<img v-else :src="getQualityIcon(0)" class="icon mr-3"/>
							</div>
						</td>
					</tr>
				</tbody>
			</table>

			<!-- NOW FEJKERI -->
			<div v-if="useFakeNow" class="p-3 mt-5 mb-5" style="border: 2px solid red">
				<strong>Fejka dagens datum:</strong>
				<input disabled :value="now"/>
				<span class="cursor-pointer" style="color: green; font-size:5rem;" @click="decFakeNow">&#xab</span>
				<span class="cursor-pointer" style="color: green; font-size:5rem; float: right" @click="incFakeNow">&#xbb</span>
			</div>

			<!-- Within sleep window popup -->
			<popup id="sleepWindowWithinPopup">
				<popup-page id="popup-page-0" slot=popupPageSlot>
					<p>
						{{ labelWithinWindowPopupIntro }}
					</p>

					<table class="results-table">
						<tr>
							<td class="p-1 pt-3 px-3">{{ labelWithinWindowPopupGoToBed }}</td>
							<td class="p-1 pt-3 px-3">{{ activeWindow.inBed }}</td>
						</tr>
						<tr>
							<td class="p-1 pb-3 px-3">{{ labelWithinWindowPopupGoOutOfBed }}</td>
							<td class="p-1 pb-3 px-3">{{ activeWindow.outOfBed }}</td>
						</tr>
					</table>

					<p>
						{{ labelWithinWindowPopupText }}
					</p>

					<div>
						<div class="section d-flex justify-content-between align-content-start">
							<div class="d-flex">
								<div class="mt-2"><div class="d-flex icon-wrapper"><img class="icon success" src="icons/successBlack.svg" /></div></div>
								<div class="ml-3 mt-2"><div class="d-flex icon-wrapper"><img class="icon success" src="icons/successBlack.svg" /></div></div>
							</div>
							<div class="ml-4">
								{{ labelWithinWindowPopupAllOk }}
							</div>
						</div>

						<div class="section d-flex justify-content-between align-content-start">
							<div class="d-flex">
								<div class="mt-2"><div class="d-flex icon-wrapper"><img class="icon failure" src="icons/failureBlack.svg" /></div></div>
								<div class="ml-3 mt-2"><div class="d-flex icon-wrapper"><img class="icon failure" src="icons/failureBlack.svg" /></div></div>
							</div>
							<div class="ml-4">
								{{ labelWithinWindowPopupAllNotOk }}
							</div>
						</div>

						<div class="section d-flex justify-content-between align-content-start">
							<div class="d-flex">
								<div class="mt-2"><div class="d-flex icon-wrapper"><img class="icon failure" src="icons/failureBlack.svg" /></div></div>
								<div class="ml-3 mt-2"><div class="d-flex icon-wrapper"><img class="icon success" src="icons/successBlack.svg" /></div></div>
							</div>
							<div class="ml-4">
								{{ labelWithinWindowPopupOutOfBedOk }}
							</div>
						</div>

						<div class="section d-flex justify-content-between align-content-start">
							<div class="d-flex">
								<div class="mt-2"><div class="d-flex icon-wrapper"><img class="icon success" src="icons/successBlack.svg" /></div></div>
								<div class="ml-3 mt-2"><div class="d-flex icon-wrapper"><img class="icon failure" src="icons/failureBlack.svg" /></div></div>
							</div>
							<div class="ml-4">
								{{ labelWithinWindowPopupToBedOk }}
							</div>
						</div>
					</div>

					<p class="mt-5">
						<button class="btn btn-block btn-primary" @click="onHidePopups">Ok</button>
					</p>
				</popup-page>
			</popup>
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
		labelWithinWindow: {
			type: String,
			default: 'Inom sömnfönster'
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
		labelNewWindowSavedHeader: {
			type: String,
			default: 'Bra, nu är ditt sömnfönster bestämt!'
		},
		labelNewWindowSavedText: {
			type: String,
			default: 'Börja registrera din sömn så snart du vaknat imorgon. Om några dagar behöver du utvärdera om du ska ändra ditt sömnfönster.'
		},
		labelFirstNightRegisteredHeader: {
			type: String,
			default: 'Bra jobbat!'
		},
		labelFirstNightRegisteredText: {
			type: String,
			default: 'Nu har du registrerat din första natts sömn, välkommen tillbaka imorgon!'
		},
		labelNewWindowHeader: {
			type: String,
			default: 'Dags att ändra sömnfönster!'
		},
		labelNewWindowText: {
			type: String,
			default: 'Nu har du registrerat sömn i ett antal dagar och det är dags att modifiera ditt sömnfönster.'
		},
		labelMissingDays: {
			type: String,
			default: 'Men det finns oregistrerade dagar, så först behöver du estimera sömnen för de dagarna.'
		},
		labelMissingDaysButton: {
			type: String,
			default: 'Registrera missade dagar'
		},
		labelNewWindowButton: {
			type: String,
			default: 'Ändra sömnfönster'
		},
		labelWithinWindowPopupIntro: {
			type: String,
			default: 'Ditt sömnfönster är satt till:'
		},
		labelWithinWindowPopupText: {
			type: String,
			default: 'Tänk på att inte lägga dig INNAN det eller att gå upp EFTER det.'
		},
		labelWithinWindowPopupGoToBed: {
			type: String,
			default: 'Gå och lägg dig'
		},
		labelWithinWindowPopupGoOutOfBed: {
			type: String,
			default: 'Gå upp'
		},
		labelWithinWindowPopupAllOk: {
			type: String,
			default: 'Du har lagt dig och gått upp inom ditt sömnfönster'
		},
		labelWithinWindowPopupAllNotOk: {
			type: String,
			default: 'Du har lagt dig och gått upp utanför ditt sömnfönster'
		},
		labelWithinWindowPopupOutOfBedOk: {
			type: String,
			default: 'Du har lagt dig utanför ditt sömnfönster men gått upp inom ditt sömnfönster'
		},
		labelWithinWindowPopupToBedOk: {
			type: String,
			default: 'Du har lagt dig inom ditt sömnfönster men gått upp utanför ditt sömnfönster'
		}
	},
	template,
	async created() {
		const thisAny = this as any;
		eventBus.$on('action_sleep_window_list_focus', thisAny.focus);
		eventBus.$on('action_save', thisAny.onSave);
	},
	mounted() {
	},
	destroyed() {
		const thisAny = this as any;
		eventBus.$off('action_sleep_window_list_focus', thisAny.focus);
		eventBus.$off('action_save', thisAny.onSave);
	},
	methods: {
		hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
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
		formatDate(entry: SleepWindowEntry): string {
			if (!entry || !entry.nightBefore) return '';

			const date = entry.nightBefore;

			return isoToShortWeekdayDateShortMonth(date);
		},
		entriesWithMissingDates(window: SleepWindow): SleepWindowEntry[] {
			const thatAny = this as any;

			const datesToRegister: string[] = thatAny.datesToRegister(window);
			const entries = window.entries || [];
			const daysLeft = (window.id === thatAny.activeWindow.id && !entries.length && !datesToRegister.length) ? thatAny.$store.getters['sleepWindow/daysLeft'] : 0;
			const daysLeftRows = new Array(daysLeft);

			const maxNumberOfDatesToRegister = 30;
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
				}).slice(0, maxNumberOfDatesToRegister),
				...daysLeftRows
			];

			return withMissingDates.sort((first, second) => first.nightBefore < second.nightBefore ? -1 : (first.nightBefore === second.nightBefore ? 0 : 1));
		},
		getQualityIcon(quality: number) {
			if (quality === 0) {
				return `icons/missingDay.svg`;
			} else {
				return `icons/sleepwindow/quality_${quality}_active.svg`;
			}
		},
		isEffectivityFirstPlace(effectivity: number): boolean {
			const thatAny = this as any;
			const config = thatAny.config as unknown as SleepWindowConfig;

			return (effectivity >= config.goodSleepPercentage);
		},
		onEntryClick(entry: SleepWindowEntry) {
			if (!entry) return;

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
		onNewWindowClick() {
			const thisAny = this as any;
			eventBus.$emit('sleepWindowConfigurationNewWindow');
			eventBus.$emit('previous', {
				sectionIndex: thisAny.sectionIndex
			});
		},
		onSave() {
			// @ts-ignore
			this.$store.dispatch('sleepWindow/save', { namespace: this.namespace, instanceId: this.instanceId });
		},
		datesToRegister(window: SleepWindow): string[] {
			const thatAny = this as any;

			if (window && thatAny.activeWindow.id !== window.id) return [];

			return thatAny.$store.getters['sleepWindow/datesToRegister'];
		},
		averageQualityDisplay(window: SleepWindow) {
			const average = entriesAverage(window.entries || []).quality;

			return average ? String(average.toFixed(1)) : '';
		},
		averageEffectivityDisplay(window: SleepWindow) {
			const average = entriesAverage(window.entries || []).effectivity;

			return average ? String(average) + '%' : '';
		},
		averageEffectivity(window: SleepWindow): number {
			const average = entriesAverage(window.entries || []).effectivity || 0;

			return average;
		},
		isWithinSleepWindowToBed(entry: SleepWindowEntry, window: SleepWindow) {
			return isWithinSleepWindow(entry.toBed, window);
		},
		isWithinSleepWindowOutOfBed(entry: SleepWindowEntry, window: SleepWindow) {
			return isWithinSleepWindow(entry.outOfBed, window);
		},
		onHidePopups() {
			eventBus.$emit('hidepopups');
		},
		onWithinWindowClick() {
			eventBus.$emit('showPopup', 'sleepWindowWithinPopup');
		},
	},
	computed: {
		...mapFields([
			'fakeNow',
			'useFakeNow'
		]),
		...mapFields('sleepWindow', [
			'activeWindow',
			'config',
		]),
		...mapMultiRowFields('sleepWindow', [
			'windows'
		]),
		now(): string {
			const thatAny = this as any;
			const now = thatAny.$store.getters['now'];

			return now;
		},
		sortedWindows() {
			const windows: SleepWindow[] = this.windows;
			return windows.sort((a, b) => a.startDate < b.startDate ? -1 : (a.startDate === b.startDate ? 0 : 1)).reverse();
		},
		timeForNewWindow(): boolean {
			// @ts-ignore
			return this.$store.getters['sleepWindow/timeForNewWindow'];
		},
		isBeforeFirstNight(): boolean {
			const thatAny = this as any;
			return !thatAny.datesToRegister().length && !thatAny.activeWindow.entries.length;
		},
		isFirstNightRegistered(): boolean {
			const thatAny = this as any;
			return thatAny.activeWindow.entries.length === 1 && !thatAny.datesToRegister().length;
		},
		sleepWindowText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.sleepWindow_sleepWindow)
		},
	},
	components: {
		alert,
		popup,
		popupPage,
	},
};
