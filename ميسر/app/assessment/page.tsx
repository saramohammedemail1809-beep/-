'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AssessmentData } from '@/types/assessment'

export default function AssessmentPage() {
  const router = useRouter()
  const [currentSection, setCurrentSection] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<AssessmentData>({
    // Section 1
    familySize: 1,
    childrenCount: 0,
    elderlyCount: 0,
    disabledCount: 0,
    breadwinners: 'one',
    educationLevel: 'none',
    // Section 2
    monthlyIncome: 0,
    incomeSource: 'unspecified',
    incomeStability: 'stable',
    workersCount: 0,
    unemploymentMonths: 0,
    // Section 3
    housingType: 'rented',
    housingCondition: 'average',
    rentValue: 0,
    evictionRisk: false,
    // Section 4
    hasChronicDiseases: false,
    chronicDiseaseDetails: '',
    hasDisabilities: false,
    monthlyTreatmentCost: 0,
    needsContinuousTreatment: false,
    // Section 5
    monthlyDebts: 0,
    overdueBills: 0,
    overdueRent: 0,
    emergencyFinancialObligations: false,
    // Section 6
    distanceToHospital: 0,
    distanceToSchool: 0,
    distanceToSupermarket: 0,
    distanceToTransport: 0,
    hasCar: false,
    // Section 7
    jobLoss: false,
    breadwinnerDeath: false,
    healthCrisis: false,
    majorAccident: false,
  })

  const sections = [
    { id: 1, title: 'بيانات الأسرة', icon: '👨‍👩‍👧‍👦' },
    { id: 2, title: 'الدخل والعمل', icon: '💰' },
    { id: 3, title: 'السكن', icon: '🏠' },
    { id: 4, title: 'الحالة الصحية', icon: '🏥' },
    { id: 5, title: 'الالتزامات المالية', icon: '💳' },
    { id: 6, title: 'الوصول للخدمات', icon: '🚗' },
    { id: 7, title: 'أزمات طارئة', icon: '⚠️' },
  ]

  const handleInputChange = (field: keyof AssessmentData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const validateSection = (section: number): boolean => {
    switch (section) {
      case 1:
        return formData.familySize >= 1 && formData.childrenCount >= 0 && 
               formData.elderlyCount >= 0 && formData.disabledCount >= 0
      case 2:
        return formData.monthlyIncome >= 0 && formData.workersCount >= 0 && 
               formData.unemploymentMonths >= 0
      case 3:
        return formData.rentValue >= 0
      case 4:
        return formData.monthlyTreatmentCost >= 0
      case 5:
        return formData.monthlyDebts >= 0 && formData.overdueBills >= 0 && 
               formData.overdueRent >= 0
      case 6:
        return formData.distanceToHospital >= 0 && formData.distanceToSchool >= 0 && 
               formData.distanceToSupermarket >= 0 && formData.distanceToTransport >= 0
      case 7:
        return true
      default:
        return true
    }
  }

  const handleNext = () => {
    if (validateSection(currentSection) && currentSection < 7) {
      setCurrentSection(currentSection + 1)
    }
  }

  const handlePrevious = () => {
    if (currentSection > 1) {
      setCurrentSection(currentSection - 1)
    }
  }

  const handleSubmit = async () => {
    if (!validateSection(7)) return
    
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      if (response.ok) {
        const result = await response.json()
        router.push(`/results/${result.id}`)
      } else {
        alert('حدث خطأ أثناء إرسال البيانات')
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error('Error submitting assessment:', error)
      alert('حدث خطأ أثناء إرسال البيانات')
      setIsSubmitting(false)
    }
  }

  const renderSection = () => {
    switch (currentSection) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-blue-dark mb-6">بيانات الأسرة</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-2">عدد أفراد الأسرة *</label>
              <input
                type="number"
                min="1"
                value={formData.familySize}
                onChange={(e) => handleInputChange('familySize', parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">عدد الأطفال</label>
              <input
                type="number"
                min="0"
                value={formData.childrenCount}
                onChange={(e) => handleInputChange('childrenCount', parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">عدد كبار السن</label>
              <input
                type="number"
                min="0"
                value={formData.elderlyCount}
                onChange={(e) => handleInputChange('elderlyCount', parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">عدد ذوي الإعاقة</label>
              <input
                type="number"
                min="0"
                value={formData.disabledCount}
                onChange={(e) => handleInputChange('disabledCount', parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">عدد المعيلين</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="one"
                    checked={formData.breadwinners === 'one'}
                    onChange={(e) => handleInputChange('breadwinners', e.target.value)}
                    className="ml-2"
                  />
                  معيل واحد
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="two"
                    checked={formData.breadwinners === 'two'}
                    onChange={(e) => handleInputChange('breadwinners', e.target.value)}
                    className="ml-2"
                  />
                  معيلان
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">المستوى التعليمي لأفراد الأسرة</label>
              <select
                value={formData.educationLevel}
                onChange={(e) => handleInputChange('educationLevel', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              >
                <option value="none">بدون تعليم</option>
                <option value="primary">ابتدائي</option>
                <option value="middle">متوسط</option>
                <option value="secondary">ثانوي</option>
                <option value="university">جامعي</option>
              </select>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-blue-dark mb-6">الدخل والعمل</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-2">الدخل الشهري الإجمالي (ريال)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.monthlyIncome}
                onChange={(e) => handleInputChange('monthlyIncome', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">مصدر الدخل</label>
              <select
                value={formData.incomeSource}
                onChange={(e) => handleInputChange('incomeSource', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              >
                <option value="salary">راتب</option>
                <option value="government_support">دعم حكومي</option>
                <option value="temporary_work">عمل مؤقت</option>
                <option value="unspecified">غير محدد</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">هل الدخل ثابت أم متذبذب؟</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="stable"
                    checked={formData.incomeStability === 'stable'}
                    onChange={(e) => handleInputChange('incomeStability', e.target.value)}
                    className="ml-2"
                  />
                  ثابت
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="unstable"
                    checked={formData.incomeStability === 'unstable'}
                    onChange={(e) => handleInputChange('incomeStability', e.target.value)}
                    className="ml-2"
                  />
                  متذبذب
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">عدد العاملين في الأسرة</label>
              <input
                type="number"
                min="0"
                value={formData.workersCount}
                onChange={(e) => handleInputChange('workersCount', parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">مدة البطالة بالأشهر</label>
              <input
                type="number"
                min="0"
                value={formData.unemploymentMonths}
                onChange={(e) => handleInputChange('unemploymentMonths', parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-blue-dark mb-6">السكن</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-2">نوع السكن</label>
              <select
                value={formData.housingType}
                onChange={(e) => handleInputChange('housingType', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              >
                <option value="owned">ملك</option>
                <option value="rented">إيجار</option>
                <option value="shared">مشترك</option>
                <option value="no_fixed_housing">بدون سكن ثابت</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">حالة السكن</label>
              <select
                value={formData.housingCondition}
                onChange={(e) => handleInputChange('housingCondition', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              >
                <option value="good">جيد</option>
                <option value="average">متوسط</option>
                <option value="poor">متهالك</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">قيمة الإيجار (ريال)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.rentValue}
                onChange={(e) => handleInputChange('rentValue', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">هل يوجد خطر إخلاء؟</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.evictionRisk === true}
                    onChange={() => handleInputChange('evictionRisk', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.evictionRisk === false}
                    onChange={() => handleInputChange('evictionRisk', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-blue-dark mb-6">الحالة الصحية</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-2">وجود أمراض مزمنة</label>
              <div className="flex gap-4 mt-2 mb-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.hasChronicDiseases === true}
                    onChange={() => handleInputChange('hasChronicDiseases', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.hasChronicDiseases === false}
                    onChange={() => handleInputChange('hasChronicDiseases', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
              {formData.hasChronicDiseases && (
                <textarea
                  placeholder="اذكر نوع المرض وشدته"
                  value={formData.chronicDiseaseDetails || ''}
                  onChange={(e) => handleInputChange('chronicDiseaseDetails', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
                  rows={3}
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">وجود إعاقات جسدية أو ذهنية</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.hasDisabilities === true}
                    onChange={() => handleInputChange('hasDisabilities', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.hasDisabilities === false}
                    onChange={() => handleInputChange('hasDisabilities', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">تكلفة العلاج الشهرية (ريال)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.monthlyTreatmentCost}
                onChange={(e) => handleInputChange('monthlyTreatmentCost', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">الحاجة إلى علاج مستمر</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.needsContinuousTreatment === true}
                    onChange={() => handleInputChange('needsContinuousTreatment', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.needsContinuousTreatment === false}
                    onChange={() => handleInputChange('needsContinuousTreatment', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-blue-dark mb-6">الالتزامات المالية</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-2">قيمة الديون الشهرية (ريال)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.monthlyDebts}
                onChange={(e) => handleInputChange('monthlyDebts', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">قيمة الفواتير المتأخرة (ريال)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.overdueBills}
                onChange={(e) => handleInputChange('overdueBills', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">قيمة الإيجار المتأخر (ريال)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.overdueRent}
                onChange={(e) => handleInputChange('overdueRent', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">التزامات مالية طارئة</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.emergencyFinancialObligations === true}
                    onChange={() => handleInputChange('emergencyFinancialObligations', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.emergencyFinancialObligations === false}
                    onChange={() => handleInputChange('emergencyFinancialObligations', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>
          </div>
        )

      case 6:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-blue-dark mb-6">الوصول للخدمات</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-2">المسافة إلى أقرب مستشفى (كم)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={formData.distanceToHospital}
                onChange={(e) => handleInputChange('distanceToHospital', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">المسافة إلى أقرب مدرسة (كم)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={formData.distanceToSchool}
                onChange={(e) => handleInputChange('distanceToSchool', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">المسافة إلى أقرب سوبرماركت (كم)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={formData.distanceToSupermarket}
                onChange={(e) => handleInputChange('distanceToSupermarket', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">المسافة إلى أقرب وسيلة نقل (كم)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={formData.distanceToTransport}
                onChange={(e) => handleInputChange('distanceToTransport', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">هل تمتلك الأسرة سيارة؟</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.hasCar === true}
                    onChange={() => handleInputChange('hasCar', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.hasCar === false}
                    onChange={() => handleInputChange('hasCar', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>
          </div>
        )

      case 7:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-blue-dark mb-6">أزمات طارئة</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-2">فقدان العمل</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.jobLoss === true}
                    onChange={() => handleInputChange('jobLoss', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.jobLoss === false}
                    onChange={() => handleInputChange('jobLoss', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">وفاة معيل</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.breadwinnerDeath === true}
                    onChange={() => handleInputChange('breadwinnerDeath', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.breadwinnerDeath === false}
                    onChange={() => handleInputChange('breadwinnerDeath', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">كارثة صحية</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.healthCrisis === true}
                    onChange={() => handleInputChange('healthCrisis', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.healthCrisis === false}
                    onChange={() => handleInputChange('healthCrisis', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">حادث أو صدمة كبيرة</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="yes"
                    checked={formData.majorAccident === true}
                    onChange={() => handleInputChange('majorAccident', true)}
                    className="ml-2"
                  />
                  نعم
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="no"
                    checked={formData.majorAccident === false}
                    onChange={() => handleInputChange('majorAccident', false)}
                    className="ml-2"
                  />
                  لا
                </label>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-dark text-white py-4 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold">منصة تقييم احتياج الأسر</Link>
            <nav className="flex gap-6">
              <Link href="/" className="hover:text-accent-DEFAULT transition">الرئيسية</Link>
              <Link href="/admin" className="hover:text-accent-DEFAULT transition">لوحة التحكم</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-700">القسم {currentSection} من {sections.length}</span>
            <span className="text-sm font-semibold text-gray-700">{Math.round((currentSection / sections.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-accent-DEFAULT h-3 rounded-full transition-all duration-300"
              style={{ width: `${(currentSection / sections.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setCurrentSection(section.id)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                currentSection === section.id
                  ? 'bg-accent-DEFAULT text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="ml-2">{section.icon}</span>
              {section.title}
            </button>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          {renderSection()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between gap-4">
          <button
            onClick={handlePrevious}
            disabled={currentSection === 1}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              currentSection === 1
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            ← السابق
          </button>
          
          {currentSection < 7 ? (
            <button
              onClick={handleNext}
              className="px-6 py-3 bg-accent-DEFAULT text-white rounded-lg font-semibold hover:bg-accent-dark transition-all shadow-lg"
            >
              التالي →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-3 bg-blue-dark text-white rounded-lg font-semibold hover:bg-blue-DEFAULT transition-all shadow-lg disabled:opacity-50"
            >
              {isSubmitting ? 'جاري الحساب...' : 'احسب درجة الاحتياج'}
            </button>
          )}
        </div>
      </main>
    </div>
  )
}

