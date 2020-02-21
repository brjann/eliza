import eventBus from '../other/eventBus';

const template = `
	<div class="delete-menu-container order-3">
		<div v-if="isVisible" class="delete-menu" :class="{ active: active }" @click="onClicked()">
			<div class="d-flex align-items-center">
				<img class="icon" src="icons/deleteBlack.svg"/>
				<span class="text">Radera</span>
			</div>
		</div>
	</div>
`;

type Data = {
	isVisible: boolean,
	active: boolean,
};

export default {
    props: {
	},
	template,
	data: (): Data => {
		return {
			isVisible: false,
			active: false,
		}
	},
	created() {
		const that = this as any;
		eventBus.$on('deleteMenuSetVisible', that.onSetVisible);
		eventBus.$on('deleteMenuSetActive', that.onSetActive);
	},
	mounted() {
	},
	destroyed() {
		const that = this as any;
		eventBus.$off('deleteMenuSetVisible', that.onSetVisible);
		eventBus.$off('deleteMenuSetActive', that.onSetActive);
	},
	methods: {
		onSetVisible(isVisible: boolean) {
			const that = this as unknown as Data;
			that.isVisible = isVisible;
			that.active = false;
		},
		onSetActive(isActive: boolean) {
			const that = this as unknown as Data;
			that.active = isActive;
		},
		onClicked() {
			eventBus.$emit('deleteMenuClicked');
		},
	},
	computed: {
	},
	components: {
	},
};
