<template>
  <component :is="component" :worksheet="worksheet" />
  <!--div ref="componentContainer"></div-->
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import Carousel from '@/components/Carousel.vue';
import KeyExcercise from '@/components/KeyExcercise.vue';
import worksheetsService from '@/services/worksheetsService';
import WorksheetDetails from '@/models/Worksheet';

@Component({
  components: {
    Carousel,
    KeyExcercise
  }
})
export default class Worksheet extends Vue {
  private worksheet: WorksheetDetails | null = null;
  private component: Vue.Component | null = null;

  public async mounted() {
    const {
      moduleId,
      worksheetId,
    } = this.$route.params;

    this.worksheet = await worksheetsService.getById(
      Number(moduleId),
      Number(worksheetId));

    const metadata = this.worksheet.tags.reduce((acc: any, curr) => {
      const t = curr.split('=');
      acc[t[0]] = t[1];
      return acc;
    }, {});

    console.log('Loading component for type: "' + metadata.type + '"');

    if (metadata.type === 'carousel') {
      this.component = Carousel;
    } else if (metadata.type === 'key-excercise') {
      this.component = KeyExcercise;
    } else {
      console.log('No component found for type: "' + metadata. type + '"');
    }
  }
  public getComponent(): Vue.Component | null {
    return Carousel;
  }
}
</script>

<style lang="scss">
@import '../assets/style.scss';
</style>
