// @ts-ignore
import { mapState } from 'vuex';
import VueTimepicker from 'vue2-timepicker';
import { DateTime, Duration } from 'luxon';
import uuid from 'uuid';

import { APIContent } from '../models';
import contentService from '../services/contentService';
import eventBus from '../other/eventBus';
import { SleepWindowDuration } from '../models/sleepWindowModels';

const template = `
    <div class="sleep-window sleep-window-estimate mb-5">
		<p>
			<h2 class="c-blue-dark">{{ labelSuggestedWindow }}</h2>
		</p>
		<p>
			<div class="sleep-window-result-box p-4 mb-5 text-center w-100">
				<h2><span class="font-weight-bold">{{ suggestedWindowDuration.hours }} timmar</span></h2>
			</div>
		</p>

		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelOutOfBed }}</label>
			<vue-timepicker v-model="activeWindow.outOfBed" @change="calcInBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="10"/>
		</div>

		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0">{{ labelGoesinBed }}</label>
			<vue-timepicker v-model="activeWindow.inBed" input-class="sleep-window-timepicker-input" placeholder="välj tid" format="HH:mm" hour-label="Tim" minute-label="Min" minute-interval="10"/>
		</div>
    </div>
`;

type SleepWindow = {
	id: string,
	active: boolean,
	inBed: string,
	outOfBed: string,
	startDate: string,
	endDate: string,
}

type SleepWindowConfigurationData = {
	windows: SleepWindow[],
	activeWindow: SleepWindow | undefined,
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
			windows: [],
			activeWindow: {
				id: '',
				active: true,
				inBed: '',
				outOfBed: '',
				startDate: '',
				endDate: ''
			},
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
			const that = this as unknown as SleepWindowConfigurationData;
			// @ts-ignore
			const contentKey = `sleep-window-configuration_${this.instanceId}`;

			const apiContent: APIContent = {};
			apiContent[contentKey] = {
				windows: JSON.stringify(that.windows)
			};

			await contentService.putContent(apiContent);

			console.log('Stored sleep-window-configuration content: ' + JSON.stringify(apiContent));
		},
		async load() {
			const that = this as unknown as SleepWindowConfigurationData;
			// @ts-ignore
			const contentKey = `sleep-window-configuration_${this.instanceId}`;

			const apiContent = await contentService.getContent([contentKey]) || {} as APIContent;
			console.log('Loaded sleep-window-configuration content: ' + JSON.stringify(apiContent));

			const instanceContent = apiContent[contentKey] || {};
			instanceContent.windows = instanceContent.windows || '[]';

			try {
				that.windows = JSON.parse(instanceContent.windows);
			} catch (err) {
				that.windows = [];
			}

			if (!that.windows.length) {
				const newWindow: SleepWindow = {
					id: uuid.v4(),
					active: true,
					inBed: '',
					outOfBed: '',
					startDate: DateTime.local().toISO(),
					endDate: ''
				}

				that.windows.push(newWindow);
			}

			that.activeWindow = that.windows.find((window: SleepWindow) => window.active);
		},
		calcInBed() {
			const that = this as unknown as SleepWindowConfigurationData;
			// @ts-ignore
			const suggestedWindow: SleepWindowDuration = this.suggestedWindowDuration;

			if (that.activeWindow && that.activeWindow.outOfBed && suggestedWindow && suggestedWindow.hours) {
				const outOfBed = that.activeWindow.outOfBed;

				if (!Number(outOfBed.split(':')[0]) || !Number(outOfBed.split(':')[0])) return;

				const outOfBedHour = Number(outOfBed.split(':')[0]);
				const outOfBedMinutes = Number(outOfBed.split(':')[1]);

				console.log('outOfBed: ' + outOfBed + ', window: ' + JSON.stringify(suggestedWindow));

				that.activeWindow.inBed = DateTime.fromObject({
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
			suggestedWindowDuration: (state: any) => state.suggestedWindowDuration
		}),
	},
	components: {
		VueTimepicker,
	},
};
