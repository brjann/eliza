// @ts-ignore
import { mapState } from 'vuex';
// @ts-ignore
import { mapFields } from 'vuex-map-fields';
// @ts-ignore
import VueTimepicker from 'vue2-timepicker';
import { DateTime, Duration } from 'luxon';

import { SleepWindow, SleepWindowDuration, SleepWindowEstimate } from '../models/sleepWindowModels';
import { asleepInBed } from '../other/sleepWindowHelpers';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5">
		<p>
			<h2 class="c-blue-dark">{{ labelSuggestedWindow }}</h2>
		</p>
		<p>
			<div class="sleep-window-result-box p-4 mb-5 text-center w-100">
				<h2><span class="font-weight-bold">{{ suggestedWindowDuration.hours }}<small class="mr-3">tim</small>{{ suggestedWindowDuration.minutes }}<small>min</small></span></h2>
			</div>
		</p>

		<div class="card-section d-flex align-items-center justify-content-between">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelOutOfBed }}</label>
			<vue-timepicker v-model="outOfBed" @change="calcInBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="15" hide-clear-button/>
		</div>

		<div class="card-section d-flex align-items-center justify-content-between">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelGoesinBed }}</label>
			<vue-timepicker disabled v-model="inBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="15" hide-clear-button/>
		</div>
    </div>
`;

type SleepWindowConfigurationData = {
};

export default {
    props: {
		instanceId: String,
		sectionIndex: String,
		labelSuggestedWindow: {
			type: String,
			default: 'Du bör börja med ett sömnfönster:'
		},
		labelOutOfBed: {
			type: String,
			default: 'När behöver du gå upp?'
		},
		labelGoesinBed: {
			type: String,
			default: 'Gå och lägg dig tidigast'
		},
	},
	template,
	data: (): SleepWindowConfigurationData => {
		return {
		}
	},
	async mounted() {
	},
	destroyed() {
	},
	methods: {
		calcInBed() {
			const that = this as any;

			// @ts-ignore
			const suggestedWindow: SleepWindowDuration = this.suggestedWindowDuration;
			// @ts-ignore

			if (that.outOfBed && suggestedWindow && suggestedWindow.hours) {
				const outOfBed = that.outOfBed;

				if (isNaN(Number(outOfBed.split(':')[0])) || isNaN(Number(outOfBed.split(':')[1]))) return;

				const outOfBedHour = Number(outOfBed.split(':')[0]);
				const outOfBedMinutes = Number(outOfBed.split(':')[1]);

				that.inBed = DateTime.fromObject({
					hour: outOfBedHour,
					minute: outOfBedMinutes
				}).minus(Duration.fromObject({
					hours: suggestedWindow.hours,
					minutes: suggestedWindow.minutes
				})).toLocaleString({locale: 'sv-SE', hour: '2-digit', minute: '2-digit'});
			}
		}
	},
	computed: {
		...mapState('sleepWindow', {
			estimate: (state: any) => state.estimate
		}),
		...mapFields('sleepWindow', [
			'activeWindow.outOfBed',
			'activeWindow.inBed',
		]),
		suggestedWindowDuration(): SleepWindowDuration {
			const estimate = this.estimate as unknown as SleepWindowEstimate;

			return asleepInBed(estimate);
		},
	},
	components: {
		VueTimepicker,
	},
};
