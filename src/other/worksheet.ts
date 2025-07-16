import * as uuid from 'uuid'

import { parseMarkdown, isMobile, isSectionEditable, isSectionEditableNoToggle, isNativeInput, getName } from './utils';
import { parseSituations } from '../other/exposureHelpers';
import { WorksheetDetails } from '../models';
import { customizeStandardDrinksTable } from './alcoholHelpers';
import { addLoadedPopup } from '../components/popup';
import { parseJournalEntryTemplates } from './journalHelpers';
import store from '../store/store';
import { TranslationKey } from '../models/translation';

/**
 * Format the main worksheet content text
 *
 * Transforms from markdown to HTML and does some tweaks
 */
function formatWorksheetText(worksheet: WorksheetDetails, flavour: string, instanceId: string): string {
	let returnStr = '';

	if (!['carousel', 'key-exercise', 'progress-key-exercise'].includes(flavour)) {
		return 'Flavour not supported';
	}

	// Convert markdown to HTML in this specific worksheet (outer scope, outside the "cards")
	const rawContainer = document.createElement('div');
	const container = document.createElement('div');
	rawContainer.innerHTML = worksheet.text;
	container.innerHTML = parseMarkdown(rawContainer);

	// Append an overlay div for key exercises
	if (flavour === 'key-exercise' || flavour === 'progress-key-exercise') {
		const overlay = document.createElement('div');
		overlay.classList.add('overlay', 'position-absolute', 'opacity-60', 'bg-c-grey-bright');
		overlay.style.zIndex = '-1';
		container.appendChild(overlay);
	}

	// Set popup divs
	// We do this before sections because buttons must be tagged first
	container.childNodes.forEach(el => {
		if (el.nodeName === 'POPUP') {
			const popupEl = el as HTMLElement;

			// Set popupId as data property on buttons in popup so that actions can be traced to this popup
			popupEl.querySelectorAll('button').forEach(buttonEl => {
				buttonEl.dataset.fromPopupId = popupEl.id;
			});

			// Format content of popup
			popupEl.innerHTML = formatSectionContent(popupEl.innerHTML, 0 /* dummy value for now*/, worksheet, instanceId);

			// Add logig to show popup
			popupEl.setAttribute('v-if', `showPopup === '${popupEl.id}'`);

			// Create popup-pages
			const pages: HTMLElement[] = [];
			popupEl.querySelectorAll('popup-page').forEach(pageEl => {
				const page = document.createElement('popup-page');
				for (const attribute of pageEl.attributes) {
					page.setAttribute(attribute.name, attribute.value);
				}
				page.setAttribute('slot', 'popupPageSlot');
				page.id = `popup-page-${pages.length}`;
				page.innerHTML = pageEl.innerHTML;
				pages.push(page);
			});

			// Alway create at least 1 page
			if (!pages.length) {
				const firstPlace = popupEl.hasAttribute('firstPlace');
				const done = popupEl.hasAttribute('done');
				const page = document.createElement('popup-page');

				if (firstPlace) page.setAttribute('first-place', '');
				else if (done) page.setAttribute('done', '');

				page.setAttribute('slot', 'popupPageSlot');
				page.id = `popup-page-0`;
				page.innerHTML = popupEl.innerHTML;
				popupEl.innerHTML = '';
				pages.push(page);
			}

			pages.forEach(page => popupEl.appendChild(page));

			addLoadedPopup(popupEl.id);

			returnStr += popupEl.outerHTML;
		}
	});

	if (flavour === 'carousel') {
		// Sections container div
		const sectionsContainer = document.createElement('div');
		sectionsContainer.classList.add('sections-container', 'd-flex', 'flex-column', 'flex-grow-1');

		if (isMobile()) {
			sectionsContainer.setAttribute('v-touch:swipe.left', 'swipeLeftHandler');
			sectionsContainer.setAttribute('v-touch:swipe.right', 'swipeRightHandler');
			sectionsContainer.setAttribute('v-dragged', 'onDragged');
		}

		// Find header (only one supported for now in carousel since swipe is problematic otherwise)
		let carouselTitle = '';
		container.childNodes.forEach((carouselTitleElement, sectionIndex) => {
			if (carouselTitle) return;

			if (carouselTitleElement.nodeName === 'H1') {
				carouselTitle = carouselTitleElement.textContent || '';
			} else if (carouselTitleElement.nodeName === 'SECTION') {
				const sectionElement = carouselTitleElement as HTMLDivElement;
				const sectionTitle = sectionElement.getAttribute('title');
				carouselTitle = sectionTitle || '';
			}
		});
		returnStr += `<section-header :index="0">${carouselTitle}</section-header>`;

		// Swipe instructions overlay
		if (isMobile()) {
			const instructions = store.getters.getTranslation(TranslationKey.exercies_instructionsText);
			returnStr += `
				<instructions-overlay id="swipeInstructions" once>
					<div class="d-flex flex-column w-75">
						<img src="icons/swipe.svg" />
						<p class="font-weight-bold c-white mt-3">${instructions}</p>
					</div>
				</instructions-overlay>
			`;
		}

		// Desktop navigation (previous)
		const navArrowPrevElement = document.createElement('div');
		sectionsContainer.appendChild(navArrowPrevElement);
		navArrowPrevElement.outerHTML = `
			<div class="carousel-nav-arrow-wrapper prev d-flex flex-column align-self-center" style="margin-left: 10rem;">
				<div class="carousel-nav-arrow prev rotate-180 cursor-pointer"
					:class="{ 'opacity-25': isAtFirstSection() }"
					@click="action_previous({})">
				</div>
			</div>
		`;

		// Iterate over all sections
		let sectionIndex = 0;
		container.childNodes.forEach((htmlElement) => {
			if (htmlElement.nodeName !== 'SECTION') return;
			const section = htmlElement as HTMLDivElement;

			// Section div
			const sectionDiv = document.createElement('div');
			sectionDiv.id = `section_${sectionIndex}`;
			sectionDiv.classList.add('section', 'd-flex', 'flex-column', 'flex-grow-1');
			sectionDiv.setAttribute('v-show', `isSectionVisible(${sectionIndex})`);
			sectionDiv.setAttribute('v-bind:class', `{ hidden: !isSectionVisible(${sectionIndex}) }`);

			const name = section.getAttribute('name');
			if (name) {
				sectionDiv.setAttribute('name', name);
			}

			// Section card
			const sectionCardDiv = document.createElement('div');
			sectionCardDiv.classList.add('card', 'container', 'eliza-carousel-item');
			if (section.hasAttribute('grey')) {
				sectionCardDiv.classList.add('bg-c-grey-bright');
			}
			sectionDiv.appendChild(sectionCardDiv);

			// Card content
			const cardContentDiv = document.createElement('div');
			cardContentDiv.classList.add('card-content');
			cardContentDiv.innerHTML = formatSectionContent(section.innerHTML, sectionIndex, worksheet, instanceId);
			sectionCardDiv.appendChild(cardContentDiv);

			// Card navigation
			const cardNavigationDiv = document.createElement('div');
			sectionCardDiv.appendChild(cardNavigationDiv);
			const nextText = store.getters.getTranslation(TranslationKey.exercies_navigateNext);
			const previousText = store.getters.getTranslation(TranslationKey.exercies_navigatePrevious);
			cardNavigationDiv.outerHTML = `
				<div class="carousel-card-navigation">
					<div v-if="!isAtFirstSection()" class="carousel-card-navigation-link prev" @click="action_previous({})">
						<img src="icons/arrowRightBlack.svg" class="icon rotate-180 filter-bluegreen-dark mr-2" />
						<span>${previousText}</span>
					</div>
					<div v-if="!isAtLastSection()" class="carousel-card-navigation-link next" @click="action_next({})">
						<span>${nextText}</span>
						<img src="icons/arrowRightBlack.svg" class="icon filter-bluegreen-dark ml-2" />
					</div>
				</div>
			`;

			const transition = document.createElement('transition');
			transition.setAttribute('name', 'fade');
			transition.appendChild(sectionDiv);

			sectionsContainer.appendChild(transition);
			++sectionIndex;
		});

		// Desktop navigation (next)
		const navArrowNextElement = document.createElement('div');
		sectionsContainer.appendChild(navArrowNextElement);
		navArrowNextElement.outerHTML = `
			<div class="carousel-nav-arrow-wrapper next d-flex flex-column align-self-center" style="margin-right: 10rem;">
				<div class="carousel-nav-arrow next cursor-pointer"
					:class="{ 'opacity-25': isAtLastSection() }"
					@click="action_next({})">
				</div>
			</div>
		`;

		returnStr += sectionsContainer.outerHTML;
	} else { // key-exercise and progress-key-exercise
		// Set h1:s and sections
		let sectionIndex = 0;
		const defaultSectionViewIndex = 0;
		let currentSectionViewIndex = 1;
		let sectionTitle = '';
		container.childNodes.forEach(el => {
			if (el.nodeName === 'H1') {
				sectionTitle = el.textContent || '';
			} else if (el.nodeName === 'SECTION') {
				const sectionEl = el as HTMLDivElement;

				const name = sectionEl.getAttribute('name');
				const nameAttribute = name ? `name="${name}"` : '';

				sectionTitle = sectionEl.getAttribute('title') || sectionTitle || '';

				// Section view index
				const sectionViewIndex = sectionEl.hasAttribute('separate-view') ? currentSectionViewIndex++ : defaultSectionViewIndex;

				const cardClassList = ['card', 'container', 'position-relative'];
				if (sectionEl.hasAttribute('grey')) {
					cardClassList.push('bg-c-grey-bright');
				}

				returnStr += /*html*/`
					<div id="section_${sectionIndex}" ${nameAttribute} class="section d-flex flex-column" v-show="isSectionVisible(${sectionIndex}, ${sectionViewIndex})" :class="{ 'covered-by-overlay': !isSectionEnabled(${sectionIndex}), hidden: !isSectionVisible(${sectionIndex}, ${sectionViewIndex}) }" data-view-index="${sectionViewIndex}">
						<section-header :index="${sectionIndex}" :editable="${isSectionEditable(sectionEl)}" :editable-no-toggle="${isSectionEditableNoToggle(sectionEl)}">${sectionTitle}</section-header>
						<div class="${cardClassList.join(' ')}">
							<div class="card-content stretch-height">
								${formatSectionContent(sectionEl.innerHTML, sectionIndex, worksheet, instanceId)}
							</div>
							<section-footer-menu :index="${sectionIndex}"></section-footer-menu>
							<section-edit-overlay :index="${sectionIndex}"></section-edit-overlay>
						</div>
					</div>`;

				sectionIndex++;
			} else if (el.nodeName === 'DIV') {
				const divEl = el as HTMLDivElement;
				if (divEl.classList.contains('overlay')) {
					returnStr += divEl.outerHTML;
				}
			}
		});
	}

	return returnStr;
}

