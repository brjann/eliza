// @ts-ignore
import { mapState } from 'vuex';
// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { DateTime, Duration } from 'luxon';

import timePickerSection from './timePickerSection'
import eventBus from '../other/eventBus';
import yesNo from './yesNo';
import choice from './choice';
import { SleepWindowDuration, SleepWindowEstimate, SleepWindow, EntriesAverage, SleepWindowConfig } from '../models/sleepWindowModels';
import { entriesAverage, getDuration, addMinuesToDuration } from '../other/sleepWindowHelpers';
import { ChoiceOption } from './choice';
import { TranslationKey } from '../models/translation';

enum NewWindowChoice {
	SleptBad = 'sleptBad',
	SleptGoodAndNotTired = 'sleptGoodAndNotTired',
	SleptGoodButTired = 'sleptGoodButTired',
}

const template = `
	<div class="sleep-window sleep-window-estimate mb-5">
		<div class="mb-3" v-if="newWindow && hadGoodSleep">
			<p class="mb-4" v-html="newWindowGoodSleepQuestion"></p>

			<div class="card-section d-flex flex-column py-5">
				<choice :options="newWindowOptions" v-model="newWindowChoice" @input="calcInBed"></choice>
			</div>
		</div>

		<div v-if="showEstimate()" class="mb-5 mt-5">
			<div v-if="newWindow">
				<p v-if="hadGoodSleep">{{labelNewWindow}}</p>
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
					<td class="p-3 text-center">{{ suggestedWindowDuration.hours }} {{ hoursText }} <span v-if="suggestedWindowDuration.minutes">{{ suggestedWindowDuration.minutes }} {{ minutesText }}</span></td>
				</tr>
			</table>
		</div>

		<div v-if="showEstimate()">
			<div v-if="newWindow">
				<time-picker-section v-model="newOutOfBed" @input="calcInBed" :label="labelOutOfBed" :defaultTime="config.timePickerOutOfBedDefault" :minutesStep="config.timePickerMinutesStep" />
				<time-picker-section v-model="newInBed" :label="labelGoesToBed" read-only />
			</div>
			<div v-else>
				<time-picker-section v-model="newOutOfBed" @input="calcInBed" :label="labelOutOfBed" :defaultTime="config.timePickerOutOfBedDefault" :minutesStep="config.timePickerMinutesStep" />
				<time-picker-section v-model="computedInBed" :label="labelGoesToBed" read-only />
			</div>
		</div>
	</div>
`;

