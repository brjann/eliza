import { ExposureSituation, Exposure } from '../models/exposureModels';

export function parseSituations(htmlParentElement: HTMLElement): ExposureSituation[] {
    const result: ExposureSituation[] = [];

    for (const situationElement of htmlParentElement.querySelectorAll('situation')) {
        const situationDescription = situationElement.getAttribute('description');

        if (!situationDescription) continue;

        const exposures: Exposure[] = [];
        for (const exposureElement of situationElement.querySelectorAll('exposure')) {
            const exposureHtmlElement = exposureElement as HTMLElement;
            if (!exposureHtmlElement.innerText) continue;

            // Remove newlines
            const exposureDescription = exposureHtmlElement.innerText.replace(/\n/g, '');
            if (!exposureDescription) continue;

            exposures.push({
                description: exposureDescription,
                isPicked: false,
                isPlanned: false,
                count: 0,
                isReviewed: false,
            })
        }

        result.push({
            description: situationDescription,
            exposures,
        })
    }

    return result;
}
