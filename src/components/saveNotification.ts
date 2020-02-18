import { BAlert } from 'bootstrap-vue';
import eventBus from '../other/eventBus';

const defaultNotificationDurationSec: number = 1;

const template = /*html*/`
<div class="position-relative order-2 order-sm-2 order-md-2 order-lg-3 order-xl-3" style="z-index: 25;">
	<div class="wrapper position-absolute" style="bottom: 0;">
		<notifications
			classes="vue-notification-save"
			group="saveNotifications"
			width="100%"
			position="bottom center"
			animation-type="velocity"
			:speed="800"
		/>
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
			// @ts-ignore
			this.$notify({
				group: 'saveNotifications',
				clean: true
			});

			// @ts-ignore
			this.$notify({
				group: 'saveNotifications',
				text: '<img src="icons/checkBlack.svg" style="width:1.7rem; height: 1.7rem; filter: invert(88%) sepia(100%) saturate(0%) hue-rotate(142deg) brightness(103%) contrast(102%); margin-right: 0.5rem" vertical-align: middle;/><span style="vertical-align: middle;">Sparad</span>',
				duration: defaultNotificationDurationSec * 1000,
			});
		}
	},
	components: {
		'b-alert': BAlert,
	},
	created() {
		const that = this as any;

		eventBus.$on(`saved`, that.onSaved);
	},
	mounted() {
	},
	destroyed() {
		const that = this as any;

		eventBus.$off(`saved`, that.onSaved);
	}
};
