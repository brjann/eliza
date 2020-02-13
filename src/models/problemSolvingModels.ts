export type ProblemSolvingFooterMenuItemId = string | number;

export type ProblemSolvingFooterMenuItem = {
	id: ProblemSolvingFooterMenuItemId,
	displayText: string,
	displayIcon: string,
};

export type ProblemSolvingContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type ProblemSolvingSolutionVolatileData = {
	show: boolean,
	showReview: boolean,
	showWhen: boolean,
	whenInDays: string,
	solutionHash: string,
    reviewHash: string,
    prosHash: string,
    consHash: string,
	invalidPlan: boolean,
    invalidWhen: boolean,
    editSelected: boolean,
};

export type ProblemSolvingSolution = {
    id: string,
    summary: string,
    plan: string,
    when: string,
    planned: boolean,
    reviewText: string,
    reviewOptions: string[],
    pros: string,
    cons: string,
    picked: boolean,
    deletedFromList: boolean,
    volatileData: ProblemSolvingSolutionVolatileData,
};

export type ProblemSolvingState = {
    solutions: ProblemSolvingSolution[],
};
