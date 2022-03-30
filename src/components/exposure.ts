import { Exposure } from "../models/exposureModels";
import rate from './rate';
import counter from './counter';
import alert from './alert';

const template = `
    <div class="exposure-exposure solution" :class="{ expanded: isExpanded, 'is-editing': isEditing }">
        <div class="solution-inner-div justify-content-start no-select cursor-pointer" :class="{ done: exposure.isReviewed, 'selected': isPicked(exposure) }" @click="onSummaryClick">
            <div class="d-flex align-items-center">
                <img v-if="isEditing && !isPicked(exposure)" class="icon selected-icon unselected" src="icons/unselectedBlack.svg" alt="Ej vald"/>
                <img v-else-if="isEditing && isPicked(exposure)" class="icon selected-icon selected" src="icons/selectedBlack.svg" alt="Vald"/>
                <img v-else class="icon-expand" :class="{ 'rotate-180': isExpanded }" src="icons/downArrowActive.svg" alt="Expandera"/>
            </div>

            <span v-if="placeHolder" ref="inputRef" contenteditable @input="onInput" v-on:keypress.enter.prevent="onInputEnter" @click="onInputClick" @blur="onInputBlur" class="solution-summary py-2 px-4">{{placeHolder}}</span>
            <span v-else class="solution-summary py-2 px-4">{{ exposure.description }}</span>

            <span class="solution-summary-icons ml-auto">
                <span v-if="exposure.isReviewed" class="solution-summary-icon">
                    <img class="icon-solution" src="icons/checkWhite.svg" alt="Utvärderad!"/>
                </span>
                <span v-else-if="exposure.isPlanned" class="solution-summary-icon">
                    <img class="icon-solution" src="icons/clockActive.svg" alt="Planerad!"/>
                </span>
            </span>
        </div>

        <div class="solution-content mt-3" v-if="isExpanded && !isEditing">
            <div v-if="showPlannedAlert" class="overlay section-edit-overlay"></div>

            <div class="plan-div">
                <!-- Plan -->
                <label>
                    <p>{{ labelPlan }}</p>
                </label>
                <textarea rows="3" :placeholder="labelPlanInput" v-model="exposure.plan"></textarea>

                <!-- Resistance -->
                <label>
                    <p>{{ labelPlanResistance }}</p>
                </label>
                <rate class="mt-2"
                    v-model="exposure.planResistance"
                    :min="resistanceMin"
                    :max="resistanceMax"
                    :labelLow="labelResistanceLow"
                    :labelHigh="labelResistanceHigh"
                />

                <!-- Count -->
                <div v-if="exposure.isPlanned">
                    <label class="mt-3">
                        <p>{{ labelCount }}</p>
                    </label>
                    <counter v-model="exposure.count" :min="0" horizontal/>
                </div>

                <div v-if="hasPlanChanged || showReviewButton" class="mt-5">
                    <!-- Save button -->
                    <button v-if="hasPlanChanged" class="btn btn-block btn-primary" @click="onSaveButtonClick">{{ labelSaveButton }}</button>

                    <!-- Review button -->
                    <button v-if="showReviewButton" class="btn btn-block btn-primary" @click="onReviewButtonClick">{{ labelReviewButton }}</button>
                </div>
            </div>

            <!-- Planned alert box -->
            <alert v-if="showPlannedAlert" :title="labelPlannedTitle" class="p-5 popup-style not-covered-by-overlay">
                <p>{{ labelPlannedText }}</p>
                <button class="btn btn-block btn-primary" @click="onPlannedAlertButtonClick">{{ labelPlannedButton }}</button>
            </alert>

            <!-- Review -->
            <div v-if="showReview || exposure.isReviewed" class="review-div">
                <!-- <div class="position-relative" v-if="showReview && !exposure.isReviewed">
                    <img class="icon-solution icon-review-close" src="icons/close-thin.svg" @click="showReview = false"/>
                </div> -->

                <div class="inner-review-div">
                    <div>
                        <label class="pr-5">
                            <p>{{ labelReviewTitle }}</p>
                        </label>
                    </div>

                    <label class="pr-5">
                        <p>{{ labelReviewSummary }}</p>
                    </label>
                    <textarea rows="3" :placeholder="labelReviewSummaryInput" v-model="exposure.reviewSummary"></textarea>

                    <label>
                        <p>{{ labelReviewResistance }}</p>
                    </label>
                    <rate class="mt-2"
                        v-model="exposure.reviewResistance"
                        :min="resistanceMin"
                        :max="resistanceMax"
                        :labelLow="labelResistanceLow"
                        :labelHigh="labelResistanceHigh"
                    />

                    <button v-if="hasReviewChanged" class="btn btn-block btn-primary mt-5" @click="onSaveReviewButtonClick">{{ labelSaveButton }}</button>
                </div>
            </div>
        </div>
    </div>
`;

function hashPlan(exposure: Exposure): string {
    const plan = exposure.plan || '';
    const planResistance = exposure.planResistance === undefined ? '' : String(exposure.planResistance);
    const count = exposure.count;

    return `${plan}${planResistance}${count}`;
}

function hashReview(exposure: Exposure): string {
    const summary = exposure.reviewSummary || '';
    const resistance = exposure.reviewResistance === undefined ? '' : exposure.reviewResistance;

    return `${summary}${resistance}`;
}

type Data = {
    isExpanded: boolean,
    // showReview: boolean,
    showPlannedAlert: boolean,
    planHash: string,
    reviewHash: string,
};

