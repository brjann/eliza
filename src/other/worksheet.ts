import { WorksheetDetails, RawFormData, WorksheetData } from '@/models';
import { removeIndentation } from '@/other/utils';
import worksheetsService from '@/services/worksheetsService';
import Range from '@/components/Range.vue';
import Popup from '@/components/Popup.vue';
import showdown from 'showdown';
// tslint:disable:max-line-length
const chevronDownStr = '<svg aria-hidden="true" focusable="false" data-prefix="fas" data-icon="chevron-down" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="svg-inline--fa fa-chevron-down fa-w-14"><path fill="currentColor" d="M207.029 381.476L12.686 187.132c-9.373-9.373-9.373-24.569 0-33.941l22.667-22.667c9.357-9.357 24.522-9.375 33.901-.04L224 284.505l154.745-154.021c9.379-9.335 24.544-9.317 33.901.04l22.667 22.667c9.373 9.373 9.373 24.569 0 33.941L240.971 381.476c-9.373 9.372-24.569 9.372-33.942 0z" class=""></path></svg>';
const chevronUpStr = '<svg aria-hidden="true" focusable="false" data-prefix="fas" data-icon="chevron-up" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="svg-inline--fa fa-chevron-up fa-w-14"><path fill="currentColor" d="M240.971 130.524l194.343 194.343c9.373 9.373 9.373 24.569 0 33.941l-22.667 22.667c-9.357 9.357-24.522 9.375-33.901.04L224 227.495 69.255 381.516c-9.379 9.335-24.544 9.317-33.901-.04l-22.667-22.667c-9.373-9.373-9.373-24.569 0-33.941L207.03 130.525c9.372-9.373 24.568-9.373 33.941-.001z" class=""></path></svg>';
// tslint:enable:max-line-length

const converter: showdown.Converter = new showdown.Converter();

/**
 * Format the content in the top level container
 *
 * @param worksheet The worksheet data fetched from database
 * @param container The DOM Div Element that should contain the data
 */
export function formatContainerContent(
	worksheet: WorksheetDetails,
	container: HTMLDivElement,
	router: any,
): Promise<void> {
	// Convert markdown to HTML in this specific worksheet (outer scope, outside the "cards")
	container.innerHTML = converter.makeHtml(worksheet.text);

	// Set header class on h1:s
	container.querySelectorAll('h1').forEach(el => el.classList.add('header'));

	// Add card class to sections
	container.querySelectorAll('section').forEach(el => el.classList.add('card'));

	// Replace popup divs with Popup-components
	container.querySelectorAll('div.popup').forEach(element => {
		const el = element as HTMLDivElement;

		const popupInstance = new Popup({
			propsData: {
				content: el.innerHTML,
				id: el.id,
				firstPlace: el.classList.contains('firstPlace'),
				worksheet,
				router,
			},
		});
		popupInstance.$mount(el);
	});

	return new Promise(resolve => resolve());
}

function setBubbleDisplay(bubbleEl: Element, value: string): void {
	// Fix padding on the first child
	const firstChild = bubbleEl.querySelector(':scope > :first-child') as HTMLParagraphElement;
	if (value === 'none') {
		firstChild.style.marginBottom = '0';
	} else if (value === 'block') {
		firstChild.style.marginBottom = '1rem';
	}

	bubbleEl.querySelectorAll(':scope > :not(:first-child)').forEach(el => {
		const element = el as HTMLParagraphElement || HTMLDivElement || HTMLButtonElement;
		element.style.display = value;
	});
}

export function formatSectionContent(target: HTMLElement, source: HTMLElement, router: any): Promise<void> {
	// Convert markdown internally in each HTML section
	target.innerHTML = converter.makeHtml(removeIndentation(source.innerHTML).trim());

	// If text and img-tags are present at the same time in a p
	// set a class on the img-tag since this is not selectable with css-selectors
	const paragraphs = target.querySelectorAll('p');
	for (const paragraph of paragraphs) {
		let foundImg = false;
		let foundText = false;
		for (const childNode of paragraph.childNodes) {
			if (childNode.nodeName === 'IMG') {
				foundImg = true;
			} else if (childNode.nodeName === '#text') {
				foundText = true;
			}
		}

		if (foundImg) {
			const img = paragraph.querySelector('img') as HTMLImageElement;
			if (foundText) {
				img.classList.add('with-text');
			} else {
				img.classList.add('without-text');
			}
		}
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

		if (bubble.classList.contains('collapsable')) {
			const firstChild = bubble.firstChild as HTMLElement;

			if (firstChild) {
				firstChild.innerHTML += '<a href="#" class="collapse-link">' + chevronUpStr + '</a>';
				setBubbleDisplay(bubble, 'none');

				const collapseLink = firstChild.querySelector('a.collapse-link') as HTMLLinkElement;
				const collapseClickArea = firstChild.parentElement as HTMLElement;
				collapseClickArea.addEventListener('click', e => {
					const svgEl = collapseLink.querySelector('svg') as SVGElement;
					if (svgEl.dataset.icon === 'chevron-down') {
						svgEl.outerHTML = chevronUpStr;
						setBubbleDisplay(bubble, 'none');
					} else {
						svgEl.outerHTML = chevronDownStr;
						setBubbleDisplay(bubble, 'block');
					}
				});
			}
		}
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
		const firstPlace = element.classList.contains('firstPlace');

		const popupInstance = new Popup({
			propsData: {
				content: sourceHtml,
				firstPlace,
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
