//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import { ExposureSituation } from '../models/exposureModels';
import progressBar from './progressBar';
import { hasLoadedPopup } from './popup';

const answerDelayMs = 500;

const template = `
    <div class="exposure exposure-pick-situations">
        <progress-bar :value="currentIndex" :count="availableSituations.length" v-show="!isCustomSituationVisible" />

        <!-- Situations -->
        <div class="questions" v-for="(situation, index) in availableSituations" v-show="currentIndex === index && !isCustomSituationVisible">
            <div class="description px-4">
                {{ situation.description }}
            </div>

            <div class="mt-auto">
                <div v-if="isInProgress(situation)" class="situation-in-progress mt-5">
                    <span>{{ labelSituationInProgress }}</span>
                </div>

                <div class="buttons d-flex mt-5">
                    <div class="position-relative d-flex justify-content-center mr-4 w-50">
                        <button class="btn btn-block btn-primary mb-0" @click="answer(situation, false)" :class="{ 'picked-failure': isNotPicked(situation), 'disabled': isPicked(situation) && isInProgress(situation) }">{{ labelDisagreeButton }}</button>
                        <div class="icon-wrapper" :class="{ picked: isNotPicked(situation) }"><img class="icon failure" src="icons/failureBlack.svg" /></div>
                    </div>

                    <div class="position-relative d-flex justify-content-center w-50">
                        <button class="btn btn-block btn-primary mb-0" @click="answer(situation, true)" :class="{ 'picked-success': isPicked(situation) }">{{ labelAgreeButton }}</button>
                        <div class="icon-wrapper" :class="{ picked: isPicked(situation) }"><img class="icon success" src="icons/successBlack.svg" /></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Custom situation -->
        <div class="questions" v-if="isCustomSituationVisible">
            <div class="description px-4">
                <span
                    class="custom-description"
                    ref="customSituationRef"
                    contenteditable
                    @input="onCustomSituationInput"
                    v-on:keypress.enter.prevent=""
                    @focus="onCustomSituationInputFocus"
                    @blur="onCustomSituationInputBlur"
                    :class="{ placeholder: !customSituation.description }"
                >{{ labelCustomSituationPlaceholder }}</span>
            </div>

            <div class="buttons mt-auto d-flex justify-content-center">
                <div class="position-relative d-flex justify-content-around mt-5 w-100">
                    <button class="btn btn-block btn-primary" @click="answer(customSituation, true)" :class="{ 'picked-success': isPicked(customSituation) }">{{ labelSaveButton }}</button>
                    <div class="icon-wrapper" :class="{ picked: isPicked(customSituation) }"><img class="icon success" src="icons/successBlack.svg" /></div>
                </div>
            </div>
        </div>

        <!-- Done -->
        <div class="questions" v-show="(isDone() || currentIndex === availableSituations.length) && !isCustomSituationVisible">
            <div class="description px-4">
                {{ doneText() }}
            </div>

            <div class="buttons mt-auto">
                <div class="d-flex justify-content-around mt-5">
                    <button class="btn btn-block btn-primary" @click="reset()">{{ labelResetButton }}</button>
                </div>
            </div>
        </div>

        <!-- Prev/Next Navigation -->
        <div v-if="(!isDone() && !isCustomSituationVisible) || isCustomSituationVisible" class="navigation d-flex">
            <div v-if="hasPrevNav" class="d-flex align-items-center no-select cursor-pointer mr-auto" @click="prev">
                <div><img src="icons/arrowRightBlack.svg" class="icon rotate-180 filter-bluegreen-dark mr-2" /></div>
                <div class="prev">{{ labelPreviousQuestion }}</div>
            </div>
            <div v-if="hasNextNav" class="d-flex align-items-center no-select cursor-pointer ml-auto" @click="onNextClick">
                <div class="next mr-2">{{ labelNextQuestion }}</div>
                <div><img src="icons/arrowRightBlack.svg" class="icon filter-bluegreen-dark" /></div>
            </div>
        </div>

        <!-- Continue and custom situation button -->
        <div v-if="isDone() && !isCustomSituationVisible" class="continue-buttons">
            <slot v-if="hasSlot('exposure_pick_situations_button_continue')" name="exposure_pick_situations_button_continue"></slot>
            <button v-else class="btn btn-block btn-primary" @click="onDefaultContinueButton">{{ labelContinueButton }}</button>

            <button class="btn btn-block btn-secondary" @click="onCustomSituationButtonClick">{{ labelCustomSituationButton }}</button>
        </div>
    </div>
`;