export default {
    props: {
        exposure: {
            type: Object as () => Exposure,
        },
        isEditing: {
            type: Boolean,
            default: false,
        },
        labelPlan: {
            type: String,
            default: 'Välj när och hur du ska göra:'
        },
        labelPlanInput: {
            type: String,
            default: 'Skriv här'
        },
        labelPlanResistance: {
            type: String,
            default: 'Hur mycket motstånd känner du?'
        },
        labelResistanceLow: {
            type: String,
            default: 'Lite'
        },
        labelResistanceHigh: {
            type: String,
            default: 'Mycket'
        },
        labelCount: {
            type: String,
            default: 'Hur många gånger har du gjort det?'
        },
        labelSaveButton: {
            type: String,
            default: 'Spara'
        },
        labelReviewButton: {
            type: String,
            default: 'Utvärdera'
        },
        labelReviewSummary: {
            type: String,
            default: 'Hur jobbigt var det?'
        },
        labelReviewSummaryInput: {
            type: String,
            default: 'Skriv här'
        },
        labelReviewResistance: {
            type: String,
            default: 'Hur mycket motstånd kände du?'
        },
        labelReviewTitle: {
            type: String,
            default: 'Utvärdera'
        },
        labelPlannedTitle: {
            type: String,
            default: 'Nu är din exponering planerad!'
        },
        labelPlannedText: {
            type: String,
            default: 'När du är klar med det du ska göra - kom tillbaka hit för att utvärdera!'
        },
        labelPlannedButton: {
            type: String,
            default: 'Stäng exponering'
        },
        placeHolder: {
            type: String,
            default: ''
        },
        resistanceMin: {
            type: String,
            default: '0'
        },
        resistanceMax: {
            type: String,
            default: '5'
        },
    },
    template,
    data: (): Data => {
        return {
            isExpanded: false,
            showPlannedAlert: false,
            planHash: '',
            reviewHash: '',
        }
    },
    created() {
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        onSummaryClick() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (thatAny.isEditing && thatAny.placeHolder) {
                if (thatAny.$refs.inputRef.innerText === thatAny.placeHolder) {
                    thatAny.$refs.inputRef.innerText = '';
                }

                thatAny.$refs.inputRef.focus();
            } else if (thatAny.isEditing) {
                thatAny.exposure.isPicked = !thatAny.exposure.isPicked;
            } else {
                that.isExpanded = !that.isExpanded;
            }

            this.updateHashes();
        },
        onSaveButtonClick() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            const exposure: Exposure = thatAny.exposure;
            const wasPlanned = exposure.isPlanned;
            exposure.isPlanned = !!exposure.plan && !!exposure.plan.trim() && exposure.planResistance !== undefined;

            // If the exposure is planned (not edited)
            if (!wasPlanned && exposure.isPlanned) {
                that.showPlannedAlert = true;
            }

            this.updateHashes();

            thatAny.$emit('save');
        },
        onReviewButtonClick() {
            // const that = this as unknown as Data;

            // that.showReview = true;
        },
        onSaveReviewButtonClick() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            const exposure: Exposure = thatAny.exposure;
            exposure.isReviewed =
                (
                    !!exposure.reviewSummary
                    && !!exposure.reviewSummary.trim()
                )
                || exposure.reviewResistance !== undefined;

            this.updateHashes();
            that.isExpanded = false;

            thatAny.$emit('save');
        },
        onPlannedAlertButtonClick() {
            const that = this as unknown as Data;

            that.showPlannedAlert = false;

            that.isExpanded = false;
        },
        updateHashes() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            that.planHash = hashPlan(thatAny.exposure)
            that.reviewHash = hashReview(thatAny.exposure)
        },
        isPicked(exposure: Exposure): boolean {
            const thatAny = this as any;

            if (thatAny.placeHolder) {
                return !!exposure.description;
            } else {
                return exposure.isPicked;
            }
        },
        onInput(event: any) {
            const thatAny = this as any;

            thatAny.exposure.description = event.target.innerText || '';

            // Handle wierd behaviour in Safari where \n is inserted when string should be empty
            if (thatAny.exposure.description.length === 1 && thatAny.exposure.description.charCodeAt(0) === 10) {
                thatAny.exposure.description = '';
            }

            if (thatAny.exposure.description) {
                thatAny.exposure.isPicked = true;
            } else {
                thatAny.exposure.isPicked = false;
            }
        },
        onInputClick(event: any) {
            const thatAny = this as any;

            if (event.target.innerText === thatAny.placeHolder) {
                event.target.innerText = '';
            }

            thatAny.$refs.inputRef.focus();
        },
        onInputBlur(event: any) {
            const thatAny = this as any;
            if (!event.target.innerText || !event.target.innerText.trim()) {
                event.target.innerText = thatAny.placeHolder;
            }
        },
        onInputEnter() {
            const thatAny = this as any;

            thatAny.$emit('next');
        },
    },
    computed: {
        hasPlanChanged(): boolean {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const currentHash = hashPlan(thatAny.exposure);

            return currentHash !== that.planHash;
        },
        hasReviewChanged(): boolean {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const currentHash = hashReview(thatAny.exposure);

            return currentHash !== that.reviewHash;
        },
        showReviewButton(): boolean {
            // Note: Review button is no longer used but keep it here in case that changes

            // const that = this as unknown as Data;
            // const thatAny = this as any;
            // const exposure: Exposure = thatAny.exposure;

            // return exposure.isPlanned && !exposure.isReviewed && !that.showReview;
            return false;
        },
        showReview(): boolean {
            const thatAny = this as any;
            const exposure: Exposure = thatAny.exposure;

            return exposure.isPlanned;
        }
    },
    components: {
        rate,
        counter,
        alert,
    },
};
