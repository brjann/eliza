// @ts-ignore
import Vue from 'vue';
//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import timePickerSection from './timePickerSection';
import datePicker from './datePicker';
import subSection from './subSection';
import { SleepWindowEntry, SleepWindowDuration } from '../models/sleepWindowModels';
import { isSleepWindowEntryValid, getDuration } from '../other/sleepWindowHelpers';
import eventBus from '../other/eventBus';
import { DateTime } from 'luxon';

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
		<sub-section collapsable>
			<template v-slot:headerSlot>
				<div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
					<div class="title flex-shrink-0 w-75 mb-0">{{ labelNightBefore }}</div>
					<div class="mr-2">{{ nightBeforeDisplay }}</div>
				</div>
			</template>

			<date-picker class="mx-auto my-5" v-model="entry.nightBefore" :dates="datesToRegister" print-out-today />
		</sub-section>

		<!-- To bed -->
		<time-picker-section v-model="entry.toBed" :label="labelWhenInBed" :defaultTime="timePickerToBedDefault" :minutesStep="timePickerMinutesStep" />

		<!-- Out of bed -->
		<time-picker-section v-model="entry.outOfBed" :label="labelWhenOutOfBed" :defaultTime="timePickerOutOfBedDefault" :minutesStep="timePickerMinutesStep" />

		<!-- Awake -->
		<time-picker-section v-model="entry.awake" :label="labelAwake" :minutesStep="timePickerMinutesStep" />

		<!-- Quality -->
		<div class="card-section d-flex align-items-center">
			<div class="w-100 py-4">
				<label class="flex-shrink-0 mb-0">{{ labelQuality }}</label>
				<div class="sleep-window-register-quality d-flex justify-content-between mt-5 mb-4">
					<div class="d-flex align-items-center cursor-pointer" v-for="quality in 5" @click="entry.quality = quality">
						<img :src="getQualityIcon(quality)" class="mr-2"/>
						<span :class="{inactive: !isQualityActive(quality)}">{{ quality }}</span>
					</div>
				</div>
			</div>
		</div>

		<!-- Result -->
		<div class="card-section d-flex align-items-center">
			<div class="sleep-window-register-result w-100 py-4">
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
};

export default {
    props: {
		instanceId: String,
		namespace: String,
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
	data: (): Data => {
		return {
			entry: createDefaultEntry(),
			mode: RegisterMode.New,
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
			Object.assign(that.entry, createDefaultEntry());
			this.closeTimePickers()

			that.mode = RegisterMode.New;
		},
		showEntry(entry: SleepWindowEntry) {
			const that = this as unknown as Data;

			const copyToShow = JSON.parse(JSON.stringify(entry));
			that.entry = copyToShow;
			that.mode = RegisterMode.Edit;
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
			// TODO: Should mark invalid fields
			that.entry.effectivity = thisAny.sleepEffectivity;
			if (!isSleepWindowEntryValid(that.entry)) {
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
			'fakeNow',
			'config.timePickerMinutesStep',
			'config.timePickerToBedDefault',
			'config.timePickerOutOfBedDefault',
		]),
		datesToRegister() {
			const that = this as unknown as Data;
			let formattedDates = [];

			// Edit existing entry, only return that date
			if (that.mode === RegisterMode.Edit && that.entry) {
				formattedDates = [that.entry.nightBefore];
			} else {
				// New entry, get all unregistered dates

				// @ts-ignore
				formattedDates = this.$store.getters['sleepWindow/datesToRegister'];
			}

			return formattedDates;
		},
		durationInBed(): SleepWindowDuration | undefined {
			const that = this as unknown as Data;
			if (!that.entry || !that.entry.toBed || !that.entry.outOfBed) {
				return undefined;
			}

			return getDuration(that.entry.toBed, that.entry.outOfBed);
		},
		asleep(): SleepWindowDuration | undefined {
			const that = this as unknown as Data;
			if (!that.entry || !that.entry.toBed || !that.entry.outOfBed || !that.entry.awake) {
				return undefined;
			}

			const awake = that.entry.awake || '00:00';

			return getDuration(that.entry.toBed, that.entry.outOfBed, awake);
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

			const now = thatAny.$store.getters['sleepWindow/now'];

			if (!that.entry.nightBefore) {
				return 'välj';
			} else if (that.entry.nightBefore === now) {
				return 'idag';
			} else {
				return DateTime.fromISO(that.entry.nightBefore).toLocaleString({ locale: 'sv-SE', day: 'numeric', month: 'short' });
			}
		}
	},
	components: {
		timePickerSection,
		datePicker,
		subSection,
	},
};
