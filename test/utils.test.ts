import { expect } from 'chai';

import { getTagValue } from '../src/other/utils';

describe('utils', () => {
    describe('getTagValue', () => {
        it('returns undefined when tag is not available', () => {
            expect(getTagValue('my_tag', [])).to.be.undefined;
        });

        it('returns empty string when tag has no value', () => {
            expect(getTagValue('my_tag', ['my_tag'])).to.be.string('');
        });

        it('returns tag value whan tag is found', () => {
            expect(getTagValue('my_tag', ['my_tag=12'])).to.be.string('12');
        });

        it('returns first tag value found', () => {
            expect(getTagValue('my_tag', ['my_tag=12', 'asdf=13', 'my_tag=14'])).to.be.string('12');
        });

        it('returns tag value with equal sign in it', () => {
            expect(getTagValue('my_tag', ['my_tag=12=13'])).to.be.string('12=13');
        });

        it('replaces - in tag value with space', () => {
            expect(getTagValue('my_tag', ['my_tag=Two-Words'])).to.be.string('Two Words');
        });
    });
});
