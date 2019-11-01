const template = /*html*/`
	<div class="bubble-page">
		<div class="bubble-page-top-image" v-if="topImage" :style="{'background-image': topImageBgUrl}"></div>
		<div class="bubble-page-content">
			<slot></slot>
		</div>
	</div>`;

export default {
	props: {
		topImage: String
	},
	computed: {
		topImageBgUrl() {
			const that = this as any;

			return `url(${that.topImage})`;
		}
	},
	template,
	methods: {
	}
};