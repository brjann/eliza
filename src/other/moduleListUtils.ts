import { Module, WorksheetOverview, ModulesProgressData } from '../models';

/**
 * Get formatted modules
 *
 * At the moment only unlocked is added
 *
 * @param modules The modules to be formatted
 * @param progressData Progress data to determine unlocked status
 */
export function getFormattedModules(modules: Module[], progressData: ModulesProgressData): Module[] {
	let previousCarouselWs: WorksheetOverview;
	modules.forEach((module, moduleIdx) => {
		module.worksheets.forEach((worksheet, wsIdx) => {
			// Check if progress data exists
			const moduleData = progressData[module.id] || {};
			const namespaceData = moduleData[worksheet.namespace] || [];
			const worksheetData = namespaceData.find(worksheetData => {
				return worksheetData.worksheetId === worksheet.id;
			})

			// Check if any worksheet instance is complete and store instances on overview
			worksheet.instances = [];
			if (worksheetData && worksheetData.instances) {
				if (worksheetData.instances.some(instance => instance.complete)) {
					worksheet.unlocked = true;
					worksheet.completed = true;
				}

				worksheet.instances = worksheetData.instances;
			}

			// If previous carousel worksheet is completed, unlock this one
			if (previousCarouselWs && previousCarouselWs.completed) {
				worksheet.unlocked = true;
			}

			// First worksheet in first module is always unlocked
			if (moduleIdx === 0 && wsIdx === 0) {
				worksheet.unlocked = true;
			}

			// Check for the unlocked tag
			if (worksheet.tags.includes('unlocked')) {
				worksheet.unlocked = true;
			}

			// If it haven't been unlocked or completed by now, it should not be
			if (worksheet.unlocked === undefined) {
				worksheet.unlocked = false;
			}

			if (worksheet.completed === undefined) {
				worksheet.completed = false;
			}

			const isCarousel = worksheet.tags.some(tag =>
				tag.startsWith('type=') &&
				(tag.split('=')[1] === 'carousel'));

			if (isCarousel) {
				previousCarouselWs = worksheet;
			}
		});
	});

	return modules;
}

export function getGroupedWorksheets(mod: Module): WorksheetOverview {
	// Make sure all worksheets belongs to a group
	return mod.worksheets.reduce((acc: any, curr) => {
		const group = curr.tags.find(t => t.startsWith('group=')) || 'nogroup';

		if (!acc[group]) {
			acc[group] = [];
		}

		acc[group].push(curr);

		return acc;
	}, {});
}

// Set icon in a friendlier way
export function getIcon(ws: WorksheetOverview): string {
	if (Array.isArray(ws.tags)) {
		for (let i = 0; ws.tags.length !== i; i++) {
			const tag = ws.tags[i];
			if (tag.startsWith('icon=')) {
				const iconNameFromTag = tag.substring(5);
				const iconName = ws.unlocked ? iconNameFromTag : iconNameFromTag.replace(/\-.*$/, '-grey');

				return `icons/${iconName}.svg`;
			}
		}
	}

	return 'icons/noIcon.svg';
}
