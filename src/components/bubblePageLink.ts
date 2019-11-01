import eventBus from '../other/eventBus';

const template = /*html*/`
	<div class="bubble-page-link" @click="onClick">
		<slot></slot>
	</div>`;

export default {
	props: {
		bubbleId: String,
		page: String
	},
	methods: {
		onClick() {
			const that = this as any;
			const pageNumber = that.page || 1;

			eventBus.$emit(`${that.bubbleId}-gotoBubblePage`, pageNumber);
		}
	},
	template
};
