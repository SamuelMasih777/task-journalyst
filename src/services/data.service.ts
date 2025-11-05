import { trades } from "../mock/data";
class data {
    async getUserData(userId: string) {
        if (!userId) {
            throw { status: 400, message: "Invalid userId" };
        }
        const userTrades = trades.filter((trade) => trade.userId === userId);
        if (!userTrades.length)
            throw { status: 404, message: "No trades found for this user" };

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentTrades = userTrades.filter(
            (t) => new Date(t.tradeDate) >= thirtyDaysAgo
        );
        const strategyMap: Record<
            string,
            { total: number; wins: number; losses: number }
        > = {};

        recentTrades.forEach((trade) => {
            const { strategyId, win } = trade;
            if (!strategyMap[strategyId]) {
                strategyMap[strategyId] = { total: 0, wins: 0, losses: 0 };
            }
            strategyMap[strategyId].total++;
            if (win === true) strategyMap[strategyId].wins++;
            else strategyMap[strategyId].losses++;
        });

        const strategyResults = Object.entries(strategyMap).map(
            ([strategyId, stats]) => {
                const winRate = (stats.wins / stats.total) * 100;
                return {
                    strategyId,
                    totalTrades: stats.total,
                    winRate: Number(winRate.toFixed(2)),
                    underperforming: winRate < 50,
                };
            }
        );

        // 4️⃣ Average outcome per risk level
        const riskMap: Record<string, { total: number; sumOutcome: number }> = {};
        recentTrades.forEach((trade) => {
            const { riskLevel, outcome } = trade;
            if (!riskMap[riskLevel]) {
                riskMap[riskLevel] = { total: 0, sumOutcome: 0 };
            }
            riskMap[riskLevel].total++;
            riskMap[riskLevel].sumOutcome += outcome;
        });

        const riskAnalysis = Object.entries(riskMap).map(([riskLevel, data]) => ({
            riskLevel,
            avgOutcome: Number((data.sumOutcome / data.total).toFixed(2)),
        }));

        // 5️⃣ Correlation between risk level and outcome
        const riskScale: Record<string, number> = { low: 1, medium: 2, high: 3 };
        const x: number[] = [];
        const y: number[] = [];

        recentTrades.forEach((trade) => {
            if (riskScale[trade.riskLevel]) {
                x.push(riskScale[trade.riskLevel]);
                y.push(trade.outcome);
            }
        });

        const correlation = this.computeCorrelation(x, y);

        return {
            userId,
            strategies: strategyResults,
            riskAnalysis,
            correlation,
        };


    }
    computeCorrelation(x: number[], y: number[]): number {
        if (x.length !== y.length || x.length === 0) return 0;
        const n = x.length;
        const meanX = x.reduce((a, b) => a + b, 0) / n;
        const meanY = y.reduce((a, b) => a + b, 0) / n;

        const numerator = x
            .map((_, i) => (x[i] - meanX) * (y[i] - meanY))
            .reduce((a, b) => a + b, 0);

        const denominator = Math.sqrt(
            x.map((xi) => (xi - meanX) ** 2).reduce((a, b) => a + b, 0) *
            y.map((yi) => (yi - meanY) ** 2).reduce((a, b) => a + b, 0)
        );

        return Number((denominator ? numerator / denominator : 0).toFixed(3));
    }
}
export default new data();