function formatSectionContent(content: string, sectionIndex: number, worksheet: WorksheetDetails, instanceId: string): string {
	let returnStr = '';

	// We need a container to be able to query the DOM in it
	const container = document.createElement('div');

	// container.innerHTML = parseMarkdown(rawContainer);
	container.innerHTML = content;

	// Set up buttons with classes and actions
	const buttons = container.querySelectorAll('button');
	for (let i = 0; buttons.length !== i; i++) {
		const btn = buttons[i];
		btn.classList.add('btn', 'btn-block');

		if (!btn.classList.contains('btn-secondary')) {
			btn.classList.add('btn-primary');
		}

		const data = btn.dataset || {};
		data.sectionIndex = String(sectionIndex);

		// Bind the actions to an actual method call in the component
		if (data.action) {
			btn.setAttribute('v-on:click', `action('${data.action}', '${JSON.stringify(data)}')`);
		}
	}

	/**
	 * Formatting problemsolving
	 */
	// Remove wrapping <p> around problemsolving-tags
	// and add formData prop
	container.innerHTML = container.innerHTML
		.replace(/\<p\>\<problemsolving/g, '<problemsolving')
		.replace(/\<\/p\>\<\/problemsolving\>/g, '</problemsolving>');

	// If text and img-tags are present at the same time in a p
	// set a class on the img-tag since this is not selectable with css-selectors
	const paragraphs = container.querySelectorAll('p');
	for (let i = 0; paragraphs.length !== i; i++) {
		const paragraph = paragraphs[i];
		let foundText = false;
		for (let i2 = 0; paragraph.childNodes.length !== i2; i2++) {
			const childNode = paragraph.childNodes[i2];
			// @ts-ignore
			if (childNode.nodeName === '#text' && childNode.data.trim() !== '') {
				foundText = true;
			}
		}

		// Only set special class attributes if there is a single image in the paragraph
		const imgs = paragraph.querySelectorAll('img');
		if (imgs.length === 1) {
			const img = imgs[0] as HTMLImageElement;
			if (foundText) {
				img.classList.add('with-text');
			} else {
				img.classList.add('without-text');
			}
		}
	}

	// Handle user inputs
	for (const element of container.querySelectorAll('input, textarea, select, rate, checkbox, yes-no, multi-select')) {
		const inputElement = element as HTMLElement;

		// Get data set
		const data = inputElement.dataset || {};
		data.sectionIndex = String(sectionIndex);

		// Get name
		const name = getName(inputElement);

		// Check if input is linked
		if (data.fromNamespace && (inputElement.nodeName === 'TEXTAREA' || inputElement.nodeName === 'INPUT')) {
			let specificAttributesStr = inputElement.nodeName === 'TEXTAREA' ? `textarea-rows=${inputElement.getAttribute('rows')}` : '';

			const linked = document.createElement('linked-input');
			inputElement.replaceWith(linked);
			linked.outerHTML = `
				<linked-input node-name="${inputElement.nodeName}" name="${name}" namespace="${data.fromNamespace}" ${specificAttributesStr}></linked-input>
			`;
		}

		// Bind actions on input elements
		if (data.enterAction) {
			inputElement.setAttribute('v-on:keypress.enter', `action('${data.enterAction}','${JSON.stringify(data)}')`);
		}

		// Bind forms to formdata
		if (name) {
			inputElement.id = name;
			inputElement.setAttribute('v-bind:class', `{ 'invalid-input': formDataInvalid['${name}'] === 'NoValue' }`);
			inputElement.setAttribute('v-bind:value', 'formData[\'' + name + '\']');

			if (isNativeInput(inputElement)) {
				const onInstanceNameInputStr = Object.keys(data).includes('instanceName') ? '; onInstanceNameInput($event.target.value)' : '';

				inputElement.setAttribute('v-on:input', `onFormDataInput('${name}', $event.target.value)${onInstanceNameInputStr}`);
			} else {
				inputElement.setAttribute('v-on:input', `value => onFormDataInput('${name}', value)`);
			}
		}
	}

	// Links
	for (const link of container.querySelectorAll('a')) {
		// Open in new tab/window
		link.setAttribute('target', '_blank');
	}

	for (const element of container.querySelectorAll('div.bubble')) {
		if (!element) continue;

		const bubbleDivElement = element as HTMLDivElement;
		const bubbleElement = document.createElement('bubble')

		// Set id, generate one if no one is specified
		bubbleElement.id = bubbleDivElement.id || `id_${uuid.v4()}`;
		bubbleElement.setAttribute('key', bubbleElement.id);

		if (bubbleDivElement.classList.contains('collapsable')) {
			bubbleElement.setAttribute('collapsable', '');
		}

		let topText: string = '';
		bubbleDivElement.childNodes.forEach(bubbleChildNode => {
			if (!topText && bubbleChildNode.nodeType === 1) {
				const topTextNode = bubbleChildNode as HTMLElement;
				topText = topTextNode.innerHTML;

				// Remove top-text element so that it doesn't end up in a page if no pages are specified in div
				if (topTextNode.parentNode) {
					topTextNode.parentNode.removeChild(topTextNode);
				}
			}
		});
		bubbleElement.setAttribute('top-text', topText);

		// Always create atleast one bubble-page
		if (!bubbleDivElement.querySelectorAll('div.bubble-page').length) {
			bubbleDivElement.innerHTML = `<div class="bubble-page">${bubbleDivElement.innerHTML}</div>`
		}

		// Create all bubble-pages
		bubbleDivElement.querySelectorAll('div.bubble-page').forEach((el, pageIndex) => {
			const pageDiv = el as HTMLDivElement;
			const pageElement = document.createElement('bubble-page');
			pageElement.setAttribute('slot', `bubblePageSlot-${pageIndex}`);

			// Set top-image if specified
			if (pageDiv.dataset && pageDiv.dataset.topImage) {
				pageElement.setAttribute('top-image', pageDiv.dataset.topImage);
			}

			// Set page content
			let pageHtml: string = '';
			pageDiv.childNodes.forEach(pageChildNode => {
				// Only care about HTML nodes (text should have been converted by marked)
				if (pageChildNode.nodeType !== 1) return;

				const pageContentNode = pageChildNode as HTMLElement;

				if (pageContentNode.nodeName === 'P') {
					pageHtml += pageContentNode.outerHTML;
				} else if (pageContentNode.nodeName === 'DIV' && pageContentNode.classList.contains('bubble-page-link')) {
					const pageLinkWrapper = document.createElement('div');
					pageLinkWrapper.classList.add('d-flex', 'justify-content-center', 'mt-2');

					const pageLinkEl = document.createElement('bubble-page-link');
					pageLinkEl.setAttribute('bubble-id', bubbleElement.id);

					// Set link target page
					if (pageContentNode.dataset && pageContentNode.dataset.page) {
						pageLinkEl.setAttribute('page', pageContentNode.dataset.page);
					}

					pageLinkEl.innerHTML = pageContentNode.innerHTML;
					pageLinkWrapper.appendChild(pageLinkEl)
					pageHtml += pageLinkWrapper.outerHTML;
				} else {
					pageHtml += pageContentNode.outerHTML;
				}
			});
			pageElement.innerHTML = pageHtml;

			bubbleElement.appendChild(pageElement);
		});

		bubbleDivElement.outerHTML = bubbleElement.outerHTML;
	}

	// Set span texts
	const texts = container.querySelectorAll('div.input-data');
	for (let i = 0; texts.length !== i; i++) {
		const text = texts[i] as HTMLSpanElement;
		if (text.dataset.formname) {
			text.innerHTML = /*html*/`<span style="font-style: italic;">{{ formData['${text.dataset.formname}'] }}</span>`;
		}
	}

	// Fix standard drinks tables
	const standardDrinksTables = container.querySelectorAll('div.alcohol-standard-drinks table');
	for (const el of standardDrinksTables) {
		const table = el as HTMLTableElement;

		customizeStandardDrinksTable(table);
	}

	// Fix multi-selects
	for (const msEl of container.querySelectorAll('multi-select')) {
		const options = [];

		for (const optionEl of msEl.querySelectorAll('option')) {
			const option = optionEl.innerHTML.replace('<p>', '').replace('</p>', '').replace(/\n/g, '');
			options.push(`"${option.trim()}"`);

			msEl.removeChild(optionEl);
		}

		msEl.setAttribute('options', `[${options.join(',')}]`);
	}

	// Link dataview and cases
	for (const dataviewEl of container.querySelectorAll('dataview')) {
		const dataview = dataviewEl as HTMLElement;

		// Generate id
		dataview.id = dataview.id || `id_${uuid.v4()}`;

		// set dataview-id for each case element
		const cases = dataview.querySelectorAll('case');
		for (const caseEl of cases) {
			const caseElement = caseEl as HTMLElement;
			caseElement.setAttribute('dataview-id', dataview.id);
		}
	}

	// Handle inputs
	for (const inputEl of container.querySelectorAll('input')) {
		const node = inputEl as HTMLElement;
		const typeAttr = node.attributes.getNamedItem('type');

		if (typeAttr && typeAttr.nodeValue === 'range') {
			const rangeNameAttr = node.attributes.getNamedItem('name');
			const rangeMinAttr = node.attributes.getNamedItem('min');
			const rangeMaxAttr = node.attributes.getNamedItem('max');

			let rangeName;
			let rangeMin = '0';
			let rangeMax = '10';

			let rangeElStr = '';

			if (rangeNameAttr === null) {
				rangeElStr += 'alert(\'Missing name on an input range\')';
				continue;
			} else {
				rangeName = rangeNameAttr.nodeValue;
			}

			if (rangeMinAttr !== null) {
				rangeMin = rangeMinAttr.nodeValue || '0';
			}
			if (rangeMaxAttr !== null) {
				rangeMax = rangeMaxAttr.nodeValue || '10';
			}

			rangeElStr += /*html*/`<range
					name="${rangeName}"
					min="${rangeMin}"
					max="${rangeMax}"
					:init-value="formData['${rangeName}']"
					:form-data="formData"></range>`;

			node.outerHTML = rangeElStr;
		}
	}

	// Get all elements and set them to the return string
	container.childNodes.forEach(childNode => {
		// Only care about HTML nodes, text nodes here will only be newlines and other whitespaces
		if (childNode.nodeType !== 1) {
			return;
		}

		const node = childNode as HTMLElement;

		if ([
			'PROBLEM-SOLVING',
			'PROBLEM-SOLVING-LIST',
			'SLEEP-WINDOW-ESTIMATE',
			'SLEEP-WINDOW-CONFIGURATION',
			'SLEEP-WINDOW-LIST',
			'SLEEP-WINDOW-REGISTER',
			'EXPOSURE-PICK-SITUATIONS',
			'EXPOSURE-LIST',
			'ALCOHOL-CONFIGURATION',
			'ALCOHOL-GOAL',
			'ALCOHOL-LIST',
			'ALCOHOL-REGISTER',
			'JOURNAL'
		].includes(node.nodeName)) {
			node.setAttribute('namespace', worksheet.namespace);
			node.setAttribute('instance-id', instanceId);
			node.setAttribute('section-index', String(sectionIndex));

			// Generate ID if not already specified
			node.id = node.id || `id_${uuid.v4()}`;

			// Find all buttons and info alert and inject them as named slots
			for (const element of node.querySelectorAll('button, alert')) {
				const template = document.createElement('template');
				template.setAttribute(`v-slot:${element.id}`, '');

				template.innerHTML = element.outerHTML;

				node.appendChild(template);
				node.removeChild(element);
			}

			// Find all bubbles and inject them as attributes for problemsolving
			if (node.nodeName === 'PROBLEM-SOLVING') {
				for (const element of node.querySelectorAll('bubble')) {
					node.setAttribute(element.id, element.outerHTML);
					node.removeChild(element);
				}
			}

			// Special parsing for Exposure
			if (node.nodeName === 'EXPOSURE-PICK-SITUATIONS') {
				const situations = parseSituations(node);
				node.setAttribute('exercise-situations', JSON.stringify(situations));
			}

			// Special parsing for journal
			if (node.nodeName === 'JOURNAL') {
				const entryTemplates = parseJournalEntryTemplates(node);
				node.setAttribute('entry-templates', JSON.stringify(entryTemplates));
			}

			returnStr += node.outerHTML;
		} else {
			// In all other cases, just add the content to the return string
			returnStr += node.outerHTML;
		}
	});

	return returnStr;
}


export {
	formatWorksheetText,
	formatSectionContent
};
