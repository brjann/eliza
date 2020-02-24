import eventBus from '../other/eventBus';

const template = `
	<div class="delete-menu-container order-3">
		<div v-if="isVisible()" class="delete-menu" :class="{ active: isActive() }" @click="onClicked()">
			<div class="d-flex align-items-center">
				<img class="icon" src="icons/deleteBlack.svg"/>
				<span class="text">Radera</span>
			</div>
		</div>
	</div>
`;

type Entry = {
	sectionIndex: number,
	isVisible: boolean,
	isActive: boolean,
}

type Data = {
	entries: {
		[sectionIndex: number]: Entry
	}
};

export default {
    props: {
	},
	template,
	data: (): Data => {
		return {
			entries: {},
		}
	},
	created() {
		const thatAny = this as any;

		eventBus.$on('deleteMenuSetVisible', thatAny.onSetVisible);
		eventBus.$on('deleteMenuSetActive', thatAny.onSetActive);
	},
	mounted() {
	},
	destroyed() {
		const that = this as any;
		eventBus.$off('deleteMenuSetVisible', that.onSetVisible);
		eventBus.$off('deleteMenuSetActive', that.onSetActive);
	},
	methods: {
		onSetVisible(sectionIndex: number, isVisible: boolean) {
			const that = this as unknown as Data;

			const entry = that.entries[sectionIndex] || {
				isVisible: isVisible,
				isActive: false,
			};
			entry.isVisible = isVisible;
			that.entries[sectionIndex] = entry;

			// @ts-ignore
			this.$forceUpdate();
		},
		onSetActive(sectionIndex: number, isActive: boolean) {
			const that = this as unknown as Data;

			const entry = that.entries[sectionIndex] || {
				isVisible: false,
				isActive: isActive
			}

			entry.isActive = isActive;
			that.entries[sectionIndex] = entry;

			// @ts-ignore
			this.$forceUpdate();
		},
		onClicked() {
			eventBus.$emit('deleteMenuClicked');
		},
		isVisible(): boolean {
			const that = this as unknown as Data;
			return Object.values(that.entries).some(entry => entry.isVisible);
		},
		isActive(): boolean {
			const that = this as unknown as Data;
			for (const entry of Object.values(that.entries)) {
				if (entry.isVisible && entry.isActive) return true;
			}

			return false;
		}
	},
	computed: {
	},
	components: {
	},
};
