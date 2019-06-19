<template>
	<div class="d-flex flex-column h-100">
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
import { removeIndentation } from '@/other/utils';

@Component({})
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

		// Convert markdown to HTML in this specific worksheet (outer scope, outside the "cards")
		container.innerHTML = this.converter.makeHtml(this.worksheet.text);

		// Get the amount of "sections"
		this.sectionCount = container.querySelectorAll('section').length;

		// Move the first h1 to this.title and remove all h1:s from the DOM
		this.title = container.querySelectorAll('h1')[0].innerText;
		container.querySelectorAll('h1').forEach(e => container.removeChild(e));

		// Wait until Vue has rendered all refs
		// Without this we cannot do anything with the refs because they are not in the DOM
		await Vue.nextTick();

		// Move HTML in to the actual DOM. All operations that should bind to
		// actions etc in the browser must happend here
		container.querySelectorAll('section').forEach((element, index) => {
			const r = this.$refs['section_' + index] as HTMLElement[];
			const sectionEl = r[0];

			// Convert markdown internally in each HTML section
			sectionEl.innerHTML = this.converter.makeHtml(removeIndentation(element.innerHTML).trim());

			// Set up buttons with classes and actions
			const buttons = sectionEl.querySelectorAll('button');
			for (const btn of buttons) {
				btn.classList.add('btn', 'btn-block', 'btn-primary', 'mb-2');

				const actions = btn.dataset.action ? btn.dataset.action.split(',') : [];

				btn.addEventListener('click', e => {
					e.preventDefault();

					if (actions.includes('next')) { this.selectSection(this.sectionIndex + 1); }
					if (actions.includes('previous')) { this.selectSection(this.sectionIndex - 1); }
					if (actions.includes('save')) { this.saveData(); }
					if (actions.includes('complete')) { this.completeWorksheet(); }
				});
			}

			// Run markdown convertion for tips content
			const tips = sectionEl.querySelectorAll('div.tip');
			for (const tip of tips) {
				tip.innerHTML = this.converter.makeHtml(tip.textContent || '');
			}

			// Set data from database to form elements
			this.loadDataToForm();
		});
	}

	private async completeWorksheet() {
		await progressDataService.unlock(this.worksheet.moduleId, this.worksheet.namespace);
		this.$router.push('/');
	}

	private async loadDataToForm(): Promise<void> {
		// Get worksheet data from database to set to inputs, textareas etc
		const worksheetData = await worksheetsService.getContentData(
			this.worksheet.moduleId,
			this.worksheet.id,
		);

		const dataElements = document.querySelectorAll('input,textarea,select');

		dataElements.forEach(dataElement => {
			// We typecast to HTMLInputElement because a normal HTMLElement does not have the value property...
			const dataInputElement = dataElement as HTMLInputElement;
			const elName = dataElement.attributes.getNamedItem('name');

			// If name is missing on this data element, we can not load its content.
			// Cancel handling this element with a return
			if (!elName || !elName.value) { return; }

			if (worksheetData[this.worksheet.namespace] && worksheetData[this.worksheet.namespace][elName.value]) {
				dataInputElement.value = worksheetData[this.worksheet.namespace][elName.value];
			}
		});
	}

	/**
	 * Save data for this worksheet to the database
	 */
	private async saveData(): Promise<void> {
		const formData = {} as RawFormData;

		// Find all data elements
		const dataElements = document.querySelectorAll('input,textarea,select');

		dataElements.forEach(dataElement => {
			// We typecast to HTMLInputElement because a normal HTMLElement does not have the value property...
			const dataInputElement = dataElement as HTMLInputElement;
			const elName = dataElement.attributes.getNamedItem('name');

			// If name is missing on this data element, we can not save its content.
			// Cancel handling this element with a return
			if (!elName || !elName.value) { return; }

			formData[elName.value] = dataInputElement.value as string;
		});

		// Get namespace
		// Check if input has data-namespace, otherwise default to our current namespace
		const data = {} as WorksheetData;
		data[this.worksheet.namespace] = formData;

		await worksheetsService.saveContentData(
			this.worksheet.moduleId,
			this.worksheet.id,
			data,
		);
	}
}
</script>

<style lang="scss">
$card-chooser-inactive: #d8d8d8;
$card-chooser-active: #006a82;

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
		color: $card-chooser-inactive;
	}

		.card-chooser.active, .card-chooser:hover {
			color: $card-chooser-active;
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
