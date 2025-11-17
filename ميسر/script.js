// ============================================
// Data Storage Functions
// ============================================

function saveAssessment(result) {
    const assessments = getAllAssessments();
    assessments.push(result);
    localStorage.setItem('assessments', JSON.stringify(assessments));
}

function getAllAssessments() {
    const data = localStorage.getItem('assessments');
    return data ? JSON.parse(data) : [];
}

function getAssessmentById(id) {
    const assessments = getAllAssessments();
    return assessments.find(a => a.id === id) || null;
}

// ============================================
// Scoring Algorithm
// ============================================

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
    if (data.hasChronicDiseases === 'true' || data.hasChronicDiseases === true) healthScore += 15;
    if (data.hasDisabilities === 'true' || data.hasDisabilities === true) healthScore += 10;
    if (data.needsContinuousTreatment === 'true' || data.needsContinuousTreatment === true) healthScore += 5;
    healthScore += Math.min((parseFloat(data.monthlyTreatmentCost) || 0) / 1000, 10);
    breakdown.health = healthScore;
    score += healthScore * 0.25;

    // Income (25%)
    let incomeScore = 0;
    const incomePerPerson = (parseFloat(data.monthlyIncome) || 0) / Math.max(parseInt(data.familySize) || 1, 1);
    if (incomePerPerson < 500) incomeScore = 25;
    else if (incomePerPerson < 1000) incomeScore = 20;
    else if (incomePerPerson < 2000) incomeScore = 15;
    else if (incomePerPerson < 3000) incomeScore = 10;
    else incomeScore = 5;
    
    if (data.incomeStability === 'unstable') incomeScore += 5;
    if (data.incomeSource === 'unspecified' || data.incomeSource === 'temporary_work') incomeScore += 5;
    if ((parseInt(data.unemploymentMonths) || 0) > 0) incomeScore += Math.min((parseInt(data.unemploymentMonths) || 0) / 2, 10);
    if ((parseInt(data.workersCount) || 0) === 0 && (parseInt(data.familySize) || 0) > 1) incomeScore += 5;
    
    breakdown.income = Math.min(incomeScore, 25);
    score += breakdown.income * 0.25;

    // Housing and Stability (20%)
    let housingScore = 0;
    if (data.housingType === 'no_fixed_housing') housingScore = 20;
    else if (data.housingType === 'shared') housingScore = 15;
    else if (data.housingType === 'rented') {
        housingScore = 10;
        const rentRatio = (parseFloat(data.rentValue) || 0) / Math.max(parseFloat(data.monthlyIncome) || 1, 1);
        if (rentRatio > 0.5) housingScore += 5;
        if (data.evictionRisk === 'true' || data.evictionRisk === true) housingScore += 5;
    }
    
    if (data.housingCondition === 'poor') housingScore += 5;
    else if (data.housingCondition === 'average') housingScore += 2;
    
    breakdown.housing = Math.min(housingScore, 20);
    score += breakdown.housing * 0.20;

    // Family Structure and Special Circumstances (15%)
    let familyScore = 0;
    const dependencyRatio = ((parseInt(data.childrenCount) || 0) + (parseInt(data.elderlyCount) || 0) + (parseInt(data.disabledCount) || 0)) / Math.max(parseInt(data.familySize) || 1, 1);
    familyScore += dependencyRatio * 10;
    
    if (data.breadwinners === 'one' && (parseInt(data.familySize) || 0) > 3) familyScore += 5;
    if (data.educationLevel === 'none' || data.educationLevel === 'primary') familyScore += 3;
    
    breakdown.familyStructure = Math.min(familyScore, 15);
    score += breakdown.familyStructure * 0.15;

    // Debts and Financial Pressure (10%)
    let debtScore = 0;
    const totalDebts = (parseFloat(data.monthlyDebts) || 0) + (parseFloat(data.overdueBills) || 0) + (parseFloat(data.overdueRent) || 0);
    const debtRatio = totalDebts / Math.max(parseFloat(data.monthlyIncome) || 1, 1);
    if (debtRatio > 0.5) debtScore = 10;
    else if (debtRatio > 0.3) debtScore = 7;
    else if (debtRatio > 0.1) debtScore = 4;
    else if (totalDebts > 0) debtScore = 2;
    
    if (data.emergencyFinancialObligations === 'true' || data.emergencyFinancialObligations === true) debtScore += 3;
    
    breakdown.debts = Math.min(debtScore, 10);
    score += breakdown.debts * 0.10;

    // Access to Services (5%)
    let servicesScore = 0;
    const avgDistance = ((parseFloat(data.distanceToHospital) || 0) + (parseFloat(data.distanceToSchool) || 0) + 
                         (parseFloat(data.distanceToSupermarket) || 0) + (parseFloat(data.distanceToTransport) || 0)) / 4;
    if (avgDistance > 20) servicesScore = 5;
    else if (avgDistance > 10) servicesScore = 3;
    else if (avgDistance > 5) servicesScore = 1;
    
    if ((data.hasCar === 'false' || data.hasCar === false) && avgDistance > 5) servicesScore += 2;
    
    breakdown.services = Math.min(servicesScore, 5);
    score += breakdown.services * 0.05;

    // Emergency Crises (additional points)
    if (data.jobLoss === 'true' || data.jobLoss === true) score += 5;
    if (data.breadwinnerDeath === 'true' || data.breadwinnerDeath === true) score += 10;
    if (data.healthCrisis === 'true' || data.healthCrisis === true) score += 8;
    if (data.majorAccident === 'true' || data.majorAccident === true) score += 7;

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
    if (data.evictionRisk === 'true' || data.evictionRisk === true || data.housingType === 'no_fixed_housing') {
        recommendations.push('ينصح بتقديم مساعدة إيجار');
    }
    if (data.hasChronicDiseases === 'true' || data.hasChronicDiseases === true || 
        data.hasDisabilities === 'true' || data.hasDisabilities === true || 
        data.needsContinuousTreatment === 'true' || data.needsContinuousTreatment === true) {
        recommendations.push('ينصح بتحويل الحالة للرعاية الصحية');
    }
    if ((parseFloat(data.monthlyIncome) || 0) < 2000 && (parseInt(data.familySize) || 0) > 3) {
        recommendations.push('ينصح بتقديم دعم مالي شهري');
    }
    if ((parseFloat(data.distanceToHospital) || 0) > 15 || (parseFloat(data.distanceToSchool) || 0) > 10) {
        recommendations.push('ينصح بتسهيل الوصول للخدمات الأساسية');
    }
    if ((parseFloat(data.overdueBills) || 0) > 0 || (parseFloat(data.overdueRent) || 0) > 0) {
        recommendations.push('ينصح بتسديد الفواتير المتأخرة');
    }
    if (data.breadwinnerDeath === 'true' || data.breadwinnerDeath === true || 
        data.jobLoss === 'true' || data.jobLoss === true) {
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
    };
}

