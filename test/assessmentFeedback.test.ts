import { expect } from 'chai';

import { AssessmentFeedback, AssessmentFeedbackMapping, AssessmentFeedbackResponse } from '../src/models';
import { assembleAssessmentFeedback, getRanked, getRankedRange, getRankedValueByKey, getRankedValuesByKey } from '../src/other/assessmentFeedback';

describe('AssessmentFeedback - assembleAssessmentFeedback', () => {
	it('combines mapping and response from API', () => {
		const mapping: AssessmentFeedbackMapping = {
			name: 'test',
			assessmentLabel: 'test-assessment',
			instrumentId: 'test-instrument',
			questions: [
				{ id: '1a', text: 'Question 1' },
				{ id: '2b', text: 'Question 2' },
			],
		};

		const apiResponse: AssessmentFeedbackResponse = {
			['test-assessment']: {
				['1']: {
					['test-instrument']: {
						'answers/sums': { sum: 10, 'femma': 5, 'fyra': 4 },
						'answers/items-by-name': {
							'2b': '4',
							'1a': '5',
						},
					},
				},
			},
		};

		const feedback = assembleAssessmentFeedback(mapping, apiResponse);

		expect(feedback.name).to.equal('test');
		expect(feedback.assessmentLabel).to.equal('test-assessment');
		expect(feedback.instrumentId).to.equal('test-instrument');
		expect(feedback.questions).to.have.lengthOf(2);
		expect(feedback.questions[0].id).to.equal('1a');
		expect(feedback.questions[0].text).to.equal('Question 1');
		expect(feedback.questions[0].answer).to.equal(5);
		expect(feedback.questions[1].id).to.equal('2b');
		expect(feedback.questions[1].text).to.equal('Question 2');
		expect(feedback.questions[1].answer).to.equal(4);
	});
});

describe('AssessmentFeedback - getRanked', () => {
	it('returns question with rank', () => {
		const feedbackResult: AssessmentFeedback = {
			name: 'test',
			assessmentLabel: 'test-assessment',
			assessmentIndex: '1',
			instrumentId: 'test-instrument',
			questions: [
				{ id: '3a', text: 'Question 3', answer: 5 },
				{ id: '1b', text: 'Question 1', answer: 2 },
				{ id: '2b', text: 'Question 2', answer: 4 },
			],
		};

		expect(getRanked(feedbackResult, 1)).to.deep.equal(
			{ id: '3a', text: 'Question 3', answer: 5 }
		);
		expect(getRanked(feedbackResult, 2)).to.deep.equal(
			{ id: '2b', text: 'Question 2', answer: 4 }
		);
		expect(getRanked(feedbackResult, 3)).to.deep.equal(
			{ id: '1b', text: 'Question 1', answer: 2 }
		);
	});

	it('returns rank sorted by question id if answers are the same', () => {
		const feedbackResult: AssessmentFeedback = {
			name: 'test',
			assessmentLabel: 'test-assessment',
			assessmentIndex: '1',
			instrumentId: 'test-instrument',
			questions: [
				{ id: '3a', text: 'Question 3', answer: 5 },
				{ id: '1b', text: 'Question 1', answer: 5 },
				{ id: '11a', text: 'Question 11', answer: 5 },
				{ id: '20a', text: 'Question 20', answer: 5 },
			],
		};

		expect(getRanked(feedbackResult, 1)).to.deep.equal(
			{ id: '1b', text: 'Question 1', answer: 5 }
		);
		expect(getRanked(feedbackResult, 2)).to.deep.equal(
			{ id: '3a', text: 'Question 3', answer: 5 }
		);
		expect(getRanked(feedbackResult, 3)).to.deep.equal(
			{ id: '11a', text: 'Question 11', answer: 5 }
		);
		expect(getRanked(feedbackResult, 4)).to.deep.equal(
			{ id: '20a', text: 'Question 20', answer: 5 }
		);
	});

	it('returns null for out of bounds rank', () => {
		const feedbackResult: AssessmentFeedback = {
			name: 'test',
			assessmentLabel: 'test-assessment',
			assessmentIndex: '1',
			instrumentId: 'test-instrument',
			questions: [
				{ id: '1a', text: 'Question 1', answer: 5 },
				{ id: '2b', text: 'Question 2', answer: 4 },
			],
		};

		expect(getRanked(feedbackResult, 0)).to.be.null;
		expect(getRanked(feedbackResult, 3)).to.be.null;
	});
});

