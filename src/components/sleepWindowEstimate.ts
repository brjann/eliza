// @ts-ignore
import VueTimepicker from 'vue2-timepicker';
import { DateTime } from 'luxon';

import { APIContent } from '../models';
import contentService from '../services/contentService';
import eventBus from '../other/eventBus';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5 mt-5">
		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelGoesToBed }}</label>
			<vue-timepicker v-model="goesToBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="10"/>
		</div>

		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelOutOfBed }}</label>
			<vue-timepicker v-model="goesOutOfBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="10"/>
		</div>

		<div class="card-section d-flex align-items-center">
			<div class="sleep-window-result-box p-4 text-center w-100">
				<span class="font-weight-bold">{{ labelTimeInBed }}</span>&nbsp;{{ timeInBed.hours }}<small>tim</small>&nbsp;{{ timeInBed.minutes }}<small>min</small>
			</div>
		</div>

		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelAwakeInBed }}</label>
			<vue-timepicker v-model="awakeInBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="10"/>
		</div>
    </div>
`;

type SleepWindowEstimateData = {
	goesToBed: string,
	goesOutOfBed: string,
	awakeInBed: string
};

type Duration = {
	hours?: number,
	minutes?: number,
}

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
	data: (): SleepWindowEstimateData => {
		return {
			goesToBed: '',
			goesOutOfBed: '',
			awakeInBed: '',
		}
	},
	async mounted() {
		// @ts-ignore
		await this.load();

		// @ts-ignore
		eventBus.$on('action_save', this.onSave);
	},
	destroyed() {
		// @ts-ignore
		eventBus.$off('action_save', this.onSave);
	},
	methods: {
		onSave() {
			this.save();
		},
		async save() {
			const that = this as unknown as SleepWindowEstimateData;
			// @ts-ignore
			const contentKey = `sleep-window-estimate_${this.instanceId}`;

			const apiContent: APIContent = {};
			apiContent[contentKey] = {
				goesToBed: that.goesToBed,
				goesOutOfBed: that.goesOutOfBed,
				awakeInBed: that.awakeInBed,
			};

			await contentService.putContent(apiContent);

			console.log('Stored sleep-window-estimate content: ' + JSON.stringify(apiContent));
		},
		async load() {
			const that = this as unknown as SleepWindowEstimateData;
			// @ts-ignore
			const contentKey = `sleep-window-estimate_${this.instanceId}`;

			const apiContent = await contentService.getContent([contentKey]) || {} as APIContent;
			console.log('Loaded sleep-window-estimate content: ' + JSON.stringify(apiContent));

			// No instance data, use default values
			if (!apiContent[contentKey]) return;

			// Set instance data
			that.goesToBed = apiContent[contentKey].goesToBed;
			that.goesOutOfBed = apiContent[contentKey].goesOutOfBed;
			that.awakeInBed = apiContent[contentKey].awakeInBed;
		},
		getSleep(): string {
			return `heey`;
		}
	},
	computed: {
		timeInBed(): Duration {
			const that = this as unknown as SleepWindowEstimateData;

			if (!that.goesToBed || !that.goesOutOfBed) {
				return {};
			}

			let startTime;
			let endTime;

			try {
				startTime = DateTime.fromObject({
					hour: Number(that.goesToBed.split(':')[0] || 0),
					minute: Number(that.goesToBed.split(':')[1] || 0)
				});

				endTime = DateTime.fromObject({
					hour: Number(that.goesOutOfBed.split(':')[0] || 0),
					minute: Number(that.goesOutOfBed.split(':')[1] || 0)
				});
			} catch (err) {
				return {};
			}

			if (startTime > endTime) {
				endTime = endTime.plus({'days': 1});
			}

			const diff = endTime.diff(startTime, ['hours', 'minutes']).toObject();

			return diff;
		}
	},
	components: {
		VueTimepicker,
	},
};