// ============================================
// Assessment Form Functions
// ============================================

let currentSection = 1;
const totalSections = 7;

const sections = [
    { id: 1, title: 'بيانات الأسرة', icon: '👨‍👩‍👧‍👦' },
    { id: 2, title: 'الدخل والعمل', icon: '💰' },
    { id: 3, title: 'السكن', icon: '🏠' },
    { id: 4, title: 'الحالة الصحية', icon: '🏥' },
    { id: 5, title: 'الالتزامات المالية', icon: '💳' },
    { id: 6, title: 'الوصول للخدمات', icon: '🚗' },
    { id: 7, title: 'أزمات طارئة', icon: '⚠️' },
];

function initAssessmentForm() {
    if (!document.getElementById('assessment-form')) return;

    // Create section tabs
    const tabsContainer = document.getElementById('section-tabs');
    if (tabsContainer) {
        sections.forEach((section, index) => {
            const tab = document.createElement('button');
            tab.type = 'button';
            tab.className = `section-tab ${index === 0 ? 'active' : ''}`;
            tab.innerHTML = `<span>${section.icon}</span> ${section.title}`;
            tab.onclick = () => goToSection(section.id);
            tabsContainer.appendChild(tab);
        });
    }

    // Handle disease details visibility
    const diseaseRadios = document.querySelectorAll('input[name="hasChronicDiseases"]');
    const diseaseDetails = document.getElementById('disease-details');
    diseaseRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (diseaseDetails) {
                diseaseDetails.classList.toggle('hidden', this.value !== 'true');
            }
        });
    });

    // Navigation buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');

    if (prevBtn) prevBtn.onclick = () => goToSection(currentSection - 1);
    if (nextBtn) nextBtn.onclick = () => {
        const validation = validateSection(currentSection);
        if (validation.valid) {
            goToSection(currentSection + 1);
        } else {
            showValidationErrors(validation.errors);
        }
    };
    if (submitBtn) submitBtn.onclick = submitAssessment;

    // Add real-time validation on input
    const form = document.getElementById('assessment-form');
    if (form) {
        form.addEventListener('input', function(e) {
            if (e.target.classList.contains('error-field')) {
                // Re-validate field on input
                const field = e.target;
                const fieldValue = field.value.trim();
                if (fieldValue !== '' && fieldValue !== null && fieldValue !== undefined) {
                    field.classList.remove('error-field');
                }
            }
        });
    }

    updateProgress();
}

