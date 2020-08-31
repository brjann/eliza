import eventBus from '../other/eventBus';

const template = /*html*/`
<div class="sub-section" :class="{ 'card-section': !noSplit, disabled: disabled }">
	<button class="no-button">
		<div v-if="hasHeader()" class="sub-section-header" :class="{ collapsable: isCollapsable(), disabled: disabled }" @click="onClick">
			<div v-if="topImage" class="sub-section-top-image-div">
				<img :src="topImage"/>
			</div>
			<div class="wrapper d-flex justify-content-between align-items-center">
				<slot v-if="hasSlot('headerSlot')" name="headerSlot"></slot>
				<div class="mr-3" v-else>{{ title }}</div>
				<img v-if="isCollapsable() && !disabled" src="icons/downArrowDarkBlue.svg" class="icon collapse-arrow-icon" :class="{ 'rotate-180': expanded }"/>
			</div>
		</div>
	</button>

	<div class="sub-section-body wrapper" v-if="expanded && !headerOnly">
		<slot></slot>
	</div>
</div>`;

type Data = {
	expanded: boolean,
}

export default {
	props: {
		id: {
			type: String,
			default: ''
		},
		noSplit: {
			type: Boolean,
			default: false,
		},
		title: {
			type: String,
			default: '',
		},
		collapsable: {
			type: Boolean,
			default: false,
		},
		startExpanded: {
			type: Boolean,
			default: false,
		},
		headerOnly: {
			type: Boolean,
			default: false,
		},
		topImage: {
			type: String,
			default: '',
		},
		disabled: {
			type: Boolean,
			default: false,
		}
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

		that.expanded = thatAny.isCollapsable() ? thatAny.startExpanded : true;

		eventBus.$on('subSectionCollapse', thatAny.onSubSectionCollapse);
	},
	destroyed() {
		const thatAny = this as any;

		eventBus.$off('subSectionCollapse', thatAny.onSubSectionCollapse);
	},
	methods: {
		hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
		onClick() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (thatAny.disabled || !this.isCollapsable()) return;

			that.expanded = !that.expanded;
		},
		onSubSectionCollapse(id: string) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (!this.isCollapsable() || (id && id !== thatAny.id)) return;

			that.expanded = false;
		},
		isCollapsable(): boolean {
			const thatAny = this as any;

			return thatAny.collapsable && !thatAny.headerOnly;
		},
		hasHeader(): boolean {
			const thatAny = this as any;

			return thatAny.title || this.hasSlot('headerSlot') || thatAny.topImage;
		}
	},
};
