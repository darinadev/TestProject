import { LightningElement, track, wire } from 'lwc';
import getOpportunitiesServer from '@salesforce/apex/OpportunityReportPageController.getOpportunitiesServer';
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import OPPORTUNITY_OBJECT from '@salesforce/schema/Opportunity';
import STAGE_FIELD from '@salesforce/schema/Opportunity.StageName';
import { deleteRecord } from 'lightning/uiRecordApi';

export default class OpportunityReport extends LightningElement {
    @track opportunities = [];
    budgetYear = '2026';
    showSpinner = false;
    selectedStage = '';
    selectedCloseDateFrom = null;
    selectedCloseDateTo = null;
    sortName = 'Name';
    sortDir = 'asc';
    isModalOpen = false;
    recordId = '';
    fields = [
        'Name',
        'Amount',
        'StageName',
        'Description',
        'CloseDate',
        
    ];

    @wire (getObjectInfo, { objectApiName: OPPORTUNITY_OBJECT })
    objectInfo;
    @wire (getPicklistValues, {
        recordTypeId: '$objectInfo.data.defaultRecordTypeId',
        fieldApiName: STAGE_FIELD
    })
    picklistValues;

    get stageOptions() {
        if (!this.picklistValues.data) {
            return [];
        }
        const stagesList = this.picklistValues.data.values.map(item => ({
            label: item.label,
            value: item.value
        }));
        return [{ label: 'All Stages', value: 'all' }, ...stagesList]
    }

    get yearOptions() {
        const currentYear = new Date().getFullYear();
        const options = [{ label: 'All Years', value: 'all' }];
        for (let i = -2; i <= 2; i++) {
            const year = (currentYear + i).toString();
            options.push({ label: year, value: year });
        }
        return options;
    }

    get totalAmount() {
        return this.opportunities.reduce((sum, el) => sum + el.Amount, 0);
    }

    connectedCallback() {
        this.doInit();
    }

    // On filter a table by year, stage or date
    handleChange(event) {
        const field = event.target.name;
        this[field] = event.detail.value;
        this.doInit();
    }

    // On sort a table by chosen field
    handleSort (event) {
        this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
        this.sortName = event.currentTarget.dataset.field;
        this.doInit();
    }

    // Delete a record from table
    handleDelete(event) {
        if(confirm('Delete this record?')) {
            deleteRecord(event.currentTarget.dataset.field)
                .then(() => {
                    this.doInit();
                })
        }
    }

    // Open editing modal
    handleEdit(event) {
        this.recordId = event.currentTarget.dataset.field;
        this.isModalOpen = true;
    }

    // On save editing modal
    handleSave() {
        this.isModalOpen = false;
        this.doInit();
        this.recordId = '';
    }

    // On close editing modal
    handleClose() {
        this.isModalOpen = false;
        this.recordId = '';
    }

    convertToCSV(data) {
        const keys = Object.keys(data[0]).filter(key => key !== 'Id');
        let fieldsCSV = keys.join(',') + '\n'; // Create CSV header row

        // Convert each record into CSV row
        data.forEach(el => {
            let values = keys.map(key => {
                let value = el[key] ? el[key] : '';
                return `"${value}"`;
            });
            fieldsCSV += values.join(',') + '\n';
        });
        return fieldsCSV;
    }

    // Export of filtering table data to CSV
    handleExport() {
        const data = [...this.opportunities];

        if (!data || !data.length) return;

        const csv = this.convertToCSV(data);

        // Link to trigger file download
        const element = document.createElement('a');
        element.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
        element.download = 'export.csv';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }

    async doInit() {
        try {
            this.showSpinner = true;
            let params = { budgetYear: this.budgetYear, sortName: this.sortName, sortDir: this.sortDir.toUpperCase() };

            if (this.selectedStage && this.selectedStage !== 'all') {
                params.stage = this.selectedStage;
            }

            if (this.selectedCloseDateFrom) {
                params.closeDateFrom = this.selectedCloseDateFrom;
            }

            if (this.selectedCloseDateTo) {
                params.closeDateTo = this.selectedCloseDateTo;
            }
            this.opportunities = await getOpportunitiesServer({ params });
            console.log('Opps = ', this.opportunities);
        } catch (e) {
            console.error(e);
        } finally {
            this.showSpinner = false;
        }
    }
}