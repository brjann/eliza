import eventBus from '../other/eventBus';

const template = /*html*/`
<div class="sub-section" :class="{ 'card-section': !noSplit }">
	<div v-if="title" class="sub-section-header" @click="onClick">
		<div>{{ title }}</div>
		<img v-if="collapsable" src="icons/downArrowDarkBlue.svg" class="icon" :class="{ 'rotate-180': expanded }"/>
	</div>

	<slot v-if="expanded"></slot>
</div>`;

type Data = {
	expanded: boolean,
}

export default {
	props: {
		noSplit: {
			type: Boolean,
			default: false,
		},
		title: {
			type: String,
			default: ''
		},
		collapsable: {
			type: Boolean,
			default: false,
		},
		startExpanded: {
			type: Boolean,
			default: false,
		},
	},
	template,
	data(): Data {
		return {
			expanded: false,
		};
	},
	created() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		that.expanded = thatAny.collapsable ? thatAny.startExpanded : true;

		eventBus.$on('subSectionCollapse', thatAny.onSubSectionCollapse);
	},
	destroyed() {
		const thatAny = this as any;

		eventBus.$off('subSectionCollapse', thatAny.onSubSectionCollapse);
	},
	methods: {
		onClick() {
			const that = this as unknown as Data;

			that.expanded = !that.expanded;
		},
		onSubSectionCollapse() {
			const that = this as unknown as Data;

			that.expanded = false;
		}
	},
};
