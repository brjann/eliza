// @ts-ignore
import { mapMutations } from 'vuex';
import VueTimepicker from 'vue2-timepicker';
import { DateTime } from 'luxon';

import { APIContent } from '../models';
import contentService from '../services/contentService';
import eventBus from '../other/eventBus';
import { SleepWindowDuration } from '../models/sleepWindowModels';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5 mt-5">
		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelGoesToBed }}</label>
			<vue-timepicker v-model="goesToBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="15" :hour-range="[[0, 6], [18, 23]]" hide-disabled-hours/>
		</div>

		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelOutOfBed }}</label>
			<vue-timepicker v-model="goesOutOfBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="15" :hour-range="[[0, 12]]" hide-disabled-hours/>
		</div>

		<div class="card-section d-flex align-items-center">
			<div class="sleep-window-result-box p-4 text-center w-100">
				<span class="font-weight-bold">{{ labelTimeInBed }}</span><span v-if="timeInBed.hours !== undefined && timeInBed.minutes !== undefined">&nbsp;{{ timeInBed.hours }}<small>tim</small>&nbsp;{{ timeInBed.minutes }}<small>min</small></span>
			</div>
		</div>

		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelAwakeInBed }}</label>
			<vue-timepicker v-model="awakeInBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="15" :hour-range="[[0, 12]]" hide-disabled-hours/>
		</div>
    </div>
`;

type SleepWindowEstimateData = {
	goesToBed: string,
	goesOutOfBed: string,
	awakeInBed: string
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
		this.storeSuggestedWindow({ hours: this.asleepInBed.hours, minutes: 0 });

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

			// @ts-ignore
			this.storeSuggestedWindow({ hours: this.asleepInBed.hours, minutes: 0 });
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
		},
		...mapMutations('sleepWindow', [
			'storeSuggestedWindow',
		]),
	},
	computed: {
		timeInBed(): SleepWindowDuration {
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
		},
		asleepInBed(): SleepWindowDuration {
			const that = this as unknown as SleepWindowEstimateData;

			const awakeHours = Number(that.awakeInBed.split(':')[0]) || 0;
			const awakeMinutes = Number(that.awakeInBed.split(':')[1]) || 0;
			const durationInBed = this.timeInBed as SleepWindowDuration;
			const hoursInBed = durationInBed.hours || 0;
			const minutesInBed = durationInBed.minutes || 0;

			const minutesAsleep = (hoursInBed - awakeHours) * 60 + (minutesInBed - awakeMinutes);

			const asleepInBed: SleepWindowDuration = {
				hours: Math.floor(minutesAsleep / 60),
				minutes: minutesAsleep % 60,
			}

			return asleepInBed;
		}
	},
	components: {
		VueTimepicker,
	},
};
