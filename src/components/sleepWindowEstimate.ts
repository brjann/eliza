// @ts-ignore
import { mapFields } from 'vuex-map-fields';
// @ts-ignore
import VueTimepicker from 'vue2-timepicker';

import { SleepWindowDuration, SleepWindowEstimate } from '../models/sleepWindowModels';
import { timeInBed } from '../other/sleepWindowHelpers';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5 mt-5">
		<div class="card-section d-flex align-items-center justify-content-between">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelGoesToBed }}</label>
			<vue-timepicker v-model="goesToBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="15" :hour-range="[[0, 6], [18, 23]]" hide-disabled-hours hide-clear-button/>
		</div>

		<div class="card-section d-flex align-items-center justify-content-between">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelOutOfBed }}</label>
			<vue-timepicker v-model="goesOutOfBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="15" :hour-range="[[0, 12]]" hide-disabled-hours hide-clear-button/>
		</div>

		<div class="card-section d-flex align-items-center">
			<div class="sleep-window-result-box p-4 text-center w-100">
				<span class="font-weight-bold">{{ labelTimeInBed }}</span><span v-if="timeInBed.hours !== undefined && timeInBed.minutes !== undefined">&nbsp;{{ timeInBed.hours }}<small>tim</small>&nbsp;{{ timeInBed.minutes }}<small>min</small></span>
			</div>
		</div>

		<div class="card-section d-flex align-items-center justify-content-between">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelAwakeInBed }}</label>
			<vue-timepicker v-model="awakeInBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="15" :hour-range="[[0, 12]]" hide-disabled-hours hide-clear-button/>
		</div>
    </div>
`;

export default {
    props: {
		instanceId: String,
		sectionIndex: String,
		labelGoesToBed: {
			type: String,
			default: 'När brukar du gå och lägga dig?'
		},
		labelOutOfBed: {
			type: String,
			default: 'När brukar du gå upp?'
		},
		labelTimeInBed: {
			type: String,
			default: 'Tid i sängen:'
		},
		labelAwakeInBed: {
			type: String,
			default: 'Av den här tiden, hur lång tid var du vaken?'
		},
	},
	template,
	async mounted() {
	},
	destroyed() {
	},
	methods: {
	},
	computed: {
		...mapFields('sleepWindow', [
			'estimate.goesToBed',
			'estimate.goesOutOfBed',
			'estimate.awakeInBed',
		]),
		timeInBed(): SleepWindowDuration {
			const estimate: SleepWindowEstimate = {
				goesToBed: this.goesToBed,
				goesOutOfBed: this.goesOutOfBed,
				awakeInBed: this.awakeInBed,
			};

			return timeInBed(estimate);
		}
	},
	components: {
		VueTimepicker,
	},
};
