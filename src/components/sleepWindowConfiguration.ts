// @ts-ignore
import { mapState } from 'vuex';
// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { DateTime, Duration } from 'luxon';

import timePickerSection from './timePickerSection'
import eventBus from '../other/eventBus';
import yesNo from './yesNo';
import { SleepWindowDuration, SleepWindowEstimate, SleepWindow, EntriesAverage, SleepWindowConfig } from '../models/sleepWindowModels';
import { asleepInBed, entriesAverage, getDuration, addMinuesToDuration } from '../other/sleepWindowHelpers';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5">
		<div class="mb-3" v-if="newWindow && hadGoodSleep">
			<p class="mb-4" v-html="newWindowGoodSleepQuestion"></p>

			<div class="card-section d-flex align-items-center justify-content-between py-4">
				<label class="flex-shrink-0 w-75 mb-0">{{ labelSleepQualityQuestion }}</label>
				<yes-no v-model="goodSleepAnswer" @input="calcInBed"></yes-no>
			</div>

			<div class="card-section d-flex align-items-center justify-content-between py-4">
				<label class="flex-shrink-0 w-75 mb-0">{{ labelSleepyQuestion }}</label>
				<yes-no v-model="sleepyAnswer" @input="calcInBed"></yes-no>
			</div>
		</div>

		<div v-if="showEstimate()" class="mb-5 mt-5">
			<div v-if="newWindow">
				<p v-if="hadGoodSleep && goodSleepAnswer && sleepyAnswer" v-html="newWindowGoodSleepButSleepy"></p>
				<p v-else-if="hadGoodSleep && !goodSleepAnswer && !sleepyAnswer" v-html="newWindowBadSleepButNotSleepy"></p>
				<p v-else-if="hadGoodSleep">
					{{ labelNewWindowKeep }}
				</p>
				<p v-else v-html="newWindowBadSleepPercentage"></p>
			</div>

			<p v-else>
				{{ labelFirstWindowIntro }}
			</p>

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

			<table class="results-table mt-4">
				<tr>
					<!--<td class="p-3">{{ labelActiveWindowTable }}</td>
					<td class="p-3">{{ suggestedWindowDuration.hours }} timmar <span v-if="suggestedWindowDuration.minutes">{{ suggestedWindowDuration.minutes }} minuter</span></td>-->

					<td class="p-3 text-center">{{ suggestedWindowDuration.hours }} timmar <span v-if="suggestedWindowDuration.minutes">{{ suggestedWindowDuration.minutes }} minuter</span></td>
				</tr>
			</table>
		</div>

		<div v-if="showEstimate()">
			<div v-if="newWindow">
				<time-picker-section v-model="newOutOfBed" @input="calcInBed" :label="labelOutOfBed" :defaultTime="config.timePickerOutOfBedDefault" :minutesStep="config.timePickerMinutesStep" />
				<time-picker-section v-model="newInBed" :label="labelGoesToBed" read-only />
			</div>
			<div v-else>
				<time-picker-section v-model="outOfBed" @input="calcInBed" :label="labelOutOfBed" :defaultTime="config.timePickerOutOfBedDefault" :minutesStep="config.timePickerMinutesStep" />
				<time-picker-section v-model="inBed" :label="labelGoesToBed" read-only />
			</div>
		</div>
    </div>
`;

type Data = {
	newWindow: boolean,
	newOutOfBed: string,
	newInBed: string,
	goodSleepAnswer: boolean | null,
	sleepyAnswer: boolean | null,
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
		labelActiveWindowTable: {
			type: String,
			default: 'Sömnfönster'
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
		labelNewWindowGoodSleepQuestion: {
			type: String,
			default: 'Du har nu en {} (över {}%), om du tänker på perioden {}:'
		},
		labelGoodSleepEffectivity: {
			type: String,
			default: 'god sömneffektivitet'
		},
		labelNewWindowGoodSleepButSleepy: {
			type: String,
			default: 'Eftersom {}, men du upplever {} bör du öka ditt sömnfönster till:'
		},
		labelNewWindowGoodSleep: {
			type: String,
			default: 'du sovit bra'
		},
		labelNewWindowSleepy: {
			type: String,
			default: 'sömnighet på dagarna'
		},
		labelNewWindowBadSleepButNotSleepy: {
			type: String,
			default: 'Eftersom {}, men du inte upplever {} bör du minska ditt sömnfönster till:'
		},
		labelNewWindowBadSleep: {
			type: String,
			default: 'du inte sovit bra'
		},
		labelNewWindowBadSleepPercentage: {
			type: String,
			default: 'Din sömneffektivitet är {} så du bör minska ditt sömnfönster till:'
		},
		labelNewWindowKeep: {
			type: String,
			default: 'Du bör behålla ditt sömnfönster:'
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
		},
		newWindowGoodSleepQuestion(): string {
			const thatAny = this as any;

			let question: string = thatAny.labelNewWindowGoodSleepQuestion
			question = question.replace('{}', `<span class="c-blue-dark font-weight-bold">${thatAny.labelGoodSleepEffectivity}</span>`);
			question = question.replace('{}', thatAny.config.goodSleepPercentage);
			question = question.replace('{}', thatAny.activeWindowStr);

			return question;
		},
		newWindowGoodSleepButSleepy(): string {
			const thatAny = this as any;

			let result: string = thatAny.labelNewWindowGoodSleepButSleepy
			result = result.replace('{}', `<span class="c-blue-dark font-weight-bold">${thatAny.labelNewWindowGoodSleep}</span>`);
			result = result.replace('{}', `<span class="c-blue-dark font-weight-bold">${thatAny.labelNewWindowSleepy}</span>`);

			return result;
		},
		newWindowBadSleepButNotSleepy(): string {
			const thatAny = this as any;

			let result: string = thatAny.labelNewWindowBadSleepButNotSleepy
			result = result.replace('{}', `<span class="c-blue-dark font-weight-bold">${thatAny.labelNewWindowBadSleep}</span>`);
			result = result.replace('{}', `<span class="c-blue-dark font-weight-bold">${thatAny.labelNewWindowSleepy}</span>`);

			return result;
		},
		newWindowBadSleepPercentage(): string {
			const thatAny = this as any;

			let result: string = thatAny.labelNewWindowBadSleepPercentage
			result = result.replace('{}', `<span class="c-blue-dark font-weight-bold">under ${thatAny.config.goodSleepPercentage}%</span>`);

			return result;
		},
	},
	components: {
		yesNo,
		timePickerSection,
	},
};
