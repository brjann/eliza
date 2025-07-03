// import { FormDataState } from "../models/formDataModels";
// import Vue from 'vue';
// import contentService from "../services/contentService";
// import { defaultInstanceId } from "../other/utils";
//
//
// function defaultState(): FormDataState {
//     return {
//         currentNamespace: '',
//         formData: {},
//         namespaceFormData: {},
//     }
// }
//
// const formDataStore = {
//     namespaced: true,
//     state: defaultState(),
//     getters: {
//         getValue: (state: FormDataState) => (name: string): string => {
//             if (!state.formData[name]) {
//                 Vue.set(state, name, '');
//             }
//
//             return state.formData[name];
//         },
//         getValueFromNamespace: (state: FormDataState, getters: any) => (namespace: string, name: string): string => {
//             if (namespace === state.currentNamespace) {
//                 return getters.getValue(name);
//             }
//
//             let loadNamespace = false;
//
//             // Lazy load namespace formdata on demand
//             if (!state.namespaceFormData[namespace]) {
//                 Vue.set(state.namespaceFormData, namespace, {});
//                 loadNamespace = true;
//             }
//
//             if (!state.namespaceFormData[namespace][name]) {
//                 Vue.set(state.namespaceFormData[namespace], name, '');
//             }
//
//             if (loadNamespace) {
//                 state.loadNamespace(namespace);
//             }
//
//             return state.namespaceFormData[namespace][name];
//         },
//     },
//     mutations: {
//         setValue: (state: FormDataState, { name, value }: { name: string, value: string }) => {
//             Vue.set(state, name, value);
//         },
//     },
//     actions: {
//     },
// };
//
// export default formDataStore;

import { FormDataState } from "../models/formDataModels";
import Vue from 'vue';
import contentService from "../services/contentService";
import { defaultInstanceId } from "../other/utils";
import eventBus from '../other/eventBus';

class FormDataStore {
    public getValue(name: string): string {
        if (!this.state[name]) {
            Vue.set(this.state, name, '');
        }

        return this.state[name];
    }

    public getValueFromNamespace(namespace: string, name: string): string {
        if (namespace === this.currentNamespace) {
            return this.getValue(name);
        }

        let loadNamespace = false;

        // Lazy load namespace formdata on demand
        if (!this.namespaceState[namespace]) {
            Vue.set(this.namespaceState, namespace, {});
            loadNamespace = true;
        }

        if (!this.namespaceState[namespace][name]) {
            Vue.set(this.namespaceState[namespace], name, '');
        }

        if (loadNamespace) {
            this.loadNamespace(namespace);
        }

        return this.namespaceState[namespace][name];
    }

    private async loadNamespace(namespace: string): Promise<void> {
        // TODO: Use default instance ID for now (will not work for instanced key exercices)
        console.log(`Loading namespace form data for ${namespace} with default instance ID: ${defaultInstanceId}`);
        const nsFormData = await contentService.getNamespaceFormFields(namespace, defaultInstanceId);
        if (!nsFormData) {
            return;
        }

        for (const key of Object.keys(nsFormData)) {
            if (!this.namespaceState[namespace]) {
                console.error('Holder for namespace formdata should already have been created');
                Vue.set(this.namespaceState, namespace, {});
            }

            Vue.set(this.namespaceState[namespace], key, nsFormData[key]);
        }

        eventBus.$emit('formDataUpdated', { namespace });
    }

    public setValue(name: string, value: string): void {
        const existingValue = this.getValue(name);
        Vue.set(this.state, name, value);

        if (existingValue != value) {
            eventBus.$emit('formDataUpdated', { namespace: this.currentNamespace, name });
        }
    }

    public clear(): void {
        this.state = {};
        this.namespaceState = {};
    }

    public setCurrentNamespace(namespace: string): void {
        this.currentNamespace = namespace;
    }

    private state: FormDataState = {};
    private namespaceState: { [namespace: string]: FormDataState } = {};
    private currentNamespace: string = '';
};

export default new FormDataStore();

