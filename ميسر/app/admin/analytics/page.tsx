'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AssessmentResult } from '@/types/assessment'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'

export default function AnalyticsPage() {
  const [assessments, setAssessments] = useState<AssessmentResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssessments()
  }, [])

  const fetchAssessments = async () => {
    try {
      const response = await fetch('/api/assessments')
      if (response.ok) {
        const data = await response.json()
        setAssessments(data)
      }
    } catch (error) {
      console.error('Error fetching assessments:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-DEFAULT mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل البيانات...</p>
        </div>
      </div>
    )
  }

  // Score Distribution
  const scoreDistribution = [
    { range: '0-20', count: assessments.filter(a => a.score <= 20).length, label: 'منخفض' },
    { range: '21-40', count: assessments.filter(a => a.score > 20 && a.score <= 40).length, label: 'متوسط منخفض' },
    { range: '41-60', count: assessments.filter(a => a.score > 40 && a.score <= 60).length, label: 'متوسط' },
    { range: '61-80', count: assessments.filter(a => a.score > 60 && a.score <= 80).length, label: 'شديد' },
    { range: '81-100', count: assessments.filter(a => a.score > 80).length, label: 'شديد جداً' },
  ]

  // Average Income by Category
  const incomeByCategory = [
    {
      category: 'احتياج منخفض',
      average: assessments.filter(a => a.score <= 20).length > 0
        ? Math.round(assessments.filter(a => a.score <= 20).reduce((sum, a) => sum + a.data.monthlyIncome, 0) / assessments.filter(a => a.score <= 20).length)
        : 0,
    },
    {
      category: 'احتياج متوسط',
      average: assessments.filter(a => a.score > 20 && a.score <= 60).length > 0
        ? Math.round(assessments.filter(a => a.score > 20 && a.score <= 60).reduce((sum, a) => sum + a.data.monthlyIncome, 0) / assessments.filter(a => a.score > 20 && a.score <= 60).length)
        : 0,
    },
    {
      category: 'احتياج شديد',
      average: assessments.filter(a => a.score > 60).length > 0
        ? Math.round(assessments.filter(a => a.score > 60).reduce((sum, a) => sum + a.data.monthlyIncome, 0) / assessments.filter(a => a.score > 60).length)
        : 0,
    },
  ]

  // Common Medical Conditions
  const medicalConditions = assessments.filter(a => a.data.hasChronicDiseases || a.data.hasDisabilities).length
  const noMedicalIssues = assessments.length - medicalConditions

  const medicalData = [
    { name: 'أمراض مزمنة/إعاقات', value: medicalConditions },
    { name: 'لا توجد مشاكل صحية', value: noMedicalIssues },
  ]

  // Housing Issues
  const housingIssues = [
    { name: 'بدون سكن ثابت', count: assessments.filter(a => a.data.housingType === 'no_fixed_housing').length },
    { name: 'سكن مشترك', count: assessments.filter(a => a.data.housingType === 'shared').length },
    { name: 'خطر إخلاء', count: assessments.filter(a => a.data.evictionRisk).length },
    { name: 'سكن متهالك', count: assessments.filter(a => a.data.housingCondition === 'poor').length },
  ]

  // Top Contributing Factors
  const factorContributions = [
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
  ].sort((a, b) => b.average - a.average)

  // Family Size Distribution
  const familySizeData = Array.from({ length: 10 }, (_, i) => i + 1).map(size => ({
    size: `${size} أفراد`,
    count: assessments.filter(a => a.data.familySize === size).length,
  })).filter(item => item.count > 0)

  // Income Source Distribution
  const incomeSourceData = [
    { name: 'راتب', count: assessments.filter(a => a.data.incomeSource === 'salary').length },
    { name: 'دعم حكومي', count: assessments.filter(a => a.data.incomeSource === 'government_support').length },
    { name: 'عمل مؤقت', count: assessments.filter(a => a.data.incomeSource === 'temporary_work').length },
    { name: 'غير محدد', count: assessments.filter(a => a.data.incomeSource === 'unspecified').length },
  ]

  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e']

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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-blue-dark">التحليلات والإحصائيات</h1>
          <div className="text-gray-600">
            إجمالي الحالات: <span className="font-bold text-blue-dark">{assessments.length}</span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-blue-dark mb-2">
              {assessments.length > 0 ? Math.round(assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length) : 0}
            </div>
            <div className="text-gray-600">متوسط درجة الاحتياج</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-red-600 mb-2">
              {assessments.filter(a => a.score >= 61).length}
            </div>
            <div className="text-gray-600">حالات احتياج شديد</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {assessments.filter(a => a.data.hasChronicDiseases || a.data.hasDisabilities).length}
            </div>
            <div className="text-gray-600">حالات صحية حرجة</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {assessments.filter(a => a.data.evictionRisk || a.data.housingType === 'no_fixed_housing').length}
            </div>
            <div className="text-gray-600">مشاكل سكنية</div>
          </div>
        </div>

        {/* Score Distribution */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">توزيع درجات الاحتياج</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={scoreDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#f4b942" name="عدد الحالات" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Average Income by Category */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">متوسط الدخل حسب فئة الاحتياج</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={incomeByCategory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip formatter={(value: number) => `${value.toLocaleString()} ريال`} />
              <Legend />
              <Bar dataKey="average" fill="#2c3e50" name="متوسط الدخل الشهري (ريال)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Medical Conditions */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">الحالات الصحية</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={medicalData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {medicalData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col justify-center">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold">أمراض مزمنة/إعاقات</span>
                    <span className="text-red-600 font-bold">{medicalConditions}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full"
                      style={{ width: `${(medicalConditions / assessments.length) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold">لا توجد مشاكل صحية</span>
                    <span className="text-green-600 font-bold">{noMedicalIssues}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${(noMedicalIssues / assessments.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Housing Issues */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">مشاكل السكن</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={housingIssues} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={150} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#f97316" name="عدد الحالات" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Contributing Factors */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">أهم العوامل المساهمة</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={factorContributions}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="average" fill="#f4b942" name="متوسط المساهمة" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Family Size Distribution */}
        {familySizeData.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-blue-dark mb-6">توزيع حجم الأسرة</h2>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={familySizeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="size" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#3d5a7f" name="عدد الحالات" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Income Source Distribution */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">توزيع مصادر الدخل</h2>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={incomeSourceData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="count"
              >
                {incomeSourceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </main>
    </div>
  )
}

