import { BAlert } from 'bootstrap-vue';
import eventBus from '../other/eventBus';

const defaultNotificationDurationSec: number = 3;

const template = /*html*/`
<div v-if="showNotificationSec > 0" class="save-notification-container d-flex justify-content-center">
	<div class="notification save-notification d-flex justify-content-center">
		<b-alert :show="showNotificationSec" fade @dismiss-count-down="countDownChanged">
			<span class="save-notification-text">Sparat</span>
		</b-alert>
	</div>
</div>`;

export default {
	props: {
	},
	template,
	data: () => {
		return {
			showNotificationSec: 0,
		};
	},
	computed: {
	},
	methods: {
		onSaved() {
			const that = this as any;

			that.showNotificationSec = defaultNotificationDurationSec;
		},
		countDownChanged(countDownSec: number) {
			const that = this as any;

			that.showNotificationSec = countDownSec;
		}
	},
	components: {
		'b-alert': BAlert,
	},
	mounted() {
		const that = this as any;

		eventBus.$on(`saved`, that.onSaved);
	},
	destroyed() {
		const that = this as any;

		eventBus.$off(`saved`, that.onSaved);
	}
};
