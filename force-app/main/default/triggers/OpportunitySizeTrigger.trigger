trigger OpportunitySizeTrigger on Opportunity (before insert, before update) {
    System.debug('TRIGGER STARTED');

    for (Opportunity opp : Trigger.new) {

        if (opp.Amount != null) {

            if (opp.Amount < 1000) {
                opp.Size__c = 'Small';

            } else if (opp.Amount > 100000) {
                opp.Size__c = 'Large';

            } else {
                opp.Size__c = 'Middle';
            }
        }
    }
}