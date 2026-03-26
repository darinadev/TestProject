global class RecalculateOpportunitySizeBatch implements Database.Batchable<SObject> {

    global Database.QueryLocator start(Database.BatchableContext BC) {
        return Database.getQueryLocator([SELECT Id, Amount FROM Opportunity]);
    }

    global void execute(Database.BatchableContext BC, List<SObject> scope) {
        List<Opportunity> oppsToUpdate = new List<Opportunity>();
        for (Opportunity opp : (List<Opportunity>)scope) {
            if (opp.Amount != null) {
                if (opp.Amount < 1000) opp.Size__c = 'Small';
                else if (opp.Amount > 100000) opp.Size__c = 'Large';
                else opp.Size__c = 'Middle';
                oppsToUpdate.add(opp);
            }
        }
        if (!oppsToUpdate.isEmpty()) update oppsToUpdate;
    }

    global void finish(Database.BatchableContext BC) {
        System.debug('Batch completed.');
    }
}