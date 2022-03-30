// @ts-ignore
import Vue from 'vue';
//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import timePickerSection from './timePickerSection';
import datePicker from './datePicker';
import subSection from './subSection';
import { SleepWindowEntry, SleepWindowDuration, SleepWindow } from '../models/sleepWindowModels';
import { validateSleepWindowEntry, getDuration, isSleepWindowEntryValid, SleepWindowEntryValidationResult } from '../other/sleepWindowHelpers';
import eventBus from '../other/eventBus';
import { DateTime } from 'luxon';
import { TranslationKey } from '../models/translation';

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
		<sub-section :collapsable="!isInEditMode" :class="{ 'invalid-input': !validationResult.nightBefore }">
			<template v-slot:headerSlot>
				<div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
					<div class="title flex-shrink-0 w-75 mb-0">{{ labelNightBefore }}</div>
					<div class="">{{ nightBeforeDisplay }}</div>
				</div>
			</template>

			<date-picker v-if="!isInEditMode" class="mx-auto my-5" v-model="entry.nightBefore" :dates="datesToRegister" print-out-today />
		</sub-section>

		<!-- To bed -->
		<time-picker-section v-model="entry.toBed" :label="labelWhenInBed" :defaultTime="timePickerToBedDefault" :minutesStep="config.timePickerMinutesStep" :class="{ 'invalid-input': !validationResult.toBed }" />

		<!-- Out of bed -->
		<time-picker-section v-model="entry.outOfBed" :label="labelWhenOutOfBed" :defaultTime="timePickerOutOfBedDefault" :minutesStep="config.timePickerMinutesStep" :class="{ 'invalid-input': !validationResult.outOfBed }" />

		<!-- Awake -->
		<time-picker-section v-model="entry.awake" :label="labelAwake" :minutesStep="config.timePickerMinutesStep" is-duration :class="{ 'invalid-input': !validationResult.awake }" />

		<!-- Quality -->
		<div class="card-section d-flex align-items-center" :class="{ 'invalid-input': !validationResult.quality }" >
			<div class="w-100">
				<label class="flex-shrink-0 mb-0 w-100">{{ labelQuality }}</label>
				<div class="sleep-window-register-quality d-flex justify-content-between mt-5 mb-4">
					<div class="d-flex align-items-center cursor-pointer" v-for="quality in 5" @click="entry.quality = quality">
						<img :src="getQualityIcon(quality)" class="mr-2"/>
						<span :class="{inactive: !isQualityActive(quality)}">{{ quality }}</span>
					</div>
				</div>
			</div>
		</div>

		<!-- Result -->
		<div class="card-section d-flex flex-column align-items-center">
			<table class="results-table">
				<tbody>
					<tr>
						<td>{{ timeInBedText }}</td>
						<td>
							<span v-if="durationInBed">{{ durationInBed.hours }} {{ hoursShortText }}<span v-if="durationInBed.minutes"> {{ durationInBed.minutes }} {{ minutesShortText }}</span><span v-if="!hideDaylightSavingNotice && daylightSavingNotice"> *</span></span>
							<span v-else>-</span>
						</td>
					</tr>
					<tr>
						<td>{{ timeAsleepText }}</td>
						<td>
							<span v-if="asleep">{{ asleep.hours }} {{ hoursShortText }}<span v-if="asleep.minutes"> {{ asleep.minutes }} {{ minutesShortText }}</span><span v-if="!hideDaylightSavingNotice && daylightSavingNotice"> *</span></span>
							<span v-else>-</span>
						</td>
					</tr>
					<tr>
						<td>{{ sleepEfficiencyText }}</td>
						<td>
							<span v-if="sleepEffectivity">{{ sleepEffectivity }}%</span>
							<span v-else>-</span>
						</td>
					</tr>
				</tbody>
			</table>
			<div v-if="!hideDaylightSavingNotice && daylightSavingNotice" class="align-self-end">
				<span class="small">* {{daylightSavingNotice}}</span>
			</div>
		</div>

		<!-- Dynamic buttons -->
		<!-- <slot v-if="hasSlot('sleep_window_register_button_save')" name="sleep_window_register_button_save"></slot>
		<button v-else class="btn btn-block btn-primary" @click="onDefaultSaveButtonClick">{{ labelSaveButton }}</button>

		<slot v-if="hasSlot('sleep_window_register_button_cancel')" name="sleep_window_register_button_cancel"></slot>
		<button v-else class="btn btn-block btn-secondary" @click="onCancel">{{ labelCancelButton }}</button> -->
    </div>
