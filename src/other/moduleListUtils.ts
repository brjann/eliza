import { Module, WorksheetOverview, ProgressData } from '../models';

/**
 * Get formatted modules
 *
 * At the moment only unlocked is added
 *
 * @param modules The modules to be formatted
 * @param progressData Progress data to determine unlocked status
 */
export function getFormattedModules(modules: Module[], progressData: ProgressData): Module[] {
	// Set unlocked status on worksheets
	let previousWorksheet: string;
	modules.forEach((module, moduleIdx) => {
		module.worksheets.forEach((worksheet, wsIdx) => {

			// First worksheet in first module is always unlocked
			if (moduleIdx === 0 && wsIdx === 0) {
				worksheet.unlocked = true;
			}

			// If the previous worksheet is complete in the progressData,
			// the current worksheet should also be unlocked here
			for (const moduleId of Object.keys(progressData.modules)) {
				const worksheets = progressData.modules[moduleId];

				if (worksheets.includes(previousWorksheet)) {
					worksheet.unlocked = true;
				}

				// Set to complete if it is in progress data
				if (worksheets.includes(worksheet.namespace)) {
					worksheet.completed = true;
				}
			}

			// If it haven't been unlocked or completed by now, it should not be
			if (worksheet.unlocked === undefined) {
				worksheet.unlocked = false;
			}

			if (worksheet.completed === undefined) {
				worksheet.completed = false;
			}

			previousWorksheet = worksheet.namespace;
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
				const iconName = tag.substring(5);
				if (ws.unlocked) {
					return 'icons/' + iconName + 'Color.svg';
				} else {
					return 'icons/' + iconName + 'Grey.svg';
				}
			}
		}
	}

	return 'icons/noIcon.svg';
}
