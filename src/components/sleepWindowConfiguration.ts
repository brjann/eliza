// @ts-ignore
import { mapState } from 'vuex';
// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { DateTime, Duration } from 'luxon';

import timePicker from './timePicker';
import timePickerView from './timePickerView';
import eventBus from '../other/eventBus';
import yesNo from './yesNo';
import { SleepWindowDuration, SleepWindowEstimate, SleepWindow, EntriesAverage, SleepWindowConfig } from '../models/sleepWindowModels';
import { asleepInBed, entriesAverage, getDuration, addMinuesToDuration } from '../other/sleepWindowHelpers';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5">
		<div class="mb-3" v-if="newWindow && hadGoodSleep">
			<p class="mb-4">
				Du har nu en <span class="c-blue-dark font-weight-bold">god sömneffektivitet</span> (över {{config.goodSleepPercentage}}%),
				om du tänker på perioden {{ activeWindowStr }}:
			</p>

			<div class="card-section d-flex align-items-center justify-content-between">
				<label class="flex-shrink-0 w-75 mb-0">{{ labelSleepQualityQuestion }}</label>
				<yes-no v-model="goodSleepAnswer" @input="calcInBed"></yes-no>
			</div>

			<div class="card-section d-flex align-items-center justify-content-between">
				<label class="flex-shrink-0 w-75 mb-0">{{ labelSleepyQuestion }}</label>
				<yes-no v-model="sleepyAnswer" @input="calcInBed"></yes-no>
			</div>
		</div>

		<div v-if="showEstimate()" class="mb-4 mt-4">
			<div v-if="newWindow">
				<p v-if="hadGoodSleep && goodSleepAnswer && sleepyAnswer">
					Eftersom <span class="c-blue-dark font-weight-bold">din sömneffektivitet är god</span>, men du upplever
					<span class="c-blue-dark font-weight-bold">sömnighet på dagarna</span> bör du öka ditt sömnfönster till:
				</p>
				<p v-else-if="hadGoodSleep && !goodSleepAnswer && !sleepyAnswer">
					Eftersom <span class="c-blue-dark font-weight-bold">din sömneffektivitet inte är god</span>, men du inte upplever
					<span class="c-blue-dark font-weight-bold">sömnighet på dagarna</span> bör du minska ditt sömnfönster till:
				</p>
				<p v-else-if="hadGoodSleep">
					Du bör behålla ditt sömnfönster:
				</p>
				<p v-else>
					Din sömneffektivitet är <span class="c-blue-dark font-weight-bold">under {{ config.goodSleepPercentage }}%</span> så du bör minska ditt sömnfönster till:
				</p>
			</div>
			<p v-else>
				{{ labelFirstWindowIntro }}
			</p>
		</div>

		<div v-if="showEstimate()">
			<div v-if="!newWindow && isFirstWindow">
				<p>
					<h2 class="c-blue-dark">{{ labelSuggestedWindow }}</h2>
				</p>
			</div>
			<div v-else-if="!newWindow">
				<p>
					<h2 class="c-blue-dark">{{ labelActiveWindow }}</h2>
				</p>
			</div>
			<p>
				<div class="sleep-window-result-box p-4 mb-5 text-center w-100">
					<h2><span class="font-weight-bold">{{ suggestedWindowDuration.hours }}<small class="mr-3">tim</small>{{ suggestedWindowDuration.minutes }}<small>min</small></span></h2>
				</div>
			</p>


			<div v-if="newWindow">
				<div class="card-section d-flex flex-column">
					<div class="d-flex align-items-center justify-content-between">
						<label class="flex-shrink-0 w-75 mb-0">{{ labelOutOfBed }}</label>
						<time-picker-view v-model="newOutOfBed" :expanded.sync="timePickerVisibility.outOfBed"></time-picker-view>
					</div>

					<time-picker :visible="timePickerVisibility.outOfBed" v-model="newOutOfBed" @input="calcInBed" :default="config.timePickerOutOfBedDefault" :minutesStep="config.timePickerMinutesStep" class="mx-auto my-4"></time-picker>
				</div>

				<div class="card-section d-flex align-items-center justify-content-between">
					<label class="flex-shrink-0 w-75 mb-0">{{ labelGoesToBed }}</label>
					<time-picker-view v-model="newInBed"></time-picker-view>
				</div>
			</div>
			<div v-else>
				<div class="card-section d-flex flex-column">
					<div class="d-flex align-items-center justify-content-between">
						<label class="flex-shrink-0 w-75 mb-0">{{ labelOutOfBed }}</label>
						<time-picker-view v-model="outOfBed" :expanded.sync="timePickerVisibility.outOfBed"></time-picker-view>
					</div>

					<time-picker :visible="timePickerVisibility.outOfBed" v-model="outOfBed" @input="calcInBed" :default="config.timePickerOutOfBedDefault" :minutesStep="config.timePickerMinutesStep" class="mx-auto my-4"></time-picker>
				</div>

				<div class="card-section d-flex align-items-center justify-content-between">
					<label class="flex-shrink-0 w-75 mb-0">{{ labelGoesToBed }}</label>
					<time-picker-view v-model="inBed"></time-picker-view>
				</div>
			</div>
		</div>
    </div>
