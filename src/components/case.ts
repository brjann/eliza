import eventBus from '../other/eventBus';

const template = /*html*/`
<div class="case">
	<slot v-if="isActive"></slot>
</div>`;

type Data = {
	isActive: boolean,
}

export default {
	name: 'case',
	props: {
		value: String,
		dataviewId: {
			type: String,
			default: '',
		},
	},
	template,
	data(): Data {
		return {
			isActive: false,
		};
	},
	created() {
		const thatAny = this as any;
		eventBus.$on('dataviewUpdated', thatAny.onDataviewUpdated);
	},
	destroyed() {
		const thatAny = this as any;
		eventBus.$off('dataviewUpdated', thatAny.onDataviewUpdated);
	},
	methods: {
		onDataviewUpdated(dataviewId: string, dataviewValue: any) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (thatAny.dataviewId != dataviewId) {
				return;
			}

			if (Array.isArray(dataviewValue)) {
				that.isActive = dataviewValue.includes(thatAny.value);
			} else {
				that.isActive = dataviewValue === thatAny.value;
			}
		},
	},
};