type Data = {
    availableSituations: ExposureSituation[],
    currentIndex: number,
    answerInProgress: boolean,
    isCustomSituationVisible: boolean,
    customSituation: ExposureSituation,
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        exerciseSituations: String,
        labelAgreeButton: {
            type: String,
            default: 'Stämmer',
        },
        labelDisagreeButton: {
            type: String,
            default: 'Stämmer ej',
        },
        labelContinueButton: {
            type: String,
            default: 'Till situationer & exponeringar',
        },
        labelResetButton: {
            type: String,
            default: 'Till början',
        },
        labelSaveButton: {
            type: String,
            default: 'Spara',
        },
        labelDone: {
            type: String,
            default: 'Toppen, nu har du gått igenom alla situationer! Nu kan du börja jobba med exponeringar, eller kolla igenom alla situationer från början igen.',
        },
        labelNoSituationsPicked: {
            type: String,
            default: 'Du har inte valt några situationer. Gå igenom situationerna igen och välj en eller flera som närmast passar för dig.'
        },
        labelPreviousQuestion: {
            type: String,
            default: 'Tillbaka'
        },
        labelNextQuestion: {
            type: String,
            default: 'Nästa'
        },
        labelSituationInProgress: {
            type: String,
            default: 'Exponering påbörjad'
        },
        labelCustomSituationButton: {
            type: String,
            default: 'Skapa egen situation'
        },
        labelCustomSituationPlaceholder: {
            type: String,
            default: 'Skriv din text här'
        }
    },
    template,
    data: (): Data => {
        return {
            availableSituations: [],
            currentIndex: 0,
            answerInProgress: false,
            isCustomSituationVisible: false,
            customSituation: {
                description: '',
                exposures: []
            },
        }
    },
    created() {
        const thatAny = this as any;
        eventBus.$on('action_save', thatAny.onSave);
        eventBus.$on('exposureStoreLoaded', thatAny.onExposureStoreLoaded);
        eventBus.$on('action_exposure_create_custom_situation', thatAny.onCustomSituation);
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;
        eventBus.$off('action_save', thatAny.onSave);
        eventBus.$off('exposureStoreLoaded', thatAny.onExposureStoreLoaded);
        eventBus.$off('action_exposure_create_custom_situation', thatAny.onCustomSituation);
    },
    methods: {
        answer(situation: ExposureSituation, isCorrect: boolean) {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const currentSituation = situation;

            // Do nothing if answer is in progress (delay) or if
            // situations is progress (has exposures) and user tries do un-pick it
            if (that.answerInProgress || (!isCorrect && currentSituation.isPicked && this.isInProgress(currentSituation))) return;

            const delayMs = currentSituation.isPicked === isCorrect ? 0 : answerDelayMs;

            currentSituation.isPicked = isCorrect;

            thatAny.$forceUpdate();
            that.answerInProgress = true;

            setTimeout(() => {
                that.answerInProgress = false;

                // Handle custom situation being created
                if (situation === that.customSituation) {
                    const situationCopy = JSON.parse(JSON.stringify(situation));
                    that.availableSituations.push(situationCopy);
                    that.currentIndex = that.availableSituations.length;
                    this.resetCustomSituation();
                    that.isCustomSituationVisible = false;
                } else {
                    this.next();
                }

                if (this.isDone()) {
                    this.save();
                    eventBus.$emit('saved');
                }
            }, delayMs);
        },
        resetCustomSituation() {
            const that = this as unknown as Data;

            that.customSituation = Object.assign({
                description: '',
                exposures: [],
            });
        },
        onNextClick() {
            this.next();
            if (this.isDone()) {
                this.save();
                eventBus.$emit('saved');
            }
        },
        next() {
            const that = this as unknown as Data;

            that.currentIndex = Math.min(that.currentIndex + 1, that.availableSituations.length);
        },
        prev() {
            const that = this as unknown as Data;

            if (that.isCustomSituationVisible) {
                this.resetCustomSituation();
                that.isCustomSituationVisible = false;
            } else {
                that.currentIndex = Math.max(that.currentIndex - 1, 0);
            }
        },
        reset() {
            const that = this as unknown as Data;

            that.currentIndex = 0;
        },
        hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
        async onSave(data: any) {
            const thatAny = this as any;

            if (!data.sectionIndex || Number(data.sectionIndex) !== Number(thatAny.sectionIndex)) return;

            await this.save();
        },
        async save() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            thatAny.$store.commit('exposure/setSituations', that.availableSituations);
            await thatAny.$store.dispatch('exposure/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
        },
        onDefaultContinueButton() {
            const thatAny = this as any;

            eventBus.$emit('next', { sectionIndex: thatAny.sectionIndex });
            eventBus.$emit('action', 'save', { sectionIndex: thatAny.sectionIndex });
        },
        onCustomSituationButtonClick() {
            const thatAny = this as any;
            const popupId = 'exposure_custom_situation';

            if (hasLoadedPopup(popupId)) {
                eventBus.$emit('action', 'popup', { popupid: popupId, sectionIndex: thatAny.sectionIndex });
            } else {
                this.showCustomSituation();
            }
        },
        showCustomSituation() {
            const that = this as unknown as Data;

            that.isCustomSituationVisible = true;
        },
        onExposureStoreLoaded() {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const storedSituations: ExposureSituation[] = thatAny.situations;

            let staticSituations: ExposureSituation[] = [];
            try {
                staticSituations = JSON.parse(thatAny.exerciseSituations);
            } catch (err) {
                console.log(`Failed to parse exposure situations, err: ${err}`);
            }

            // Add situations, use stored if available
            for (const situation of staticSituations) {
                const storedSituation = storedSituations.find(s => s.description === situation.description)
                if (storedSituation) {
                    that.availableSituations.push(storedSituation)
                } else {
                    that.availableSituations.push(situation);
                }
            }

            // Add previously stored situations that are not available in static situations
            for (const storedSituation of storedSituations) {
                if (!staticSituations.find(s => s.description === storedSituation.description)) {
                    that.availableSituations.push(storedSituation);
                }
            }

            if (!that.availableSituations.some(s => s.isPicked !== undefined)) {
                that.currentIndex = 0;
            } else {
                that.currentIndex = that.availableSituations.length;
            }
        },
        answeredSituations(): ExposureSituation[] {
            const that = this as unknown as Data;

            return that.availableSituations.filter(s => s.isPicked !== undefined);
        },
        isDone(): boolean {
            const that = this as unknown as Data;
            const isDone = that.currentIndex === that.availableSituations.length &&
                that.availableSituations.some(s => s.isPicked !== undefined);

            return isDone;
        },
        doneText(): string {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (that.availableSituations.filter(s => s.isPicked).length) {
                return thatAny.labelDone;
            } else {
                return thatAny.labelNoSituationsPicked;
            }
        },
        isPicked(situation: ExposureSituation): boolean {
            return situation.isPicked === true;
        },
        isNotPicked(situation: ExposureSituation): boolean {
            return situation.isPicked === false;
        },
        isInProgress(situation: ExposureSituation): boolean {
            return !!situation.exposures.filter(e => e.isPicked).length;
        },
        onCustomSituationInput(event: any) {
            const that = this as unknown as Data;

            that.customSituation.description = event.target.innerText || '';

            // Handle wierd behaviour in Safari where \n is inserted when string should be empty
            if (that.customSituation.description.length === 1 && that.customSituation.description.charCodeAt(0) === 10) {
                that.customSituation.description = '';
            }
        },
        onCustomSituationInputFocus(event: any) {
            const thatAny = this as any;

            if (event.target.innerText.trim() === thatAny.labelCustomSituationPlaceholder) {
                event.target.innerText = '';
            }

            thatAny.$refs.customSituationRef.focus();
        },
        onCustomSituationInputBlur(event: any) {
            const thatAny = this as any;
            if (!event.target.innerText || !event.target.innerText.trim()) {
                event.target.innerText = thatAny.labelCustomSituationPlaceholder;
            }
        },
        onCustomSituation() {
            this.showCustomSituation();
        }
    },
    computed: {
        ...mapFields('exposure', [
            'situations'
        ]),
        hasPrevNav() {
            const that = this as unknown as Data;

            return that.currentIndex > 0 || that.isCustomSituationVisible;
        },
        hasNextNav() {
            const that = this as unknown as Data;

            return that.currentIndex < that.availableSituations.length &&
                that.availableSituations[that.currentIndex].isPicked !== undefined;
        },
    },
    components: {
        progressBar,
    },
};
