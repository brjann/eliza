export function customizeStandardDrinksTable(htmlTable: HTMLTableElement) {
    const firstHeader = htmlTable.querySelector('th:nth-child(1)');
    const secondHeader = htmlTable.querySelector('th:nth-child(2)');
    const firstColumns = htmlTable.querySelectorAll('td:nth-child(1)');
    const secondColumns = htmlTable.querySelectorAll('td:nth-child(2)');

    const smallColspan = '3';
    const largeColspan = '7';

    if (firstHeader) {
        firstHeader.setAttribute('colspan', smallColspan);
    }

    if (secondHeader) {
        secondHeader.setAttribute('colspan', largeColspan);
    }

    firstColumns.forEach(column => {
        column.setAttribute('colspan', largeColspan);
    });

    secondColumns.forEach(column => {
        column.setAttribute('colspan', smallColspan);
    });
}
