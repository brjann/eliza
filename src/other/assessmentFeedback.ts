import { AssessmentFeedback, AssessmentFeedbackMapping, AssessmentFeedbackQuestion, AssessmentFeedbackResponse } from "../models";

export function assembleAssessmentFeedback(
    mapping: AssessmentFeedbackMapping,
    apiResponse: AssessmentFeedbackResponse): AssessmentFeedback {
    const { assessmentLabel, instrumentId } = mapping;
    const assessmentIndex = mapping.assessmentIndex ?? '1';

    const questions: AssessmentFeedbackQuestion[] = [];

    console.log(`Assembling assessment feedback for assessment: ${assessmentLabel}, instrument: ${instrumentId}`);
    console.log(`Mapping:`, mapping);
    console.log(`API Response:`, apiResponse);

    for (const questionMapping of mapping.questions) {
        const { id, text } = questionMapping;
        const answer = apiResponse[assessmentLabel]?.[assessmentIndex]?.[instrumentId]?.["answers/items-by-name"]?.[id] ?? '';
        if (!answer) {
            console.log(`No answer found for question id: ${id} in assessment: ${assessmentLabel}, instrument: ${instrumentId}`);
            continue;
        }

        const asInt = parseInt(answer);
        if (isNaN(asInt)) {
            console.log(`Could not convert instrument question answer to int, id: ${id} in assessment: ${assessmentLabel}, instrument: ${instrumentId}, answer: ${answer}`);
            continue;
        }

        let question: AssessmentFeedbackQuestion = {
            id,
            text,
            answer: asInt,
        }

        // Set dynamic properties from mapping
        for (const key in questionMapping) {
            question[key] = questionMapping[key];
        }

        questions.push(question);
    }

    const feedback: AssessmentFeedback = {
        name: mapping.name,
        assessmentLabel,
        assessmentIndex,
        instrumentId,
        questions,
    };

    return feedback;
}

function questionIdToNumber(id: string): number {
    const match = id.match(/(\d+)/);
    if (match) {
        return parseInt(match[0]);
    }
    return 0;
}

export function getRanked(feedback: AssessmentFeedback, rank: number): AssessmentFeedbackQuestion | null {
    const ranked = [...feedback.questions]
        .sort((a, b) => {
            // first sort by answer
            const diff = b.answer - a.answer
            if (diff !== 0) {
                return diff;
            }

            // if answers are equal, sort by question id
            const aIdNum = questionIdToNumber(a.id);
            const bIdNum = questionIdToNumber(b.id);
            return aIdNum - bIdNum;
        });

    if (rank < 1 || rank > ranked.length) {
        return null;
    }

    return ranked[rank - 1];
}

export function getRankedValueByKey(feedback: AssessmentFeedback, rank: number, key: keyof AssessmentFeedbackQuestion): string {
    const rankedQuestion = getRanked(feedback, rank);
    if (!rankedQuestion) {
        console.warn(`No ranked question found for rank: ${rank}`);
        return '';
    }

    if (!Object.prototype.hasOwnProperty.call(rankedQuestion, key)) {
        console.warn(`Key "${key}" does not exist on ranked question`, rankedQuestion);
        return '';
    }

    return String(rankedQuestion[key] ?? '');
}

