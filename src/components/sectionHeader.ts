import eventBus from '../other/eventBus';

const template = `
	<div :id="sectionId" class="header">
		<h1 class="px-1"><slot></slot></h1>
		<div v-if="showEdit" class="edit ml-auto d-flex flex-column align-items-center justify-content-center" @click="onEditClick">
			<img src="icons/editBlack.svg" class="filter-blue-medium"/>
			<span class="text-uppercase">Ändra</span>
		</div>
	</div>
`;

type Data = {
	sectionIndex: number,
	showEdit: boolean,
};

export default {
    props: {
		index: Number,
		title: String,
		editable: Boolean,
	},
	template,
	data: (): Data => {
		return {
			sectionIndex: 0,
			showEdit: false,
		}
	},
	created() {
		const that = this as unknown as Data;
		const thatAny = this as any;
		that.sectionIndex = thatAny.index;
		that.showEdit = thatAny.editable;
	},
	mounted() {
		const thatAny = this as any;
		eventBus.$on('sectionHeaderEditSetVisible', thatAny.onSetVisible);
	},
	destroyed() {
		const thatAny = this as any;
		eventBus.$off('sectionHeaderEditSetVisible', thatAny.onSetVisible);
	},
	methods: {
		onSetVisible(isVisiable: boolean) {
			const that = this as unknown as Data;
			that.showEdit = isVisiable;
		},
		onEditClick() {
			const that = this as unknown as Data;
			eventBus.$emit('sectionHeaderEditClick', that.sectionIndex);
		}
	},
	computed: {
		sectionId() {
			const that = this as unknown as Data;
			return `section_heading_${that.sectionIndex}`;
		}
	},
	components: {
	},
};
