// @ts-ignore
import { mapFields } from 'vuex-map-fields';

import timePicker from './timePicker';
import timePickerView from './timePickerView';
import { SleepWindowDuration, SleepWindowEstimate } from '../models/sleepWindowModels';
import { timeInBed } from '../other/sleepWindowHelpers';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5 mt-5">
		<div class="card-section d-flex flex-column">
			<div class="d-flex align-items-center justify-content-between">
				<label class="flex-shrink-0 w-75 mb-0">{{ labelGoesToBed }}</label>
				<time-picker-view v-model="goesToBed" :expanded.sync="timePickerVisibility.goesToBed"></time-picker-view>
			</div>

			<time-picker :visible="timePickerVisibility.goesToBed" v-model="goesToBed" :default="timePickerToBedDefault" :minutesStep="timePickerMinutesStep" class="mx-auto my-4"></time-picker>
		</div>

		<div class="card-section d-flex flex-column">
			<div class="d-flex align-items-center justify-content-between">
				<label class="flex-shrink-0 w-75 mb-0">{{ labelOutOfBed }}</label>
				<time-picker-view v-model="goesOutOfBed" :expanded.sync="timePickerVisibility.goesOutOfBed"></time-picker-view>
			</div>

			<time-picker :visible="timePickerVisibility.goesOutOfBed" v-model="goesOutOfBed" :default="timePickerOutOfBedDefault" :minutesStep="timePickerMinutesStep" class="mx-auto my-4"></time-picker>
		</div>

		<div class="card-section d-flex align-items-center">
			<div class="sleep-window-result-box p-4 text-center w-100">
				<span class="font-weight-bold">{{ labelTimeInBed }}</span><span v-if="timeInBed.hours !== undefined && timeInBed.minutes !== undefined">&nbsp;{{ timeInBed.hours }}<small>tim</small>&nbsp;{{ timeInBed.minutes }}<small>min</small></span>
			</div>
		</div>

		<div class="card-section d-flex flex-column">
			<div class="d-flex align-items-center justify-content-between">
				<label class="flex-shrink-0 w-75 mb-0">{{ labelAwakeInBed }}</label>
				<time-picker-view v-model="awakeInBed" :expanded.sync="timePickerVisibility.awakeInBed"></time-picker-view>
			</div>

			<time-picker :visible="timePickerVisibility.awakeInBed" v-model="awakeInBed" :minutesStep="timePickerMinutesStep" class="mx-auto my-4"></time-picker>
		</div>
    </div>
`;

type VisibilityMap = {
	goesToBed: boolean,
	goesOutOfBed: boolean,
	awakeInBed: boolean,
};

type Data = {
	timePickerVisibility: VisibilityMap,
};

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
	data: () :Data => {
		return {
			timePickerVisibility: {
				goesToBed: false,
				goesOutOfBed: false,
				awakeInBed: false,
			},
		}
	},
	async mounted() {
	},
	destroyed() {
	},
	methods: {
		toggleTimePicker(name: string) {
			const that = this as unknown as Data;
			// @ts-ignore
			that.timePickerVisibility[name] = !that.timePickerVisibility[name];
		},
	},
	computed: {
		...mapFields('sleepWindow', [
			'estimate.goesToBed',
			'estimate.goesOutOfBed',
			'estimate.awakeInBed',
			'config.timePickerMinutesStep',
			'config.timePickerToBedDefault',
			'config.timePickerOutOfBedDefault',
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
		timePicker,
		timePickerView,
	},
};
