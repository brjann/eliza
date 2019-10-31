const template = /*html*/`
	<div class="popup-page" v-bind:class="{ firstPlace: firstPlace }">
		<div class="content"><slot></slot></div>
		<img src="icons/1st_place.svg" alt="First place" class="icon-first-place" v-if="firstPlace" />
	</div>`;

export default {
	props: {
		firstPlace: Boolean
	},
	template
};
