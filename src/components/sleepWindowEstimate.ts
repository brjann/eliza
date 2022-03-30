// @ts-ignore
import { mapFields } from 'vuex-map-fields';

import timePickerSection from './timePickerSection';
import { SleepWindowDuration } from '../models/sleepWindowModels';
import { getDuration } from '../other/sleepWindowHelpers';
import { TranslationKey } from '../models/translation';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5 mt-5">
		<time-picker-section v-model="goesToBed" :label="labelGoesToBed" :defaultTime="timePickerToBedDefault" :minutesStep="timePickerMinutesStep" />
		<time-picker-section v-model="goesOutOfBed" :label="labelOutOfBed" :defaultTime="timePickerOutOfBedDefault" :minutesStep="timePickerMinutesStep" />

		<div class="card-section d-flex align-items-center">
			<table class="results-table">
				<tr>
					<td class="p-3">{{ labelTimeInBed }}</td>
					<td class="p-3"><span v-if="timeInBed.hours !== undefined && timeInBed.minutes !== undefined">&nbsp;{{ timeInBed.hours }} {{ hoursText }} <span v-if="timeInBed.minutes">{{ timeInBed.minutes }} {{ minutesText }}</span></span></td>
				</tr>
			</table>

		</div>

		<time-picker-section v-model="awakeInBed" :label="labelAwakeInBed" :minutesStep="timePickerMinutesStep" is-duration/>
    </div>
`;

type Data = {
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
			default: 'Tid i sängen'
		},
		labelAwakeInBed: {
			type: String,
			default: 'Av den här tiden, hur lång tid var du vaken?'
		},
	},
	template,
	data: () :Data => {
		return {
		}
	},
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
			'config.timePickerMinutesStep',
			'config.timePickerToBedDefault',
			'config.timePickerOutOfBedDefault',
		]),
		timeInBed(): SleepWindowDuration {
			const duration = getDuration(this.goesToBed, this.goesOutOfBed, { ignoreDaylightSaving: true });

			return duration;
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
		timePickerSection,
	},
};
