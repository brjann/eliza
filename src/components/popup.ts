const template = /*html*/`
	<div class="popup" v-bind:class="{ firstPlace: firstPlace }" :id="id">
		<div class="background"></div>
		<div class="content"><slot></slot></div>
		<img src="icons/1st_place.svg" alt="First place" class="icon-first-place" v-if="firstPlace" />
	</div>`;

export default {
	props: {
		id: String,
		firstPlace: Boolean,
	},
	template,
};