function validateSection(section) {
    const sectionEl = document.getElementById(`section-${section}`);
    if (!sectionEl) return { valid: false, errors: [] };

    const errors = [];
    const validatedFields = new Set(); // Track which fields we've already validated

    // Get all form groups in this section
    const formGroups = sectionEl.querySelectorAll('.form-group');

    formGroups.forEach(formGroup => {
        const label = formGroup.querySelector('.form-label');
        const labelText = label ? label.textContent.replace('*', '').trim() : '';
        
        // Check for number inputs
        const numberInputs = formGroup.querySelectorAll('input[type="number"]');
        numberInputs.forEach(input => {
            if (input.classList.contains('hidden')) return;
            validatedFields.add(input.name);
            
            const value = input.value.trim();
            if (value === '' || value === null || value === undefined) {
                errors.push(`حقل "${labelText}" مطلوب (يمكنك إدخال 0)`);
                input.classList.add('error-field');
                return;
            }
            
            const numValue = parseFloat(value);
            if (isNaN(numValue)) {
                errors.push(`حقل "${labelText}" يجب أن يكون رقماً`);
                input.classList.add('error-field');
                return;
            }
            
            if (input.hasAttribute('min')) {
                const min = parseFloat(input.getAttribute('min'));
                if (numValue < min) {
                    errors.push(`حقل "${labelText}" يجب أن يكون على الأقل ${min}`);
                    input.classList.add('error-field');
                    return;
                }
            }
            
            input.classList.remove('error-field');
        });

        // Check for select dropdowns
        const selects = formGroup.querySelectorAll('select');
        selects.forEach(select => {
            if (select.classList.contains('hidden')) return;
            validatedFields.add(select.name);
            
            if (!select.value || select.value === '') {
                errors.push(`يجب اختيار خيار في "${labelText}"`);
                select.classList.add('error-field');
            } else {
                select.classList.remove('error-field');
            }
        });

        // Check for radio button groups
        const radioGroups = formGroup.querySelectorAll('input[type="radio"]');
        if (radioGroups.length > 0) {
            const radioName = radioGroups[0].name;
            if (!validatedFields.has(radioName)) {
                validatedFields.add(radioName);
                const isChecked = Array.from(radioGroups).some(radio => radio.checked);
                if (!isChecked) {
                    errors.push(`يجب اختيار خيار في "${labelText}"`);
                    radioGroups.forEach(radio => radio.classList.add('error-field'));
                } else {
                    radioGroups.forEach(radio => radio.classList.remove('error-field'));
                }
            }
        }

        // Check for textareas (only if visible and required)
        const textareas = formGroup.querySelectorAll('textarea');
        textareas.forEach(textarea => {
            if (textarea.classList.contains('hidden')) return;
            validatedFields.add(textarea.name);
            
            // Only validate if it's required (like disease details)
            if (textarea.hasAttribute('required') || textarea.required) {
                if (!textarea.value.trim()) {
                    errors.push(`حقل "${labelText}" مطلوب`);
                    textarea.classList.add('error-field');
                } else {
                    textarea.classList.remove('error-field');
                }
            }
        });
    });

    // Special validation for section 1
    if (section === 1) {
        const familySizeInput = document.querySelector('input[name="familySize"]');
        if (familySizeInput) {
            const familySize = familySizeInput.value;
            if (!familySize || parseInt(familySize) < 1) {
                errors.push('عدد أفراد الأسرة يجب أن يكون على الأقل 1');
                familySizeInput.classList.add('error-field');
            }
        }
    }

    // Special validation for section 4 (disease details)
    if (section === 4) {
        const hasDisease = document.querySelector('input[name="hasChronicDiseases"]:checked')?.value;
        const diseaseDetails = document.querySelector('textarea[name="chronicDiseaseDetails"]');
        if (hasDisease === 'true' && diseaseDetails && !diseaseDetails.classList.contains('hidden')) {
            if (!diseaseDetails.value.trim()) {
                errors.push('يرجى ذكر نوع المرض وشدته');
                diseaseDetails.classList.add('error-field');
            } else {
                diseaseDetails.classList.remove('error-field');
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
}

function showValidationErrors(errors) {
    // Remove existing error message
    const existingError = document.querySelector('.validation-error');
    if (existingError) {
        existingError.remove();
    }

    if (errors.length === 0) return;

    const errorDiv = document.createElement('div');
    errorDiv.className = 'validation-error';
    errorDiv.innerHTML = `
        <div class="error-icon">⚠️</div>
        <div class="error-content">
            <h4>يرجى تصحيح الأخطاء التالية:</h4>
            <ul>
                ${errors.map(error => `<li>${error}</li>`).join('')}
            </ul>
        </div>
    `;

    const formCard = document.querySelector('.form-card');
    if (formCard) {
        formCard.insertBefore(errorDiv, formCard.firstChild);
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function goToSection(section) {
    if (section < 1 || section > totalSections) return;

    // If going forward, validate current section first
    if (section > currentSection) {
        const validation = validateSection(currentSection);
        if (!validation.valid) {
            showValidationErrors(validation.errors);
            return; // Don't proceed if validation fails
        }
    }

    // Clear any error messages
    const existingError = document.querySelector('.validation-error');
    if (existingError) {
        existingError.remove();
    }

    // Remove error classes from all fields
    document.querySelectorAll('.error-field').forEach(field => {
        field.classList.remove('error-field');
    });

    // Hide all sections
    for (let i = 1; i <= totalSections; i++) {
        const sectionEl = document.getElementById(`section-${i}`);
        if (sectionEl) sectionEl.classList.add('hidden');
    }

    // Show current section
    const currentSectionEl = document.getElementById(`section-${section}`);
    if (currentSectionEl) currentSectionEl.classList.remove('hidden');

    // Update tabs
    const tabs = document.querySelectorAll('.section-tab');
    tabs.forEach((tab, index) => {
        tab.classList.toggle('active', index === section - 1);
    });

    currentSection = section;

    // Update buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');

    if (prevBtn) {
        prevBtn.disabled = section === 1;
    }

    if (nextBtn && submitBtn) {
        if (section === totalSections) {
            nextBtn.classList.add('hidden');
            submitBtn.classList.remove('hidden');
        } else {
            nextBtn.classList.remove('hidden');
            submitBtn.classList.add('hidden');
        }
    }

    updateProgress();
}

function updateProgress() {
    const percent = Math.round((currentSection / totalSections) * 100);
    const currentSectionEl = document.getElementById('current-section');
    const progressPercentEl = document.getElementById('progress-percent');
    const progressFillEl = document.getElementById('progress-fill');

    if (currentSectionEl) currentSectionEl.textContent = currentSection;
    if (progressPercentEl) progressPercentEl.textContent = percent + '%';
    if (progressFillEl) progressFillEl.style.width = percent + '%';
}

function submitAssessment() {
    // Validate all sections before submission
    for (let i = 1; i <= totalSections; i++) {
        const validation = validateSection(i);
        if (!validation.valid) {
            // Go to the first section with errors
            goToSection(i);
            showValidationErrors(validation.errors);
            return;
        }
    }

    const form = document.getElementById('assessment-form');
    if (!form) return;

    const formData = new FormData(form);
    const data = {};
    for (const [key, value] of formData.entries()) {
        data[key] = value;
    }

    // Calculate score
    const result = calculateNeedScore(data);
    result.id = 'ASSESS-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    result.createdAt = new Date().toISOString();

    // Save assessment
    saveAssessment(result);

    // Redirect to results
    window.location.href = `results.html?id=${result.id}`;
}

// ============================================
// Results Page Functions
// ============================================

function loadResults(id) {
    const result = getAssessmentById(id);
    if (!result) {
        document.querySelector('.results-container').innerHTML = 
            '<div class="error-message"><p>لم يتم العثور على النتائج</p><a href="index.html" class="btn btn-primary">العودة للصفحة الرئيسية</a></div>';
        return;
    }

    // Display score
    const scoreValue = document.getElementById('score-value');
    const categoryBadge = document.getElementById('category-badge');
    const categoryText = document.getElementById('category-text');
    const caseId = document.getElementById('case-id');
    const caseDate = document.getElementById('case-date');

    if (scoreValue) scoreValue.textContent = result.score;
    if (categoryText) categoryText.textContent = result.categoryArabic;
    if (caseId) caseId.textContent = result.id;
    if (caseDate) caseDate.textContent = new Date(result.createdAt).toLocaleDateString('ar-SA');

    // Set category badge color
    if (categoryBadge) {
        categoryBadge.className = 'category-badge ' + result.category;
    }

    // Set score color
    const scoreNumber = document.getElementById('score-value');
    if (scoreNumber) {
        if (result.score >= 61) scoreNumber.style.color = 'var(--red-600)';
        else if (result.score >= 21) scoreNumber.style.color = 'var(--orange-600)';
        else scoreNumber.style.color = 'var(--green-600)';
    }

    // Update circular progress
    updateCircularProgress(result.score);

    // Create charts
    createBreakdownChart(result.breakdown);
    createPieChart(result.breakdown);
    createBreakdownDetails(result.breakdown);
    createRecommendations(result.recommendations);
}

function updateCircularProgress(score) {
    const circle = document.getElementById('progress-circle');
    if (!circle) return;

    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = offset;

    // Set color
    if (score >= 61) circle.style.stroke = 'var(--red-600)';
    else if (score >= 21) circle.style.stroke = 'var(--orange-600)';
    else circle.style.stroke = 'var(--green-600)';
}

function createBreakdownChart(breakdown) {
    const ctx = document.getElementById('breakdown-chart');
    if (!ctx) return;

    const breakdownData = [
        { name: 'الحالة الصحية', value: breakdown.health, max: 25 },
        { name: 'الدخل', value: breakdown.income, max: 25 },
        { name: 'السكن والاستقرار', value: breakdown.housing, max: 20 },
        { name: 'بنية الأسرة', value: breakdown.familyStructure, max: 15 },
        { name: 'الديون والضغط المالي', value: breakdown.debts, max: 10 },
        { name: 'الوصول للخدمات', value: breakdown.services, max: 5 },
    ];

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: breakdownData.map(d => d.name),
            datasets: [{
                label: 'الدرجة',
                data: breakdownData.map(d => d.value),
                backgroundColor: '#f97316', // Orange color
            }]
        },
        options: {
            indexAxis: 'y',
            scales: {
                x: {
                    max: 25,
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function createPieChart(breakdown) {
    const ctx = document.getElementById('pie-chart');
    if (!ctx) return;

    const pieData = [
        { name: 'الحالة الصحية', value: breakdown.health },
        { name: 'الدخل', value: breakdown.income },
        { name: 'السكن والاستقرار', value: breakdown.housing },
        { name: 'بنية الأسرة', value: breakdown.familyStructure },
        { name: 'الديون والضغط المالي', value: breakdown.debts },
        { name: 'الوصول للخدمات', value: breakdown.services },
    ];

    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: pieData.map(d => d.name),
            datasets: [{
                data: pieData.map(d => d.value),
                backgroundColor: [
                    '#ef4444',
                    '#f97316',
                    '#f59e0b',
                    '#eab308',
                    '#84cc16',
                    '#22c55e',
                ]
            }]
        },
        options: {
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            maintainAspectRatio: false,
            responsive: true
        }
    });
}

function createBreakdownDetails(breakdown) {
    const container = document.getElementById('breakdown-grid');
    if (!container) return;

    const breakdownData = [
        { name: 'الحالة الصحية', value: breakdown.health, percentage: 25 },
        { name: 'الدخل', value: breakdown.income, percentage: 25 },
        { name: 'السكن والاستقرار', value: breakdown.housing, percentage: 20 },
        { name: 'بنية الأسرة', value: breakdown.familyStructure, percentage: 15 },
        { name: 'الديون والضغط المالي', value: breakdown.debts, percentage: 10 },
        { name: 'الوصول للخدمات', value: breakdown.services, percentage: 5 },
    ];

    container.innerHTML = breakdownData.map(item => {
        const contribution = (item.value / item.percentage) * 100;
        let explanation = '';
        if (item.name === 'الحالة الصحية') {
            explanation = item.value > 20 ? 'الحالة الصحية تتطلب اهتماماً عاجلاً' : 
                         item.value > 10 ? 'الحالة الصحية تحتاج متابعة' : 'الحالة الصحية مستقرة نسبياً';
        } else if (item.name === 'الدخل') {
            explanation = item.value > 20 ? 'الدخل منخفض جداً ويتطلب دعم مالي' : 
                         item.value > 10 ? 'الدخل محدود ويحتاج تحسين' : 'الدخل مقبول نسبياً';
        } else if (item.name === 'السكن والاستقرار') {
            explanation = item.value > 15 ? 'السكن غير مستقر ويتطلب تدخل عاجل' : 
                         item.value > 8 ? 'السكن يحتاج تحسين' : 'السكن مستقر';
        } else if (item.name === 'بنية الأسرة') {
            explanation = item.value > 12 ? 'الأسرة لديها أعباء عالية' : 
                         item.value > 6 ? 'الأسرة تحتاج دعم' : 'بنية الأسرة مستقرة';
        } else if (item.name === 'الديون والضغط المالي') {
            explanation = item.value > 7 ? 'الديون عالية وتتطلب تدخل' : 
                         item.value > 3 ? 'يوجد ضغط مالي' : 'الوضع المالي مقبول';
        } else if (item.name === 'الوصول للخدمات') {
            explanation = item.value > 3 ? 'الوصول للخدمات صعب' : 
                         item.value > 1 ? 'الوصول للخدمات محدود' : 'الوصول للخدمات جيد';
        }

        return `
            <div class="breakdown-item">
                <div class="breakdown-item-header">
                    <h3 class="breakdown-item-title">${item.name}</h3>
                    <span class="breakdown-item-value">${item.value.toFixed(1)}</span>
                </div>
                <div class="breakdown-item-progress">
                    <div class="breakdown-item-progress-fill" style="width: ${contribution}%"></div>
                </div>
                <div class="breakdown-item-text">
                    <div>الوزن: ${item.percentage}% | المساهمة: ${contribution.toFixed(1)}%</div>
                    <div style="margin-top: 0.5rem;">${explanation}</div>
                </div>
            </div>
        `;
    }).join('');
}

function createRecommendations(recommendations) {
    const container = document.getElementById('recommendations-list');
    if (!container) return;

    container.innerHTML = recommendations.map((rec, index) => `
        <div class="recommendation-item">
            <span class="recommendation-number">${index + 1}</span>
            <p class="recommendation-text">${rec}</p>
        </div>
    `).join('');
}

// ============================================
// Admin Page Functions
// ============================================

function loadAdminPage() {
    const assessments = getAllAssessments();
    updateAdminStats(assessments);
    renderCasesTable(assessments);

    // Setup filters
    const highNeedFilter = document.getElementById('high-need-filter');
    const sortBy = document.getElementById('sort-by');
    const sortOrder = document.getElementById('sort-order');
    const searchInput = document.getElementById('search-input');

    const applyFilters = () => {
        let filtered = [...assessments];

        if (highNeedFilter && highNeedFilter.checked) {
            filtered = filtered.filter(a => a.score >= 61);
        }

        if (searchInput && searchInput.value) {
            const term = searchInput.value.toLowerCase();
            filtered = filtered.filter(a => 
                a.id.toLowerCase().includes(term) ||
                a.categoryArabic.toLowerCase().includes(term)
            );
        }

        const sortByValue = sortBy ? sortBy.value : 'score';
        const sortOrderValue = sortOrder ? sortOrder.value : 'desc';

        filtered.sort((a, b) => {
            let aValue, bValue;
            switch (sortByValue) {
                case 'score':
                    aValue = a.score;
                    bValue = b.score;
                    break;
                case 'familySize':
                    aValue = a.data.familySize;
                    bValue = b.data.familySize;
                    break;
                case 'income':
                    aValue = a.data.monthlyIncome;
                    bValue = b.data.monthlyIncome;
                    break;
                case 'date':
                    aValue = new Date(a.createdAt).getTime();
                    bValue = new Date(b.createdAt).getTime();
                    break;
                default:
                    return 0;
            }

            return sortOrderValue === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
        });

        renderCasesTable(filtered);
    };

    if (highNeedFilter) highNeedFilter.addEventListener('change', applyFilters);
    if (sortBy) sortBy.addEventListener('change', applyFilters);
    if (sortOrder) sortOrder.addEventListener('change', applyFilters);
    if (searchInput) searchInput.addEventListener('input', applyFilters);
}

function updateAdminStats(assessments) {
    const totalCases = document.getElementById('total-cases');
    const statHigh = document.getElementById('stat-high');
    const statMedium = document.getElementById('stat-medium');
    const statLow = document.getElementById('stat-low');
    const statAvg = document.getElementById('stat-avg');

    if (totalCases) totalCases.textContent = assessments.length;
    if (statHigh) statHigh.textContent = assessments.filter(a => a.score >= 61).length;
    if (statMedium) statMedium.textContent = assessments.filter(a => a.score >= 21 && a.score < 61).length;
    if (statLow) statLow.textContent = assessments.filter(a => a.score < 21).length;
    if (statAvg) {
        const avg = assessments.length > 0 
            ? Math.round(assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length)
            : 0;
        statAvg.textContent = avg;
    }
}

function renderCasesTable(assessments) {
    const tbody = document.getElementById('cases-tbody');
    if (!tbody) return;

    if (assessments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">لا توجد حالات متطابقة مع المرشحات</td></tr>';
        return;
    }

    tbody.innerHTML = assessments.map(assessment => {
        const scoreClass = assessment.score >= 61 ? 'high' : assessment.score >= 21 ? 'medium' : 'low';
        const categoryClass = assessment.category === 'high' ? 'high' : assessment.category === 'medium' ? 'medium' : 'low';

        return `
            <tr onclick="viewCaseDetails('${assessment.id}')">
                <td class="font-mono text-sm">${assessment.id.substring(0, 12)}...</td>
                <td>
                    <span class="score-badge ${scoreClass}">${assessment.score}</span>
                </td>
                <td>
                    <span class="category-badge-small ${categoryClass}">${assessment.categoryArabic}</span>
                </td>
                <td>${assessment.data.familySize}</td>
                <td>${parseFloat(assessment.data.monthlyIncome).toLocaleString()} ريال</td>
                <td class="text-sm text-gray-600">${new Date(assessment.createdAt).toLocaleDateString('ar-SA')}</td>
                <td>
                    <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); viewCaseDetails('${assessment.id}')">
                        عرض التفاصيل
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function viewCaseDetails(id) {
    const assessment = getAssessmentById(id);
    if (!assessment) return;

    const modal = document.getElementById('detail-modal');
    const modalBody = document.getElementById('modal-body');
    if (!modal || !modalBody) return;

    const scoreClass = assessment.score >= 61 ? 'high' : assessment.score >= 21 ? 'medium' : 'low';

    modalBody.innerHTML = `
        <div class="grid md:grid-cols-2 gap-6 mb-6">
            <div>
                <h3 class="font-bold text-lg mb-2">معلومات عامة</h3>
                <div class="space-y-2 text-sm">
                    <p><span class="font-semibold">رقم الحالة:</span> ${assessment.id}</p>
                    <p><span class="font-semibold">الدرجة:</span> <span class="font-bold score-badge ${scoreClass}">${assessment.score}</span></p>
                    <p><span class="font-semibold">الفئة:</span> ${assessment.categoryArabic}</p>
                    <p><span class="font-semibold">التاريخ:</span> ${new Date(assessment.createdAt).toLocaleString('ar-SA')}</p>
                </div>
            </div>
            <div>
                <h3 class="font-bold text-lg mb-2">بيانات الأسرة</h3>
                <div class="space-y-2 text-sm">
                    <p><span class="font-semibold">عدد الأفراد:</span> ${assessment.data.familySize}</p>
                    <p><span class="font-semibold">الأطفال:</span> ${assessment.data.childrenCount}</p>
                    <p><span class="font-semibold">كبار السن:</span> ${assessment.data.elderlyCount}</p>
                    <p><span class="font-semibold">ذوي الإعاقة:</span> ${assessment.data.disabledCount}</p>
                </div>
            </div>
        </div>
        <div class="mb-6">
            <h3 class="font-bold text-lg mb-2">التوصيات</h3>
            <ul class="list-disc list-inside space-y-1 text-sm">
                ${assessment.recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
        </div>
        <div class="flex gap-4">
            <a href="results.html?id=${assessment.id}" class="btn btn-primary">عرض التقرير الكامل</a>
            <button onclick="closeModal()" class="btn btn-secondary">إغلاق</button>
        </div>
    `;

    modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('detail-modal');
    if (modal) modal.classList.remove('active');
}

// ============================================
// Analytics Page Functions
// ============================================

function loadAnalytics() {
    const assessments = getAllAssessments();
    
    const totalEl = document.getElementById('analytics-total');
    const avgEl = document.getElementById('analytics-avg');
    const highEl = document.getElementById('analytics-high');
    const healthEl = document.getElementById('analytics-health');
    const housingEl = document.getElementById('analytics-housing');

    if (totalEl) totalEl.textContent = assessments.length;
    if (avgEl) {
        const avg = assessments.length > 0 
            ? Math.round(assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length)
            : 0;
        avgEl.textContent = avg;
    }
    if (highEl) highEl.textContent = assessments.filter(a => a.score >= 61).length;
    if (healthEl) {
        healthEl.textContent = assessments.filter(a => 
            a.data.hasChronicDiseases === 'true' || a.data.hasChronicDiseases === true ||
            a.data.hasDisabilities === 'true' || a.data.hasDisabilities === true
        ).length;
    }
    if (housingEl) {
        housingEl.textContent = assessments.filter(a => 
            a.data.evictionRisk === 'true' || a.data.evictionRisk === true ||
            a.data.housingType === 'no_fixed_housing'
        ).length;
    }

    // Create charts
    createScoreDistributionChart(assessments);
    createIncomeChart(assessments);
    createMedicalChart(assessments);
    createHousingChart(assessments);
    createFactorsChart(assessments);
    createIncomeSourceChart(assessments);
}

function createScoreDistributionChart(assessments) {
    const ctx = document.getElementById('score-distribution-chart');
    if (!ctx) return;

    const data = [
        { range: '0-20', count: assessments.filter(a => a.score <= 20).length, label: 'منخفض' },
        { range: '21-40', count: assessments.filter(a => a.score > 20 && a.score <= 40).length, label: 'متوسط منخفض' },
        { range: '41-60', count: assessments.filter(a => a.score > 40 && a.score <= 60).length, label: 'متوسط' },
        { range: '61-80', count: assessments.filter(a => a.score > 60 && a.score <= 80).length, label: 'شديد' },
        { range: '81-100', count: assessments.filter(a => a.score > 80).length, label: 'شديد جداً' },
    ];

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.label),
            datasets: [{
                label: 'عدد الحالات',
                data: data.map(d => d.count),
                backgroundColor: '#f97316', // Orange color
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function createIncomeChart(assessments) {
    const ctx = document.getElementById('income-chart');
    if (!ctx) return;

    const low = assessments.filter(a => a.score <= 20);
    const medium = assessments.filter(a => a.score > 20 && a.score <= 60);
    const high = assessments.filter(a => a.score > 60);

    const data = [
        {
            category: 'احتياج منخفض',
            average: low.length > 0 ? Math.round(low.reduce((sum, a) => sum + (parseFloat(a.data.monthlyIncome) || 0), 0) / low.length) : 0
        },
        {
            category: 'احتياج متوسط',
            average: medium.length > 0 ? Math.round(medium.reduce((sum, a) => sum + (parseFloat(a.data.monthlyIncome) || 0), 0) / medium.length) : 0
        },
        {
            category: 'احتياج شديد',
            average: high.length > 0 ? Math.round(high.reduce((sum, a) => sum + (parseFloat(a.data.monthlyIncome) || 0), 0) / high.length) : 0
        },
    ];

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.category),
            datasets: [{
                label: 'متوسط الدخل الشهري (ريال)',
                data: data.map(d => d.average),
                backgroundColor: '#f97316', // Orange color
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function createMedicalChart(assessments) {
    const ctx = document.getElementById('medical-chart');
    if (!ctx) return;

    const withIssues = assessments.filter(a => 
        a.data.hasChronicDiseases === 'true' || a.data.hasChronicDiseases === true ||
        a.data.hasDisabilities === 'true' || a.data.hasDisabilities === true
    ).length;
    const withoutIssues = assessments.length - withIssues;

    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['أمراض مزمنة/إعاقات', 'لا توجد مشاكل صحية'],
            datasets: [{
                data: [withIssues, withoutIssues],
                backgroundColor: ['#ef4444', '#22c55e']
            }]
        }
    });
}

function createHousingChart(assessments) {
    const ctx = document.getElementById('housing-chart');
    if (!ctx) return;

    const data = [
        { name: 'بدون سكن ثابت', count: assessments.filter(a => a.data.housingType === 'no_fixed_housing').length },
        { name: 'سكن مشترك', count: assessments.filter(a => a.data.housingType === 'shared').length },
        { name: 'خطر إخلاء', count: assessments.filter(a => a.data.evictionRisk === 'true' || a.data.evictionRisk === true).length },
        { name: 'سكن متهالك', count: assessments.filter(a => a.data.housingCondition === 'poor').length },
    ];

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.name),
            datasets: [{
                label: 'عدد الحالات',
                data: data.map(d => d.count),
                backgroundColor: '#f97316', // Orange color
            }]
        },
        options: {
            indexAxis: 'y',
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });
}

function createFactorsChart(assessments) {
    const ctx = document.getElementById('factors-chart');
    if (!ctx) return;

    const factors = [
        {
            name: 'الحالة الصحية',
            average: assessments.length > 0
                ? Math.round((assessments.reduce((sum, a) => sum + a.breakdown.health, 0) / assessments.length) * 10) / 10
                : 0,
        },
        {
            name: 'الدخل',
            average: assessments.length > 0
                ? Math.round((assessments.reduce((sum, a) => sum + a.breakdown.income, 0) / assessments.length) * 10) / 10
                : 0,
        },
        {
            name: 'السكن والاستقرار',
            average: assessments.length > 0
                ? Math.round((assessments.reduce((sum, a) => sum + a.breakdown.housing, 0) / assessments.length) * 10) / 10
                : 0,
        },
        {
            name: 'بنية الأسرة',
            average: assessments.length > 0
                ? Math.round((assessments.reduce((sum, a) => sum + a.breakdown.familyStructure, 0) / assessments.length) * 10) / 10
                : 0,
        },
        {
            name: 'الديون',
            average: assessments.length > 0
                ? Math.round((assessments.reduce((sum, a) => sum + a.breakdown.debts, 0) / assessments.length) * 10) / 10
                : 0,
        },
        {
            name: 'الوصول للخدمات',
            average: assessments.length > 0
                ? Math.round((assessments.reduce((sum, a) => sum + a.breakdown.services, 0) / assessments.length) * 10) / 10
                : 0,
        },
    ].sort((a, b) => b.average - a.average);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: factors.map(f => f.name),
            datasets: [{
                label: 'متوسط المساهمة',
                data: factors.map(f => f.average),
                backgroundColor: '#f97316', // Orange color
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function createIncomeSourceChart(assessments) {
    const ctx = document.getElementById('income-source-chart');
    if (!ctx) return;

    const data = [
        { name: 'راتب', count: assessments.filter(a => a.data.incomeSource === 'salary').length },
        { name: 'دعم حكومي', count: assessments.filter(a => a.data.incomeSource === 'government_support').length },
        { name: 'عمل مؤقت', count: assessments.filter(a => a.data.incomeSource === 'temporary_work').length },
        { name: 'غير محدد', count: assessments.filter(a => a.data.incomeSource === 'unspecified').length },
    ];

    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: data.map(d => d.name),
            datasets: [{
                data: data.map(d => d.count),
                backgroundColor: ['#ef4444', '#f97316', '#f59e0b', '#eab308']
            }]
        }
    });
}

// ============================================
// Initialize on page load
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize assessment form if on assessment page
    if (document.getElementById('assessment-form')) {
        initAssessmentForm();
    }

    // Load results if on results page
    if (document.getElementById('score-value')) {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        if (id) loadResults(id);
    }

    // Close modal on outside click
    const modal = document.getElementById('detail-modal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
});

