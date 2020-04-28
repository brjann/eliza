import { expect } from 'chai';

import { isWithinSleepWindow } from '../src/other/sleepWindowHelpers';
import { SleepWindow } from '../src/models/sleepWindowModels';

describe('sleepWindowHelpers', () => {
    describe('isWithinSleepWindow', () => {
        describe('window starts before 00:00', () => {
            let windowBefore00: SleepWindow;

            before(() => {
                windowBefore00 = {
                    id: '0',
                    startDate: '2020-01-01',
                    inBed: '23:00',
                    outOfBed: '07:00'
                };
            });

            it('false when time is before sleep window start', () => {
                const result = isWithinSleepWindow('22:00', windowBefore00);

                expect(result).to.be.false;
            });

            it('true when time is after sleep window start', () => {
                const result = isWithinSleepWindow('23:30', windowBefore00);

                expect(result).to.be.true;
            });

            it('true when time is on sleep window start', () => {
                const result = isWithinSleepWindow('23:00', windowBefore00);

                expect(result).to.be.true;
            });

            it('true when time is before sleep window end', () => {
                const result = isWithinSleepWindow('06:00', windowBefore00);

                expect(result).to.be.true;
            });

            it('true when time is on sleep window end', () => {
                const result = isWithinSleepWindow('07:00', windowBefore00);

                expect(result).to.be.true;
            });

            it('false when time is after sleep window end', () => {
                const result = isWithinSleepWindow('07:15', windowBefore00);

                expect(result).to.be.false;
            });
        });

        describe('window starts after 00:00', () => {
            let windowAfter00: SleepWindow;

            before(() => {
                windowAfter00 = {
                    id: '0',
                    startDate: '2020-01-01',
                    inBed: '01:00',
                    outOfBed: '08:00'
                };
            });

            it('false when time is before sleep window start and before 00:00', () => {
                const result = isWithinSleepWindow('23:00', windowAfter00);

                expect(result).to.be.false;
            });

            it('false when time is before sleep window start and after 00:00', () => {
                const result = isWithinSleepWindow('00:30', windowAfter00);

                expect(result).to.be.false;
            });

            it('true when time is after sleep window start', () => {
                const result = isWithinSleepWindow('01:15', windowAfter00);

                expect(result).to.be.true;
            });

            it('true when time is on sleep window start', () => {
                const result = isWithinSleepWindow('01:00', windowAfter00);

                expect(result).to.be.true;
            });

            it('true when time is before sleep window end', () => {
                const result = isWithinSleepWindow('07:30', windowAfter00);

                expect(result).to.be.true;
            });

            it('true when time is on sleep window end', () => {
                const result = isWithinSleepWindow('08:00', windowAfter00);

                expect(result).to.be.true;
            });

            it('false when time is after sleep window end', () => {
                const result = isWithinSleepWindow('08:15', windowAfter00);

                expect(result).to.be.false;
            });
        });
    });
});