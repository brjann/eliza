<template>
  <div ref="componentContainer"></div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import Carousel from '@/components/Carousel.vue';
import KeyExcercise from '@/components/KeyExcercise.vue';
import worksheetsService from '@/services/worksheetsService';
import WorksheetDetails from '@/models/Worksheet';

@Component({})
export default class Worksheet extends Vue {
  public async mounted() {
    const {
      moduleId,
      worksheetId,
    } = this.$route.params;

    const worksheet = await worksheetsService.getById(
      Number(moduleId),
      Number(worksheetId));

    const metadata = worksheet.tags.reduce((acc: any, curr) => {
      const t = curr.split('=');
      acc[t[0]] = t[1];
      return acc;
    }, {});

    switch (metadata.type) {
      case 'carousel':
        const c = new Carousel();
        c.worksheet = worksheet;
        c.$mount(this.$refs.componentContainer as Element);
        break;

      case 'key-excercise':
        const ke = new KeyExcercise();
        ke.worksheet = worksheet;
        ke.$mount(this.$refs.componentContainer as Element);
        break;
    }    
  }
}
</script>

<style lang="scss">
@import '../assets/style.scss';
</style>
