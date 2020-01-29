//@ts-ignore
import offline from 'v-offline';

const template = /*html*/`
    <div>
        <offline @detected-condition="handleConnectivityChange">
        </offline>

        <div v-if="!isOnline()" class="position-fixed w-100 h-100 d-flex p-5" style="z-index: 5;background-color: white;justify-content: center;align-items: center;">
            <p>Saknar internetanslutning, dina osparade ändringar kan gå förlorade.</p>
        </div>
    </div>`;

export default {
    template,
    components: {
        offline,
    },
    data: () => {
        return {
            online: true,
        }
    },
    methods: {
        isOnline(): boolean {
            //@ts-ignore
            return this.online;
        },
        handleConnectivityChange(status: string) {
            //@ts-ignore
            this.online = status;
        },
    },
};
