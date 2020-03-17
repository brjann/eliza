import eventBus from '../other/eventBus';

const template = `
	<div :id="sectionId" class="header" :class="{ 'sticky': sticky }">
		<h1 class="px-1"><slot></slot></h1>
		<div v-if="showEdit" class="edit ml-auto d-flex flex-column align-items-center justify-content-center cursor-pointer" :class="[...editDivClasses]" @click="onEditClick">
			<img src="icons/editBlack.svg" :class="[...editIconClasses]" />
			<span class="text-uppercase">{{ editLabel }}</span>
		</div>
	</div>
`;

type Data = {
	sectionIndex: number,
	showEdit: boolean,
	isClicked: boolean
};

export default {
    props: {
		index: Number,
		title: String,
		editable: Boolean,
		sticky: Boolean,
	},
	template,
	data: (): Data => {
		return {
			sectionIndex: 0,
			showEdit: false,
			isClicked: false,
		}
	},
	created() {
		const that = this as unknown as Data;
		const thatAny = this as any;
		that.sectionIndex = thatAny.index;
		that.showEdit = thatAny.editable;

		eventBus.$on('sectionHeaderEditSetVisible', thatAny.onSetVisible);
		eventBus.$on('sectionHeaderEditSetClicked', thatAny.onSetClicked);
	},
	mounted() {
	},
	destroyed() {
		const thatAny = this as any;
		eventBus.$off('sectionHeaderEditSetVisible', thatAny.onSetVisible);
		eventBus.$off('sectionHeaderEditSetClicked', thatAny.onSetClicked);
	},
	methods: {
		onSetVisible(sectionIndex: number, isVisiable: boolean) {
			const that = this as unknown as Data;

			if (String(sectionIndex) !== String(that.sectionIndex)) return;

			that.showEdit = isVisiable;
		},
		onEditClick() {
			const that = this as unknown as Data;
			that.isClicked = !that.isClicked;
			eventBus.$emit('sectionHeaderEditClick', that.sectionIndex);
		},
		onSetClicked(sectionIndex: number, isClicked: boolean) {
			const that = this as unknown as Data;

			if (String(sectionIndex) !== String(that.sectionIndex)) return;

			that.isClicked = isClicked;
		}
	},
	computed: {
		sectionId() {
			const that = this as unknown as Data;
			return `section_heading_${that.sectionIndex}`;
		},
		editLabel(): string {
			const that = this as unknown as Data;
			return that.isClicked ? 'Avbryt' : 'Ändra';
		},
		editIconClasses(): string[] {
			return ['filter-white'];
		},
		editDivClasses(): string[] {
			const that = this as unknown as Data;
			return that.isClicked ? ['bg-c-orange-medium'] : [];
		},
	},
	components: {
	},
};
