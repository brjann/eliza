import { BAlert } from 'bootstrap-vue';
import eventBus from '../other/eventBus';

const defaultNotificationDurationSec: number = 3;

const template = /*html*/`
<div>
	<notifications
		classes="vue-notification-save"
		group="saveNotifications"
		width="100%"
		position="bottom center"
		animation-type="velocity"
		:speed="500"
		:animation="animation"
	/>
</div>`;

export default {
	props: {
	},
	template,
	data: () => {
		return {
			showNotificationSec: 0,
			animation: {
				enter(element: any) {
					let height = element.clientHeight

					return {
						// Animates from 2xheight to height
						height: [height * 2, height],
						opacity: 0.8
					}
				},
				leave: {
				  height: 0,
				  opacity: 0
				}
			}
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
				text: 'Sparat',
				duration: defaultNotificationDurationSec * 1000,
			});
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
