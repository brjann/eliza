import { expect } from 'chai';

import { getTagValue, parseContentKey, parseFormData } from '../src/other/utils';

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

    describe('parseContentKey', () => {
        it('should return uuid and prefix', () => {
            const uuid = '4f23e4e8-12da-4899-9b8b-649737c839ea';
            const prefix = '_a_prefix_';
            const key = `${prefix}${uuid}`;

            const parsed = parseContentKey(key)
            expect(parsed).to.be.deep.eq({ prefix, uuid });
        });

        it('should return uuid and prefix when prefix is empty string', () => {
            const uuid = '4f23e4e8-12da-4899-9b8b-649737c839ea';
            const prefix = '';
            const key = `${prefix}${uuid}`;

            const parsed = parseContentKey(key)
            expect(parsed).to.be.deep.eq({ prefix, uuid });
        });

        it('should return empty string uuid if uuid is invalid', () => {
            const uuid = '4f23e4e8-12da-4899-9b8b-649737c8korv';
            const prefix = '';
            const key = `${prefix}${uuid}`;

            const parsed = parseContentKey(key)
            expect(parsed).to.be.deep.eq({ prefix: '', uuid: '' });
        });

        it('should return empty string uuid if key is too short to hold an valid uuid', () => {
            const uuid = '123';
            const prefix = 'korv';
            const key = `${prefix}${uuid}`;

            const parsed = parseContentKey(key)
            expect(parsed).to.be.deep.eq({ prefix: '', uuid: '' });
        });
    });

    describe('parseFormData', () => {
        it('should parse formData from instance data, when empty', () => {
            expect(parseFormData({})).to.be.deep.eq({});
        });

        it('should parse formData from instance data, when other stuff than formData', () => {
            expect(parseFormData({korv: 'tolv'})).to.be.deep.eq({});
        });

        it('should parse formData from instance data', () => {
            expect(parseFormData({'formData-field1': 'tolv'})).to.be.deep.eq({field1: 'tolv'});
        });

        it('should parse formData from mixed instance data', () => {
            expect(parseFormData({'formData-field1': 'tolv', instanceName: 'asdf'})).to.be.deep.eq({field1: 'tolv'});
        });
    });
});
