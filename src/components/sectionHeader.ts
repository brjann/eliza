import eventBus from '../other/eventBus';

const template = `
	<div :id="sectionId" class="header">
		<h1><slot></slot></h1>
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
	},
	mounted() {
		const that = this as any;
		eventBus.$on('sectionHeaderShowEdit', that.onShow);
	},
	destroyed() {
		const that = this as any;
		eventBus.$off('sectionHeaderShowEdit', that.onShow);
	},
	methods: {
		sectionHeaderShowEdit(index: number, show: boolean) {
			const that = this as unknown as Data;
			if (that.sectionIndex !== index) return;

			that.showEdit = show;
		},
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
