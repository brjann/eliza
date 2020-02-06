import { ProblemSolvingSolution } from '../models/problemSolvingModels';

export function solutionHash(solution: ProblemSolvingSolution): string {
    // Not really a hash due to problems with getting builtins from node to work
    return solution.summary + solution.plan + solution.when;
}

export function reviewHash(solution: ProblemSolvingSolution): string {
    // Not really a hash due to problems with getting builtins from node to work
    return solution.reviewText + solution.reviewOptions.join();
}