`;

enum RegisterMode {
	New,
	Edit,
}

type Data = {
	entry: SleepWindowEntry,
	mode: RegisterMode,
	validationResult: SleepWindowEntryValidationResult
};

export default {
    props: {
		instanceId: String,
		namespace: String,
		sectionIndex: String,
		hideDaylightSavingNotice: {
			type: Boolean,
			default: false,
		},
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
			default: 'Hur länge var du vaken däremellan?'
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
		labelDayligtSavingNotice: {
			type: String,
			default: 'Påverkad av sommar-/vintertid'
		},
	},
	template,
	data: (): Data => {
		return {
			entry: createDefaultEntry(),
			mode: RegisterMode.New,
			validationResult: {
				nightBefore: true,
				toBed: true,
				outOfBed: true,
				awake: true,
				quality: true,
			}
		}
	},
	created() {
		const that = this as any;
		eventBus.$on('action_save', that.onSave);
		eventBus.$on('sleepWindowRegisterEntry', that.registerEntry);
		eventBus.$on('sleepWindowRegisterShowEntry', that.showEntry);
	},
	mounted() {
	},
	destroyed() {
		const that = this as any;
		eventBus.$off('action_save', that.onSave);
		eventBus.$off('sleepWindowRegisterEntry', that.registerEntry);
		eventBus.$off('sleepWindowRegisterShowEntry', that.showEntry);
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
		registerEntry(entry: SleepWindowEntry) {
			const that = this as unknown as Data;

			// Reset local entry
			this.closeTimePickers();
			Object.assign(that.entry, createDefaultEntry());

			that.mode = RegisterMode.New;
		},
		showEntry(entry: SleepWindowEntry) {
			const that = this as unknown as Data;

			this.closeTimePickers();
			Object.assign(that.entry, entry);

			if (isSleepWindowEntryValid(validateSleepWindowEntry(that.entry))) {
				that.mode = RegisterMode.Edit;
			} else {
				that.mode = RegisterMode.New;
			}
		},
		isQualityActive(quality: number) {
			const that = this as unknown as Data;
			return that.entry.quality === quality;
		},
		getQualityIcon(quality: number) {
			const thisAny = this as any;
			const activeStr = thisAny.isQualityActive(quality) ? 'active' : 'inactive';
			return `icons/sleepwindow/quality_${quality}_${activeStr}.svg`;
		},
		async onSave(data: any) {
			const thisAny = this as any;
			const that = this as unknown as Data;

			if (!data.sectionIndex || Number(data.sectionIndex) !== Number(thisAny.sectionIndex)) return;

			// Validate input
			that.entry.effectivity = thisAny.sleepEffectivity;
			that.validationResult = validateSleepWindowEntry(that.entry);

			if (!isSleepWindowEntryValid(that.validationResult)) {
				console.log(`Tried to save but sleep window entry is not valid: ${JSON.stringify(that.entry)}`);
				eventBus.$emit('setActiveSection', thisAny.sectionIndex);
				return;
			}

			const copyToStore = JSON.parse(JSON.stringify(that.entry));
			thisAny.$store.commit('sleepWindow/addSleepWindowEntry', copyToStore);

			// Reset local entry
			Object.assign(that.entry, createDefaultEntry());
			this.closeTimePickers()

			await thisAny.$store.dispatch('sleepWindow/save', { namespace: thisAny.namespace, instanceId: thisAny.instanceId });
		},
		onCancel() {
			const thatAny = this as any;

			eventBus.$emit('previous', { sectionIndex: thatAny.sectionIndex });
		},
		closeTimePickers() {
			eventBus.$emit('subSectionCollapse');
		},
	},
	computed: {
		...mapFields('sleepWindow', [
			'activeWindow',
			'config',
		]),
		datesToRegister() {
			const that = this as unknown as Data;
			const thatAny = this as any;
			const datesToRegister = thatAny.$store.getters['sleepWindow/datesToRegister'];

			let result = datesToRegister;
			// If we are editing an entry from the past (valid entry) just show that date in the picker
			if (that.mode === RegisterMode.Edit) {
				result = [that.entry.nightBefore];
			}

			return result;
		},
		durationInBed(): SleepWindowDuration | undefined {
			const that = this as unknown as Data;
			if (!that.entry || !that.entry.toBed || !that.entry.outOfBed) {
				return undefined;
			}

			const toBedHour = that.entry.toBed.split(':')[0] || 0;
			const startTimeDate = toBedHour > 12
				? DateTime.fromISO(that.entry.nightBefore).minus({ days: 1 }).toISODate()
				: that.entry.nightBefore;

			return getDuration(that.entry.toBed, that.entry.outOfBed, { startTimeDate });
		},
		asleep(): SleepWindowDuration | undefined {
			const that = this as unknown as Data;
			if (!that.entry || !that.entry.toBed || !that.entry.outOfBed || !that.entry.awake) {
				return undefined;
			}

			const awake = that.entry.awake || '00:00';
			const toBedHour = that.entry.toBed.split(':')[0] || 0;
			const startTimeDate = toBedHour > 12
				? DateTime.fromISO(that.entry.nightBefore).minus({ days: 1 }).toISODate()
				: that.entry.nightBefore;

			return getDuration(that.entry.toBed, that.entry.outOfBed, { subtractTime: awake, startTimeDate });
		},
		sleepEffectivity(): number {
			const thisAny = this as any;
			const that = this as unknown as Data;

			if (!thisAny.durationInBed || !thisAny.asleep) return 0;

			const inBedTotalMinutes = thisAny.durationInBed.hours * 60 + thisAny.durationInBed.minutes;
			const asleepTotalMinutes = thisAny.asleep.hours * 60 + thisAny.asleep.minutes;

			if (!inBedTotalMinutes || !asleepTotalMinutes || !that.entry.awake) return 0;

			const effectivityPercentageRounded = Math.round(100 * (asleepTotalMinutes / inBedTotalMinutes));

			return effectivityPercentageRounded;
		},
		nightBeforeDisplay() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			const now = thatAny.$store.getters['now'];

			if (!that.entry.nightBefore) {
				const label = thatAny.$store.getters.getTranslation(TranslationKey.general_pick) as string;
				return label.toLowerCase();
			} else if (that.entry.nightBefore === now) {
				const label = thatAny.$store.getters.getTranslation(TranslationKey.general_today);
				return label.toLowerCase();
			} else {
				const locale = thatAny.$store.getters.getLocale();
				return DateTime.fromISO(that.entry.nightBefore).toLocaleString({ locale, day: 'numeric', month: 'short' });
			}
		},
		timePickerToBedDefault(): string {
			const thatAny = this as any;
			const activeWindow: SleepWindow = thatAny.activeWindow;

			if (!activeWindow) return thatAny.config.timePickerToBedDefault;

			return activeWindow.inBed;
		},
		timePickerOutOfBedDefault(): string {
			const thatAny = this as any;
			const activeWindow: SleepWindow = thatAny.activeWindow;

			if (!activeWindow) return thatAny.config.timePickerOutOfBedDefault;

			return activeWindow.outOfBed;
		},
		isInEditMode(): boolean {
			const that = this as unknown as Data;

			return that.mode === RegisterMode.Edit;
		},
		daylightSavingNotice(): string {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (thatAny.hideDaylightSavingNotice) return '';

			const startOfDay = DateTime.fromISO(that.entry.nightBefore).startOf('day')
			const startOfDayPlus12h = startOfDay.plus({ hours: 12 });

			if (startOfDayPlus12h.hour != 12) {
				return thatAny.labelDayligtSavingNotice;
			}

			return '';
		},
		timeInBedText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.sleepWindow_timeInBed);
		},
		timeAsleepText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.sleepWindow_timeAsleep);
		},
		sleepEfficiencyText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.sleepWindow_sleepEfficiency);
		},
		hoursShortText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.general_hoursShort).toLowerCase();
		},
		minutesShortText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.general_minutesShort).toLowerCase();
		},
	},
	components: {
		timePickerSection,
		datePicker,
		subSection,
	},
};
