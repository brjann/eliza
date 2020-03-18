const template = /*html*/`
<div :class="{ 'card-section': !noSplit }">
	<slot></slot>
</div>`;

type Data = {
}

export default {
	props: {
		noSplit: {
			type: Boolean,
			default: false,
		}
	},
	template,
	data(): Data {
		return {
		};
	},
	methods: {
	},
};