describe('AssessmentFeedback - getRankedRange', () => {
	const feedbackResult: AssessmentFeedback = {
		name: 'test',
		assessmentLabel: 'test-assessment',
		assessmentIndex: '1',
		instrumentId: 'test-instrument',
		questions: [
			{ id: '3a', text: 'Question 3', answer: 5 },
			{ id: '1b', text: 'Question 1', answer: 2 },
			{ id: '2b', text: 'Question 2', answer: 4 },
		],
	};

	it('returns range within ranks', () => {
		expect(getRankedRange(feedbackResult, 1, 2)).to.deep.equal([
			{ id: '3a', text: 'Question 3', answer: 5 },
			{ id: '2b', text: 'Question 2', answer: 4 },
		]);
	});

	it('returns the whole range of ranks', () => {
		expect(getRankedRange(feedbackResult, 1, 3)).to.deep.equal([
			{ id: '3a', text: 'Question 3', answer: 5 },
			{ id: '2b', text: 'Question 2', answer: 4 },
			{ id: '1b', text: 'Question 1', answer: 2 },
		]);
	});

	it('returns single item', () => {
		expect(getRankedRange(feedbackResult, 2, 2)).to.deep.equal([
			{ id: '2b', text: 'Question 2', answer: 4 },
		]);
	});

	it('returns null on bad ranges', () => {
		expect(getRankedRange(feedbackResult, 3, 2)).to.equal(null);
		expect(getRankedRange(feedbackResult, -1, 2)).to.equal(null);
		expect(getRankedRange(feedbackResult, 1, -1)).to.equal(null);
		expect(getRankedRange(feedbackResult, 1, 4)).to.equal(null);
	});
});

describe('AssessmentFeedback - getRankedValueByKey', () => {
	const feedbackResult: AssessmentFeedback = {
		name: 'test',
		assessmentLabel: 'test-assessment',
		assessmentIndex: '1',
		instrumentId: 'test-instrument',
		questions: [
			{ id: '3a', text: 'Question 3', answer: 5 },
			{ id: '1b', text: 'Question 1', answer: 2 },
			{ id: '2b', text: 'Question 2', answer: 4 },
		],
	};

	it('returns text', () => {
		expect(getRankedValueByKey(feedbackResult, 1, 'text')).to.equal('Question 3');
		expect(getRankedValueByKey(feedbackResult, 2, 'text')).to.equal('Question 2');
		expect(getRankedValueByKey(feedbackResult, 3, 'text')).to.equal('Question 1');
	});

	it('returns answer', () => {
		expect(getRankedValueByKey(feedbackResult, 1, 'answer')).to.equal('5');
		expect(getRankedValueByKey(feedbackResult, 2, 'answer')).to.equal('4');
		expect(getRankedValueByKey(feedbackResult, 3, 'answer')).to.equal('2');
	});
});

describe('AssessmentFeedback - getRankedValuesByKey', () => {
	const feedbackResult: AssessmentFeedback = {
		name: 'test',
		assessmentLabel: 'test-assessment',
		assessmentIndex: '1',
		instrumentId: 'test-instrument',
		questions: [
			{ id: '3a', text: 'Question 3', answer: 5 },
			{ id: '1b', text: 'Question 1', answer: 2 },
			{ id: '2b', text: 'Question 2', answer: 4 },
		],
	};

	it('returns text ranked range', () => {
		expect(getRankedValuesByKey(feedbackResult, 1, 2, 'text')).to.deep.equal(['Question 3', 'Question 2']);
	});

	it('returns answer ranked range', () => {
		expect(getRankedValuesByKey(feedbackResult, 1, 2, 'answer')).to.deep.equal(['5', '4']);
	});

	it('returns empty string for unkown kew', () => {
		expect(getRankedValuesByKey(feedbackResult, 1, 2, 'asdfa')).to.deep.equal(['', '']);
	});
});
