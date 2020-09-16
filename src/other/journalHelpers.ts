import { JournalEntryTemplate } from '../models/journalModels';
import { getName } from './utils';

function handleHideAndShow(entryElement: Element, hasEntryInputNameResult: string) {
    if (!hasEntryInputNameResult) {
        return;
    }

    for (const child of entryElement.querySelectorAll('[data-hide-on-no-entry]')) {
        if (child.nodeType !== 1) {
            continue;
        }

        const htmlChildNode = child as HTMLElement;
        const name = getName(htmlChildNode);

        // Ignore if it is the element that controls visibility
        if (name === hasEntryInputNameResult) {
            continue;
        }

        htmlChildNode.setAttribute('v-if', 'areTemplateElementsVisible');
    }
}

export function parseJournalEntryTemplates(htmlParentElement: HTMLElement): JournalEntryTemplate[] {
    // Go through sub-sections
    for (const subSection of htmlParentElement.querySelectorAll('sub-section')) {
        subSection.classList.add('entry-section', 'with-card-padding');
    }

    // Parse all journal entries
    const result: JournalEntryTemplate[] = [];

    for (const entryElement of htmlParentElement.querySelectorAll('journal-entry')) {
        // Get results headers
        const resultsHeader = entryElement.getAttribute('results-header') || '';

        // Get input that controlls if there is entry data or not
        const hasEntryInputName = entryElement.getAttribute('has-entry') || '';
        const hasNoEntryInputName = entryElement.getAttribute('has-no-entry') || '';
        const hasEntryInputNameResult = hasEntryInputName || hasNoEntryInputName;
        const hasEntryInputIsInverted = hasNoEntryInputName ? true : false;

        // Go through all children in journal-entry and add visibility control if we have
        // input that controls if there is entry data
        handleHideAndShow(entryElement, hasEntryInputNameResult)

        // Get input names
        const inputNames = [];
        for (const namedInput of entryElement.querySelectorAll('[name]:not([name=""])')) {
            const namedHtmlElement = namedInput as HTMLElement;
            const name = getName(namedHtmlElement);

            if (name) {
                inputNames.push(name);
            }
        }

        // Get template
        const template = entryElement.innerHTML;

        result.push({
            resultsHeader,
            hasEntryInputName: hasEntryInputNameResult,
            hasEntryInputIsInverted,
            template,
            inputNames,
        });

        // Remove journal-entry from dom
        htmlParentElement.removeChild(entryElement);
    }

    return result;
}
