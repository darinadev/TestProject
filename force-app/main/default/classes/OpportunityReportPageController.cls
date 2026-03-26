public with sharing class OpportunityReportPageController {

    @AuraEnabled
    public static List<Opportunity> getOpportunitiesServer(Map<String, String> params) {
        String budgetYear = params.get('budgetYear');
        String stage = params.get('stage');
        String closeDateFrom = params.get('closeDateFrom');
        String closeDateTo = params.get('closeDateTo');
        String sortName = params.get('sortName');
        String sortDir = params.get('sortDir');
        String s = 'SELECT Id, Name, FiscalYear, Amount, Size__c, StageName, Description, CloseDate ';
        String f = ' FROM Opportunity';
        String w = ' WHERE Id != NULL ';
        String o = ' ORDER BY ' + sortName + ' ' + sortDir;
        if (!String.isEmpty(budgetYear) && budgetYear != 'all') w += ' AND FiscalYear = ' + Integer.valueOf(budgetYear) + ' ';
        if (!String.isEmpty(stage) && stage != 'all') w += ' AND StageName = \'' + stage.replace('\'', '\\\'') + '\'';
        if (closeDateFrom != null) w += ' AND CloseDate >= ' + closeDateFrom + ' ';
        if (closeDateTo != null) w += ' AND CloseDate <= ' + closeDateTo + ' ';
        return Database.query(s + f + w + o);
    }

}