public class OpportunityUtils {
    public static String calculateSize(Decimal amount) {
        if (amount == null) return null;
        if (amount < 1000) return 'Small';
        else if (amount > 100000) return 'Large';
        else return 'Middle';
    }
}