`;

type VisibilityMap = {
	outOfBed: boolean,
};

type Data = {
	newWindow: boolean,
	newOutOfBed: string,
	newInBed: string,
	goodSleepAnswer: boolean | null,
	sleepyAnswer: boolean | null,
	timePickerVisibility: VisibilityMap,
};

export default {
    props: {
		namespace: String,
		instanceId: String,
		sectionIndex: String,
		labelFirstWindowIntro: {
			type: String,
			default: 'Ditt sömnfönster bestämmer mellan vilka tider du får ligga i sängen. Genom att bara vara i sängen inom ditt sömnfönster kommer du att kunna somna snabbare, sova djupare och stärka associationen mellan säng och sömn.'
		},
		labelSuggestedWindow: {
			type: String,
			default: 'Du bör börja med ett sömnfönster:'
		},
		labelActiveWindow: {
			type: String,
			default: 'Ditt nuvarande sömnfönster:'
		},
		labelOutOfBed: {
			type: String,
			default: 'När behöver du gå upp?'
		},
		labelGoesToBed: {
			type: String,
			default: 'Gå och lägg dig tidigast'
		},
		labelSleepQualityQuestion: {
			type: String,
			default: 'Tycker du att du SOVIT bra?'
		},
		labelSleepyQuestion: {
			type: String,
			default: 'Har du lidit av sömnighet på dagarna?'
		},
		days: {
			type: String,
			default: '6'
		},
		goodSleepPercentage: {
			type: String,
			default: '85'
		},
		minutesIncrease: {
			type: String,
			default: '15'
		},
		minutesDecrease: {
			type: String,
			default: '15'
		},
		timePickerMinutesStep: {
			type: String,
			default: '15'
		},
		timePickerToBedDefault: {
			type: String,
			default: '22:00'
		},
		timePickerOutOfBedDefault: {
			type: String,
			default: '07:00'
		}
	},
	template,
	data: (): Data => {
		return {
			newWindow: false,
			newOutOfBed: '',
			newInBed: '',
			goodSleepAnswer: null,
			sleepyAnswer: null,
			timePickerVisibility: {
				outOfBed: false,
			}
		}
	},
	created() {
		const thatAny = this as any;

		eventBus.$on('action_save', thatAny.onSave);
		eventBus.$on('sleepWindowStoreLoaded', thatAny.onSleepWindowStoreLoaded);
		eventBus.$on('sleepWindowConfigurationNewWindow', thatAny.onSleepWindowConfigurationNewWindow);
	},
	mounted() {
	},
	destroyed() {
		const thatAny = this as any;
		eventBus.$off('action_save', thatAny.onSave);
		eventBus.$off('sleepWindowStoreLoaded', thatAny.onSleepWindowStoreLoaded);
		eventBus.$off('sleepWindowConfigurationNewWindow', thatAny.onSleepWindowConfigurationNewWindow);
	},
	methods: {
		onSleepWindowStoreLoaded() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			that.newOutOfBed = thatAny.outOfBed;

			thatAny.$store.commit('sleepWindow/setConfig', {
				days: Number(thatAny.days),
				goodSleepPercentage: Number(thatAny.goodSleepPercentage),
				minutesIncrease: Number(thatAny.minutesIncrease),
				minutesDecrease: Number(thatAny.minutesDecrease),
				timePickerMinutesStep: Number(thatAny.timePickerMinutesStep),
				timePickerToBedDefault: thatAny.timePickerToBedDefault,
				timePickerOutOfBedDefault: thatAny.timePickerOutOfBedDefault,
			});
		},
		onSleepWindowConfigurationNewWindow() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			that.goodSleepAnswer = null;
			that.sleepyAnswer = null;
			that.newWindow = true;
			that.newOutOfBed = thatAny.activeWindow.outOfBed;
			this.calcInBed();
		},
		calcInBed() {
			const thatAny = this as any;
			const that = this as unknown as Data;
			const suggestedWindow: SleepWindowDuration = thatAny.suggestedWindowDuration;

			let outOfBed = that.newWindow ? that.newOutOfBed || thatAny.outOfBed : thatAny.outOfBed;
			if (outOfBed && suggestedWindow && suggestedWindow.hours) {
				if (isNaN(Number(outOfBed.split(':')[0])) || isNaN(Number(outOfBed.split(':')[1]))) return;

				const outOfBedHour = Number(outOfBed.split(':')[0]);
				const outOfBedMinutes = Number(outOfBed.split(':')[1]);

				const inBed = DateTime.fromObject({
					hour: outOfBedHour,
					minute: outOfBedMinutes
				}).minus(Duration.fromObject({
					hours: suggestedWindow.hours,
					minutes: suggestedWindow.minutes
				})).toLocaleString({locale: 'sv-SE', hour: '2-digit', minute: '2-digit'});

				if (that.newWindow) {
					that.newInBed = inBed;
				} else {
					thatAny.inBed = inBed;
				}
			}
		},
		average(window: SleepWindow): EntriesAverage {
			return entriesAverage(window.entries || []);
		},
		async onSave() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			// Not ready to save yet if estimate isn't shown
			if (!this.showEstimate()) return;

			if (that.newWindow) {
				thatAny.$store.commit('sleepWindow/newWindow', { inBed: that.newInBed, outOfBed: that.newOutOfBed });
				that.newWindow = false;
			}

			thatAny.$store.dispatch('sleepWindow/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
		},
		showEstimate(): boolean {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (that.newWindow && thatAny.hadGoodSleep && (that.goodSleepAnswer === null || that.sleepyAnswer === null)) {
				return false;
			}

			return true;
		}
	},
	computed: {
		...mapState('sleepWindow', {
			estimate: (state: any) => state.estimate
		}),
		...mapFields('sleepWindow', [
			'activeWindow',
			'activeWindow.outOfBed',
			'activeWindow.inBed',
			'config',
		]),
		suggestedWindowDuration(): SleepWindowDuration {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (that.newWindow) {
				const config = thatAny.config as unknown as SleepWindowConfig;
				const activeWindow = thatAny.activeWindow as unknown as SleepWindow;

				const currentDuration = getDuration(activeWindow.inBed, activeWindow.outOfBed);

				let suggestedDiffInMin = 0;
				if (this.hadGoodSleep && that.goodSleepAnswer && that.sleepyAnswer) {
					// Good sleep but feeling sleepy
					suggestedDiffInMin = config.minutesIncrease
				} else if (this.hadGoodSleep && !that.goodSleepAnswer && !that.sleepyAnswer) {
					// Bad sleep but not feeling sleepy
					suggestedDiffInMin = -1 * config.minutesDecrease;
				} else if (this.hadGoodSleep) {
					// Bad sleep but not feeling sleepy OR Good sleep and feeling sleepy
					suggestedDiffInMin = 0;
				} else {
					// Bad sleep quality (no questions asked)
					suggestedDiffInMin = -1 * config.minutesDecrease;
				}

				const newDuration = addMinuesToDuration(currentDuration, suggestedDiffInMin);

				return newDuration;
			} else if (thatAny.isFirstWindow) {
				const estimate = this.estimate as unknown as SleepWindowEstimate;

				return asleepInBed(estimate);
			} else {
				const activeWindow = thatAny.activeWindow as unknown as SleepWindow;

				return getDuration(activeWindow.inBed, activeWindow.outOfBed);
			}
		},
		datesToRegister(): string[] {
			// @ts-ignore
			return this.$store.getters['sleepWindow/datesToRegister'];
		},
		isFirstWindow(): boolean {
			// @ts-ignore
			return this.$store.getters['sleepWindow/isFirstWindow'];
		},
		averageSleepEffectivity(): number {
			const activeWindow = this.activeWindow as unknown as SleepWindow;
			const average = entriesAverage(activeWindow.entries || []);

			return average.effectivity;
		},
		hadGoodSleep(): boolean {
			const thatAny = this as any;
			const config = thatAny.config as unknown as SleepWindowConfig;

			return (this.averageSleepEffectivity >= config.goodSleepPercentage);
		},
		activeWindowStr(): string {
			const thatAny = this as any;
			return thatAny.$store.getters['sleepWindow/activeWindowStr'];
		}
	},
	components: {
		yesNo,
		timePicker,
		timePickerView,
	},
};
