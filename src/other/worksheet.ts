import { WorksheetDetails, RawFormData, WorksheetData } from '@/models';
import { removeIndentation } from '@/other/utils';
import worksheetsService from '@/services/worksheetsService';
import Range from '@/components/Range.vue';
import Popup from '@/components/Popup.vue';
import showdown from 'showdown';

const converter: showdown.Converter = new showdown.Converter();

export function formatContainerContent(worksheet: WorksheetDetails, container: HTMLDivElement): Promise<void> {
	// Convert markdown to HTML in this specific worksheet (outer scope, outside the "cards")
	container.innerHTML = converter.makeHtml(worksheet.text);

	// Replace popup divs with Popup-components
	container.querySelectorAll('div.popup').forEach(element => {
		const el = element as HTMLDivElement;

		const popupInstance = new Popup({
			propsData: {
				content: el.innerHTML,
				id: el.id,
				worksheet,
			},
		});
		popupInstance.$mount(el);
	});

	return new Promise(resolve => resolve());
}

export function formatSectionContent(target: HTMLElement, source: HTMLElement): Promise<void> {
	// Convert markdown internally in each HTML section
	target.innerHTML = converter.makeHtml(removeIndentation(source.innerHTML).trim());

	// Run markdown convertion for tips content
	const tips = target.querySelectorAll('div.tip');
	for (const tip of tips) {
		tip.innerHTML = converter.makeHtml(removeIndentation(tip.innerHTML || ''));
	}

	// Set up buttons with classes
	const buttons = target.querySelectorAll('button');
	for (const btn of buttons) {
		btn.classList.add('btn', 'btn-block', 'btn-primary', 'mb-2');
	}

	// Run markdown convertion for bubble-divs
	const bubbles = target.querySelectorAll('div.bubble');
	for (const bubble of bubbles) {
		bubble.innerHTML = converter.makeHtml(removeIndentation(bubble.innerHTML || ''));
	}

	// Replace input type="range" with the range component
	target.querySelectorAll('input[type="range"]').forEach(element => {
		const el = element as HTMLInputElement;

		const rangeInstance = new Range({
			propsData: {
				name: el.name,
				min: el.min || 0,
				max: el.max || 10,
				rangeVal: el.value || 5,
			},
		});
		rangeInstance.$mount(el);
	});

	// Create popups
	target.querySelectorAll('div.popup').forEach(element => {
		const sourceHtml = element.innerHTML;

		const popupInstance = new Popup({
			propsData: {
				content: sourceHtml,
			},
		});
		popupInstance.$mount(element);
	});

	return new Promise(resolve => resolve());
}

export async function loadDataToForm(worksheet: WorksheetDetails, document: Document): Promise<void> {
	// Get worksheet data from database to set to inputs, textareas etc
	const worksheetData = await worksheetsService.getContentData(
		worksheet.moduleId,
		worksheet.id,
	);

	// Populate all input, textarea and selects
	const dataElements = document.querySelectorAll('input,textarea,select');
	dataElements.forEach(dataElement => {
		// We typecast to HTMLInputElement because a normal HTMLElement does not have the value property...
		const dataInputElement = dataElement as HTMLInputElement;
		const elName = dataElement.attributes.getNamedItem('name');

		// If name is missing on this data element, we can not load its content.
		// Cancel handling this element with a return
		if (!elName || !elName.value) { return; }

		if (worksheetData[worksheet.namespace] && worksheetData[worksheet.namespace][elName.value]) {
			dataInputElement.value = worksheetData[worksheet.namespace][elName.value];

			// Make sure the change-event is triggered so stuff that depends on this input is updated
			dataInputElement.dispatchEvent(new Event('input'));
		}
	});

	// Set span texts
	const texts = document.querySelectorAll('div.input-data');
	texts.forEach(element => {
		const el = element as HTMLSpanElement;
		if (el.dataset.formname) {
			el.innerHTML = '<span style="font-style: italic;">'
				+ worksheetData[worksheet.namespace][el.dataset.formname]
				+ '</span>';
		}
	});
}

export async function saveDataFromForm(worksheet: WorksheetDetails, document: Document): Promise<void> {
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
	data[worksheet.namespace] = formData;

	await worksheetsService.saveContentData(
		worksheet.moduleId,
		worksheet.id,
		data,
	);
}
