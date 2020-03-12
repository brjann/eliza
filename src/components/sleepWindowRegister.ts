// @ts-ignore
import Vue from 'vue';

import timePicker from './timePicker';
import timePickerView from './timePickerView';
import eventBus from '../other/eventBus';
//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import { SleepWindowEntry, SleepWindowDuration } from '../models/sleepWindowModels';
import { isSleepWindowEntryValid, getDuration } from '../other/sleepWindowHelpers';

function createDefaultEntry(): SleepWindowEntry {
	return {
		nightBefore: '',
		toBed: '',
		outOfBed: '',
		awake: '',
		quality: 0,
		effectivity: 0,
	};
}

const template = `
	<div class="sleep-window sleep-window-register mb-5">
		<!-- Night before -->
		<div class="card-section d-flex align-items-center justify-content-between">
			<label class="flex-shrink-0 mb-0">{{ labelNightBefore }}</label>
			<select class="border-0" v-model="entry.nightBefore">
				<option v-for="toRegister in datesToRegister" :value="toRegister.date">{{ toRegister.display }}</option>
			</select>
		</div>

		<!-- To bed -->
		<div class="card-section d-flex flex-column">
			<div class="d-flex align-items-center justify-content-between">
				<label class="flex-shrink-0 mb-0">{{ labelWhenInBed }}</label>
				<time-picker-view v-model="entry.toBed" :expanded.sync="timePickerVisibility.toBed"></time-picker-view>
			</div>

			<time-picker :visible="timePickerVisibility.toBed" v-model="entry.toBed" :default="timePickerToBedDefault" :minutesStep="timePickerMinutesStep" class="mx-auto my-4"></time-picker>
		</div>

		<!-- Out of bed -->
		<div class="card-section d-flex flex-column">
			<div class="d-flex align-items-center justify-content-between">
				<label class="flex-shrink-0 mb-0">{{ labelWhenOutOfBed }}</label>
				<time-picker-view v-model="entry.outOfBed" :expanded.sync="timePickerVisibility.outOfBed"></time-picker-view>
			</div>

			<time-picker :visible="timePickerVisibility.outOfBed" v-model="entry.outOfBed" :default="timePickerOutOfBedDefault" :minutesStep="timePickerMinutesStep" class="mx-auto my-4"></time-picker>
		</div>

		<!-- Awake -->
		<div class="card-section d-flex flex-column">
			<div class="d-flex align-items-center justify-content-between">
				<label class="flex-shrink-0 mb-0">{{ labelAwake }}</label>
				<time-picker-view v-model="entry.awake" :expanded.sync="timePickerVisibility.awake"></time-picker-view>
			</div>

			<time-picker :visible="timePickerVisibility.awake" v-model="entry.awake" :minutesStep="timePickerMinutesStep" class="mx-auto my-4"></time-picker>
		</div>

		<!-- Quality -->
		<div class="card-section d-flex align-items-center">
			<div class="w-100">
				<label class="flex-shrink-0 mb-0">{{ labelQuality }}</label>
				<div class="sleep-window-register-quality d-flex justify-content-between mt-4 mb-4">
					<div class="d-flex align-items-center" :class="{inactive: !isQualityActive(quality)}" v-for="quality in 5" @click="entry.quality = quality">
						<img :src="getQualityIcon(quality)" class="mr-2"/>
						<span>{{ quality }}</span>
					</div>
				</div>
			</div>
		</div>

		<!-- Result -->
		<div class="card-section d-flex align-items-center">
			<div class="sleep-window-register-result w-100">
				<table class="w-100">
					<thead>
						<th>Tid i sängen</th>
						<th>Sömn</th>
						<th>Sömneffektivitet</th>
					</thead>
					<tbody>
						<tr>
							<td>
								<span v-if="durationInBed">{{ durationInBed.hours }}<small>tim</small> {{ durationInBed.minutes }}<small>min</small></span>
								<span v-else>-</span>
							</td>
							<td>
								<span v-if="asleep">{{ asleep.hours }}<small>tim</small> {{ asleep.minutes }}<small>min</small></span>
								<span v-else>-</span>
							</td>
							<td>
								<span v-if="sleepEffectivity">{{ sleepEffectivity }}%</span>
								<span v-else>-</span>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
    </div>
`;

enum RegisterMode {
	New,
	Edit,
}

type VisibilityMap = {
	toBed: boolean,
	outOfBed: boolean,
	awake: boolean,
};

type SleepWindowRegisterData = {
	entry: SleepWindowEntry,
	mode: RegisterMode,
	timePickerVisibility: VisibilityMap,
};

