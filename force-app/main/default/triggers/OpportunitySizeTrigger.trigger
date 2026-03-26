trigger OpportunitySizeTrigger on Opportunity (before insert, before update) {
    for (Opportunity opp : Trigger.new) {
        opp.Size__c = OpportunityUtils.calculateSize(opp.Amount);
    }
}