// Scoring algorithm - calculates need score from 0 to 100

function calculateNeedScore(data) {
    let score = 0;
    const breakdown = {
        health: 0,
        income: 0,
        housing: 0,
        familyStructure: 0,
        debts: 0,
        services: 0,
    };

    // Health Status (25%)
    let healthScore = 0;
    if (data.hasChronicDiseases) healthScore += 15;
    if (data.hasDisabilities) healthScore += 10;
    if (data.needsContinuousTreatment) healthScore += 5;
    healthScore += Math.min(data.monthlyTreatmentCost / 1000, 10);
    breakdown.health = healthScore;
    score += healthScore * 0.25;

    // Income (25%)
    let incomeScore = 0;
    const incomePerPerson = data.monthlyIncome / Math.max(data.familySize, 1);
    if (incomePerPerson < 500) incomeScore = 25;
    else if (incomePerPerson < 1000) incomeScore = 20;
    else if (incomePerPerson < 2000) incomeScore = 15;
    else if (incomePerPerson < 3000) incomeScore = 10;
    else incomeScore = 5;
    
    if (data.incomeStability === 'unstable') incomeScore += 5;
    if (data.incomeSource === 'unspecified' || data.incomeSource === 'temporary_work') incomeScore += 5;
    if (data.unemploymentMonths > 0) incomeScore += Math.min(data.unemploymentMonths / 2, 10);
    if (data.workersCount === 0 && data.familySize > 1) incomeScore += 5;
    
    breakdown.income = Math.min(incomeScore, 25);
    score += breakdown.income * 0.25;

    // Housing and Stability (20%)
    let housingScore = 0;
    if (data.housingType === 'no_fixed_housing') housingScore = 20;
    else if (data.housingType === 'shared') housingScore = 15;
    else if (data.housingType === 'rented') {
        housingScore = 10;
        const rentRatio = data.rentValue / Math.max(data.monthlyIncome, 1);
        if (rentRatio > 0.5) housingScore += 5;
        if (data.evictionRisk) housingScore += 5;
    }
    
    if (data.housingCondition === 'poor') housingScore += 5;
    else if (data.housingCondition === 'average') housingScore += 2;
    
    breakdown.housing = Math.min(housingScore, 20);
    score += breakdown.housing * 0.20;

    // Family Structure and Special Circumstances (15%)
    let familyScore = 0;
    const dependencyRatio = (data.childrenCount + data.elderlyCount + data.disabledCount) / Math.max(data.familySize, 1);
    familyScore += dependencyRatio * 10;
    
    if (data.breadwinners === 'one' && data.familySize > 3) familyScore += 5;
    if (data.educationLevel === 'none' || data.educationLevel === 'primary') familyScore += 3;
    
    breakdown.familyStructure = Math.min(familyScore, 15);
    score += breakdown.familyStructure * 0.15;

    // Debts and Financial Pressure (10%)
    let debtScore = 0;
    const totalDebts = data.monthlyDebts + data.overdueBills + data.overdueRent;
    const debtRatio = totalDebts / Math.max(data.monthlyIncome, 1);
    if (debtRatio > 0.5) debtScore = 10;
    else if (debtRatio > 0.3) debtScore = 7;
    else if (debtRatio > 0.1) debtScore = 4;
    else if (totalDebts > 0) debtScore = 2;
    
    if (data.emergencyFinancialObligations) debtScore += 3;
    
    breakdown.debts = Math.min(debtScore, 10);
    score += breakdown.debts * 0.10;

    // Access to Services (5%)
    let servicesScore = 0;
    const avgDistance = (data.distanceToHospital + data.distanceToSchool + 
                       data.distanceToSupermarket + data.distanceToTransport) / 4;
    if (avgDistance > 20) servicesScore = 5;
    else if (avgDistance > 10) servicesScore = 3;
    else if (avgDistance > 5) servicesScore = 1;
    
    if (!data.hasCar && avgDistance > 5) servicesScore += 2;
    
    breakdown.services = Math.min(servicesScore, 5);
    score += breakdown.services * 0.05;

    // Emergency Crises (additional points)
    if (data.jobLoss) score += 5;
    if (data.breadwinnerDeath) score += 10;
    if (data.healthCrisis) score += 8;
    if (data.majorAccident) score += 7;

    // Cap at 100
    score = Math.min(score, 100);

    // Determine category
    let category, categoryArabic;
    if (score <= 20) {
        category = 'low';
        categoryArabic = 'احتياج منخفض';
    } else if (score <= 60) {
        category = 'medium';
        categoryArabic = 'احتياج متوسط';
    } else {
        category = 'high';
        categoryArabic = 'احتياج شديد';
    }

    // Generate recommendations
    const recommendations = [];
    if (score >= 61) {
        recommendations.push('يجب التدخل خلال ٢٤ ساعة');
    }
    if (data.evictionRisk || data.housingType === 'no_fixed_housing') {
        recommendations.push('ينصح بتقديم مساعدة إيجار');
    }
    if (data.hasChronicDiseases || data.hasDisabilities || data.needsContinuousTreatment) {
        recommendations.push('ينصح بتحويل الحالة للرعاية الصحية');
    }
    if (data.monthlyIncome < 2000 && data.familySize > 3) {
        recommendations.push('ينصح بتقديم دعم مالي شهري');
    }
    if (data.distanceToHospital > 15 || data.distanceToSchool > 10) {
        recommendations.push('ينصح بتسهيل الوصول للخدمات الأساسية');
    }
    if (data.overdueBills > 0 || data.overdueRent > 0) {
        recommendations.push('ينصح بتسديد الفواتير المتأخرة');
    }
    if (data.breadwinnerDeath || data.jobLoss) {
        recommendations.push('ينصح بتقديم دعم نفسي واجتماعي');
    }
    if (recommendations.length === 0) {
        recommendations.push('الحالة مستقرة نسبياً - متابعة دورية');
    }

    return {
        data,
        score: Math.round(score * 10) / 10,
        category,
        categoryArabic,
        breakdown,
        recommendations,
        id: 'ASSESS-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString()
    };
}

// Export for use in other files
if (typeof window !== 'undefined') {
    window.scoring = {
        calculateNeedScore
    };
}

