const template = /*html*/`
<div class="bubble" :class="collapsable">
	<a v-if="upArrow" href="#" class="collapse-link up" v-on:click="toggle">⌃</a>
	<a v-if="downArrow" href="#" class="collapse-link down" v-on:click="toggle">⌄</a>
	<p v-html="topText" v-on:click="toggle"></p>
	<slot v-if="showContent"></slot>
</div>`;

function toggle() {
	// @ts-ignore
	const that = this as any;
	that.expanded = !that.expanded;
}

export default {
	props: ['collapsable', 'topText'],
	template,
	data: () => {
		return {
			expanded: false,
		};
	},
	computed: {
		showContent() {
			const that = this as any;
			if (!that.collapsable || (that.collapsable && that.expanded)) {
				return true;
			} else {
				return false;
			}
		},
		upArrow() {
			const that = this as any;
			if (that.collapsable && that.expanded) {
				return true;
			} else {
				return false;
			}
		},
		downArrow() {
			const that = this as any;
			if (that.collapsable && !that.expanded) {
				return true;
			} else {
				return false;
			}
		},
	},
	methods: {
		toggle,
	},
};