export default {
    props: {
		instanceId: String,
		sectionIndex: String,
		labelNightBefore: {
			type: String,
			default: 'Natten till?'
		},
		labelWhenInBed: {
			type: String,
			default: 'När gick du till sängs?'
		},
		labelWhenOutOfBed: {
			type: String,
			default: 'När steg du upp?'
		},
		labelAwake: {
			type: String,
			default: 'Hur länge var du vaken (inom ditt sömnfönster)?'
		},
		labelQuality: {
			type: String,
			default: 'Sömnkvalitet (Hur bra sov du?)'
		},
		labelTimeInBed: {
			type: String,
			default: 'Tid i sängen'
		},
		labelAsleep: {
			type: String,
			default: 'Sömn'
		},
		labelEfficiency: {
			type: String,
			default: 'Sömneffektivitet'
		},
	},
	template,
	data: (): SleepWindowRegisterData => {
		return {
			entry: createDefaultEntry(),
			mode: RegisterMode.New,
			timePickerVisibility: {
				toBed: false,
				outOfBed: false,
				awake: false,
			},
		}
	},
	created() {
		const that = this as any;
		eventBus.$on('action_sleep_window_register_save', that.onEntrySave);
		eventBus.$on('action_sleep_window_register_focus', that.focus);
		eventBus.$on('sleepWindowRegisterEntry', that.registerEntry);
		eventBus.$on('sleepWindowRegisterShowEntry', that.showEntry);
	},
	mounted() {
	},
	destroyed() {
		const that = this as any;
		eventBus.$off('action_sleep_window_register_save', that.onEntrySave);
		eventBus.$off('action_sleep_window_register_focus', that.focus);
		eventBus.$off('sleepWindowRegisterEntry', that.registerEntry);
		eventBus.$off('sleepWindowRegisterShowEntry', that.showEntry);
	},
	methods: {
		focus() {
			const thisAny = this as any;
			eventBus.$emit('scrollToSection', thisAny.sectionIndex);
		},
		registerEntry(entry: SleepWindowEntry) {
			const that = this as unknown as SleepWindowRegisterData;

			this.closeTimePickers()

			that.mode = RegisterMode.New;
		},
		showEntry(entry: SleepWindowEntry) {
			const that = this as unknown as SleepWindowRegisterData;

			const copyToShow = JSON.parse(JSON.stringify(entry));
			that.entry = copyToShow;
			that.mode = RegisterMode.Edit;
		},
		isQualityActive(quality: number) {
			const that = this as unknown as SleepWindowRegisterData;
			return that.entry.quality === quality;
		},
		getQualityIcon(quality: number) {
			const thisAny = this as any;
			const activeStr = thisAny.isQualityActive(quality) ? 'active' : 'inactive';
			return `icons/sleepwindow/quality_${quality}_${activeStr}.svg`;
		},
		onEntrySave() {
			const thisAny = this as any;
			const that = this as unknown as SleepWindowRegisterData;

			// Validate input
			// TODO: Should mark invalid fields
			that.entry.effectivity = thisAny.sleepEffectivity;
			if (!isSleepWindowEntryValid(that.entry)) {
				console.log(`Tried to save but sleep window entry is not valid: ${JSON.stringify(that.entry)}`);
				return;
			}

			const copyToStore = JSON.parse(JSON.stringify(that.entry));
			thisAny.$store.commit('sleepWindow/addSleepWindowEntry', copyToStore);

			// Reset local entry
			Object.assign(that.entry, createDefaultEntry());
			this.closeTimePickers()

			// TODO: Check if there are more days to register and stay in this view in that case?
			eventBus.$emit('previous', {
				sectionIndex: thisAny.sectionIndex
			});
			eventBus.$emit('action', 'save');
		},
		closeTimePickers() {
			const that = this as unknown as SleepWindowRegisterData;

			for (const picker in that.timePickerVisibility) {
				// @ts-ignore
				that.timePickerVisibility[picker] = false;
			}
		},
	},
	computed: {
		...mapFields('sleepWindow', [
			'fakeNow',
			'config.timePickerMinutesStep',
			'config.timePickerToBedDefault',
			'config.timePickerOutOfBedDefault',
		]),
		datesToRegister() {
			const that = this as unknown as SleepWindowRegisterData;
			let formattedDates = [];

			// Edit existing entry, only return that date
			if (that.mode === RegisterMode.Edit && that.entry) {
				formattedDates = [{
					date: that.entry.nightBefore,
					display: that.entry.nightBefore
				}];
			} else {
				// New entry, get all unregistered dates

				// @ts-ignore
				const dates: string[] = this.$store.getters['sleepWindow/datesToRegister'];

				formattedDates = dates.map(date => {
					return {
						date: date,
						display: (this.fakeNow == date ? 'idag' : date)
						// TODO: WITHOUT FAKE DATE: display: (DateTime.local().toISODate() == date ? 'idag' : date)
					};
				});
			}

			return formattedDates;
		},
		durationInBed(): SleepWindowDuration | undefined {
			const that = this as unknown as SleepWindowRegisterData;
			if (!that.entry || !that.entry.toBed || !that.entry.outOfBed) {
				return undefined;
			}

			return getDuration(that.entry.toBed, that.entry.outOfBed);
		},
		asleep(): SleepWindowDuration | undefined {
			const that = this as unknown as SleepWindowRegisterData;
			if (!that.entry || !that.entry.toBed || !that.entry.outOfBed || !that.entry.awake) {
				return undefined;
			}

			const awake = that.entry.awake || '00:00';

			return getDuration(that.entry.toBed, that.entry.outOfBed, awake);
		},
		sleepEffectivity(): number {
			const thisAny = this as any;
			const that = this as unknown as SleepWindowRegisterData;

			if (!thisAny.durationInBed || !thisAny.asleep) return 0;

			const inBedTotalMinutes = thisAny.durationInBed.hours * 60 + thisAny.durationInBed.minutes;
			const asleepTotalMinutes = thisAny.asleep.hours * 60 + thisAny.asleep.minutes;

			if (!inBedTotalMinutes || !asleepTotalMinutes || !that.entry.awake) return 0;

			const effectivityPercentageRounded = Math.round(100 * (asleepTotalMinutes / inBedTotalMinutes));

			return effectivityPercentageRounded;
		}
	},
	components: {
		timePicker,
		timePickerView,
	},
};
