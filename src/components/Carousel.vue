<template>
	<div class="d-flex flex-column h-100" id="cards-container">
		<h1 class="header" id="subheader">{{ title }}</h1>
		<div class="eliza-carousel-item container" v-for="index in sectionCount" :key="index" :class="{ 'd-none': (index - 1) !== sectionIndex, 'd-block': (index - 1) === sectionIndex }">
			<div class="card h-100" :ref="`section_${(index - 1)}`"></div>
		</div>
		<div class="eliza-carousel-selectors p-3 d-flex justify-content-center">
			<a href="#" class="mx-1 card-chooser" v-for="index in sectionCount" :key="index" @click="selectSection((index - 1))" :class="{active: sectionIndex == (index - 1)}">&bullet;</a>
		</div>
		<div id="eliza-carousel-final">
			<div class="background"></div>
			<div class="content"></div>
			<FirstPlace id="icon-first-place"></FirstPlace>
		</div>
	</div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import { createDecorator } from 'vue-class-component';
import showdown from 'showdown';
import { WorksheetDetails, RawFormData, WorksheetData } from '@/models';
import worksheetsService from '@/services/worksheetsService';
import progressDataService from '@/services/progressDataService';
import { removeIndentation } from '@/other/utils';
import { formatContainerContent, formatSectionContent, loadDataToForm, saveDataFromForm } from '@/other/worksheet';
import FirstPlace from '@/assets/icons/1st_place.svg';

@Component({
	components: {
		FirstPlace,
	},
})
export default class Carousel extends Vue {
	@Prop()
	public worksheet!: WorksheetDetails;

	private converter: showdown.Converter = new showdown.Converter();
	private sectionCount: number = 0;
	private sectionIndex: number = 0;
	private title: string = '';

	public selectSection(index: number) {
		this.sectionIndex = index;
	}

	public async mounted() {
		if (this.worksheet === null) {
			return;
		}

		// Create the container that should keep all our generated content
		const container = document.createElement('div');

		await formatContainerContent(this.worksheet, container);

		// Get the amount of "sections"
		this.sectionCount = container.querySelectorAll('section:not([id="final"]').length;

		// Set title based on the first h1 in the content
		this.title = container.querySelectorAll('h1')[0].innerText;

		// Wait until Vue has rendered all refs
		// Without this we cannot do anything with the refs because they are not in the DOM
		await Vue.nextTick();

		// Move HTML in to the actual DOM. All operations that should bind to
		// actions etc in the browser must happend here
		container.querySelectorAll('section').forEach((element, index) => {
			const sectionEl = this.getSectionEl(index);

			formatSectionContent(sectionEl, element);

			// Set up buttons with actions
			const buttons = sectionEl.querySelectorAll('button');
			for (const btn of buttons) {
				const actions = btn.dataset.action ? btn.dataset.action.split(',') : [];

				btn.addEventListener('click', e => {
					e.preventDefault();

					if (actions.includes('next')) { this.selectSection(this.sectionIndex + 1); }
					if (actions.includes('previous')) { this.selectSection(this.sectionIndex - 1); }
					if (actions.includes('save')) { saveDataFromForm(this.worksheet, document); }
					if (actions.includes('complete')) { this.completeWorksheet(); }
					if (actions.includes('showfinal')) { this.showFinalSection(); }
				});
			}
		});

		// Set data from database to form elements
		loadDataToForm(this.worksheet, document);
	}

	private showFinalSection(): void {
		const finalDiv = document.querySelector('#eliza-carousel-final') as HTMLElement;
		finalDiv.style.display = 'block';
	}

	/**
	 * Get the actual <section> element in the DOM that should be populated
	 */
	private getSectionEl(index: number): HTMLElement {

		// First try to obtain the DOMElement by section_xxx $ref (see template in the top)
		const ref = this.$refs['section_' + index] as HTMLElement[];
		if (ref && ref[0]) {
			return ref[0];
		}

		// If no DOMElement exists, this must be the final section
		return document.querySelector('#eliza-carousel-final > div.content') as HTMLElement;
	}

	private async completeWorksheet() {
		await progressDataService.unlock(this.worksheet.moduleId, this.worksheet.namespace);
		this.$router.push('/');
	}
}
</script>

<style lang="scss">
@import '../assets/_variables.scss';

#eliza-carousel-final {
	display: none;
}

	#icon-first-place {
		position: absolute;
		top: 39vw;
		left: 12vw;
		width: 14vw;
	}

	#eliza-carousel-final div.background {
		position: absolute;
		top: 0;
		width: 100%;
		height: calc(100% - 15.5vw);
		background-color: white;
		opacity: 0.8;
	}

	#eliza-carousel-final div.content {
		background-color: $blue-dark;
		color: $white;
		position: absolute;
		top: 0;
		width: 86vw;
		margin: 28vw 7vw 5vw;
		padding: 9vw 6vw;
	}

		#eliza-carousel-final div.content p {
			padding-left: 16vw;
		}

		#eliza-carousel-final div.content p button {
			border-color: $white;
			margin-left: -16vw;
			width: calc(100% + 16vw);
			background-color: $white;
			color: $blue-dark;
		}

.eliza-carousel-container {
	display: flex;
	flex-direction: column;
	height: 100%;
}

.eliza-carousel-item {
	flex-grow: 1;
}

.card p {
	img:only-child {
		width: calc(100% + 12vw);
		margin-left: -6vw;
		margin-top: -6vw;
	}

	img:not(:only-child) {
		float: right;
		padding-left: 3vw;
		padding-bottom: 3vw;
	}
}

.card {
	padding: 6vw;
}

.eliza-carousel-selectors {
	padding-top: 0 !important;
}

	.card-chooser {
		font-size: 8vw;
		margin-left: 4vw !important;
		color: $grey-medium;
	}

		.card-chooser.active, .card-chooser:hover {
			color: $bluegreen-dark;
			text-decoration: none;
		}

@media (orientation: landscape) {
	.card {
		padding: 6vh;
	}

		.card-chooser {
			font-size: 8vh;
			margin-left: 4vh !important;
		}
}

</style>
