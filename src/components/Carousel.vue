<template>
	<div class="d-flex flex-column h-100" id="cards-container">
		<h1 class="header" id="subheader">{{ title }}</h1>
		<div class="eliza-carousel-item container" v-for="index in sectionCount" :key="index" :class="{ 'd-none': (index - 1) !== sectionIndex, 'd-block': (index - 1) === sectionIndex }">
			<div class="card h-100" :ref="`section_${(index - 1)}`"></div>
		</div>
		<div class="eliza-carousel-selectors p-3 d-flex justify-content-center">
			<a href="#" class="mx-1 card-chooser" v-for="index in sectionCount" :key="index" @click="selectSection((index - 1))" :class="{active: sectionIndex == (index - 1)}">&bullet;</a>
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
import { removeIndentation, showPopup } from '@/other/utils';
import { formatContainerContent, formatSectionContent, loadDataToForm, saveDataFromForm } from '@/other/worksheet';
import Popup from '@/components/Popup.vue';

@Component({
	components: {
		Popup,
	},
})
export default class Carousel extends Vue {
	@Prop() public worksheet!: WorksheetDetails;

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

		await formatContainerContent(this.worksheet, container, this.$router);

		// Get the amount of "sections"
		this.sectionCount = container.querySelectorAll('section').length;

		// Set title based on the first h1 in the content
		this.title = container.querySelectorAll('h1')[0].innerText;

		// Wait until Vue has rendered all refs
		// Without this we cannot do anything with the refs because they are not in the DOM
		await Vue.nextTick();

		// Move HTML in the sections to the actual DOM. All operations that should bind to
		// actions etc in the browser must happend here
		container.querySelectorAll('section').forEach((element, index) => {
			const sectionEl = this.getSectionEl(index);

			formatSectionContent(sectionEl, element, this.$router);

			// Set up buttons with actions
			const buttons = sectionEl.querySelectorAll('button');
			for (const btn of buttons) {
				const actions = btn.dataset.action ? btn.dataset.action.split(',') : [];

				btn.addEventListener('click', e => {
					e.preventDefault();

					if (actions.includes('next')) { this.selectSection(this.sectionIndex + 1); }
					if (actions.includes('previous')) { this.selectSection(this.sectionIndex - 1); }
					if (actions.includes('save')) { saveDataFromForm(this.worksheet, document); }
					if (actions.includes('popup') && btn.dataset.popupid) { showPopup(btn.dataset.popupid); }
					if (actions.includes('complete')) {
						worksheetsService.completeWorksheet(this.worksheet.moduleId, this.worksheet.namespace, this.$router);
					}
				});
			}
		});

		// Mount popup divs to the DOM that shows up in the browser
		const parent = document.querySelector('#cards-container') as HTMLDivElement;
		container.querySelectorAll('div.popup').forEach(element => {
			parent.appendChild(element);
		});

		// Set data from database to form elements
		loadDataToForm(this.worksheet, document);
	}

	// Get the actual <section> element in the DOM that should be populated
	private getSectionEl(index: number): HTMLElement {
		// Try to obtain the DOMElement by section_xxx $ref (see template in the top)
		const ref = this.$refs['section_' + index] as HTMLElement[];
		if (ref && ref[0]) {
			return ref[0];
		} else {
			throw new Error('No section ref found');
		}
	}
}
</script>

<style lang="scss">
@import '../assets/_variables.scss';

.eliza-carousel-container {
	display: flex;
	flex-direction: column;
	height: 100%;
}

.eliza-carousel-item {
	flex-grow: 1;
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