type Data = {
	newWindow: boolean,
	newWindowOptions: ChoiceOption[],
	newOutOfBed: string,
	newInBed: string,
	goodSleepAnswer: boolean | null,
	sleepyAnswer: boolean | null,
	newWindowChoice: string,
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
		labelNewWindowGoodSleepQuestion: {
			type: String,
			default: 'Du har nu haft en {} (över {}%) enligt sömnregistreringen för den senaste perioden {}. Hur du ska arbeta vidare med sömnfönstret under nästa period beror därför på hur du har <b>upplevt din nattsömn</b> och <b>sömntrycket på dagarna</b>.',
		},
		labelGoodSleepEffectivity: {
			type: String,
			default: 'hög sömneffektivitet'
		},
		labelNewWindowBadSleepPercentage: {
			type: String,
			default: 'Din sömneffektivitet är {} så du bör minska ditt sömnfönster till:'
		},
		labelNewWindowSleptBadTitle: {
			type: String,
			default: 'Jag har sovit dåligt på nätterna.'
		},
		labelNewWindowSleptBadText: {
			type: String,
			default: '(Korta {} minuter)'
		},
		labelNewWindowSleptGoodAndNotTiredTitle: {
			type: String,
			default: 'Jag har sovit bra på nätterna och inte varit sömnig på dagarna.'
		},
		labelNewWindowSleptGoodAndNotTiredText: {
			type: String,
			default: '(Behåll sömnfönster)'
		},
		labelNewWindowSleptGoodButTiredTitle: {
			type: String,
			default: 'Jag har sovit bra på nätterna, men jag har varit sömnig på dagarna.'
		},
		labelNewWindowSleptGoodButTiredText: {
			type: String,
			default: '(Förläng {} minuter)'
		},
		labelNewWindow: {
			type: String,
			default: 'Ditt nya sömnfönster:'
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
			newWindowOptions: [],
			newOutOfBed: '',
			newInBed: '',
			goodSleepAnswer: null,
			sleepyAnswer: null,
			newWindowChoice: '',
		}
	},
	created() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		that.newWindowOptions.push({
			value: NewWindowChoice.SleptBad,
			title: thatAny.labelNewWindowSleptBadTitle,
			text: thatAny.displayLabelNewWindowSleptBadText,
		});

		that.newWindowOptions.push({
			value: NewWindowChoice.SleptGoodAndNotTired,
			title: thatAny.labelNewWindowSleptGoodAndNotTiredTitle,
			text: thatAny.labelNewWindowSleptGoodAndNotTiredText,
		});

		that.newWindowOptions.push({
			value: NewWindowChoice.SleptGoodButTired,
			title: thatAny.labelNewWindowSleptGoodButTiredTitle,
			text: thatAny.displayLabelNewWindowSleptGoodButTiredText,
		});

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
			this.calcInBed();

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
			that.newWindowChoice = '';
			that.newWindow = true;
			that.newOutOfBed = thatAny.activeWindow.outOfBed;
			this.calcInBed();
		},
		calcInBed() {
			const thatAny = this as any;
			const that = this as unknown as Data;
			const suggestedWindow: SleepWindowDuration = thatAny.suggestedWindowDuration;

			let outOfBed = that.newOutOfBed;
			if (outOfBed && suggestedWindow && suggestedWindow.hours) {
				if (isNaN(Number(outOfBed.split(':')[0])) || isNaN(Number(outOfBed.split(':')[1]))) return;

				const outOfBedHour = Number(outOfBed.split(':')[0]);
				const outOfBedMinutes = Number(outOfBed.split(':')[1]);
				const dateUnaffectedByDaylightSaving = DateTime.fromISO('2021-01-01');
				const locale = thatAny.$store.getters.getLocale();
				const inBed = DateTime.fromObject({
					year: dateUnaffectedByDaylightSaving.year,
					month: dateUnaffectedByDaylightSaving.month,
					day: dateUnaffectedByDaylightSaving.day,
					hour: outOfBedHour,
					minute: outOfBedMinutes
				}).minus(Duration.fromObject({
					hours: suggestedWindow.hours,
					minutes: suggestedWindow.minutes
				})).toLocaleString({locale, hour: '2-digit', minute: '2-digit'});

				that.newInBed = inBed;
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
				await thatAny.$store.dispatch('sleepWindow/newWindow', { inBed: that.newInBed, outOfBed: that.newOutOfBed });
				that.newWindow = false;
			}

			thatAny.outOfBed = that.newOutOfBed;
			thatAny.inBed = that.newInBed;
			thatAny.$store.dispatch('sleepWindow/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
		},
		showEstimate(): boolean {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (that.newWindow && thatAny.hadGoodSleep && !that.newWindowChoice) {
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
		computedInBed() {
			const thatAny = this as any;
			const activeWindow = thatAny.activeWindow as unknown as SleepWindow;
			const estimate = this.estimate as unknown as SleepWindowEstimate;

			// NOTE: This is really stupid, computed need to depend on activeWindow and estimate
			// doesn't work witch watch so have to do the nasty nop here.
			if (!activeWindow && !estimate) {
				return ''
			};

			thatAny.calcInBed();

			return thatAny.newInBed;
		},
		suggestedWindowDuration(): SleepWindowDuration {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (that.newWindow) {
				const config = thatAny.config as unknown as SleepWindowConfig;
				const activeWindow = thatAny.activeWindow as unknown as SleepWindow;

				const currentDuration = getDuration(activeWindow.inBed, activeWindow.outOfBed, { ignoreDaylightSaving: true });

				let suggestedDiffInMin = 0;
				if (this.hadGoodSleep && that.newWindowChoice === NewWindowChoice.SleptGoodButTired) {
					// Good sleep but feeling sleepy
					suggestedDiffInMin = config.minutesIncrease
				} else if (this.hadGoodSleep && that.newWindowChoice === NewWindowChoice.SleptBad) {
					// Bad sleep during night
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
				const duration = getDuration(estimate.goesToBed, estimate.goesOutOfBed, { subtractTime: estimate.awakeInBed, ignoreDaylightSaving: true });

				return duration;
			} else {
				const activeWindow = thatAny.activeWindow as unknown as SleepWindow;
				const duration = getDuration(activeWindow.inBed, activeWindow.outOfBed, { ignoreDaylightSaving: true });

				return duration;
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
		newWindowBadSleepPercentage(): string {
			const thatAny = this as any;

			let result: string = thatAny.labelNewWindowBadSleepPercentage
			result = result.replace('{}', `<span class="c-blue-dark font-weight-bold">under ${thatAny.config.goodSleepPercentage}%</span>`);

			return result;
		},
		displayLabelNewWindowSleptBadText(): string {
			const thatAny = this as any;

			let result: string = thatAny.labelNewWindowSleptBadText
			result = result.replace('{}', thatAny.minutesDecrease);

			return result;
		},
		displayLabelNewWindowSleptGoodButTiredText(): string {
			const thatAny = this as any;

			let result: string = thatAny.labelNewWindowSleptGoodButTiredText;
			result = result.replace('{}', thatAny.minutesIncrease);

			return result;
		},
		hoursText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.general_hours).toLowerCase();
		},
		minutesText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.general_minutes).toLowerCase();
		},
	},
	components: {
		yesNo,
		timePickerSection,
		choice,
	},
};
