'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { AssessmentResult } from '@/types/assessment'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function ResultsPage() {
  const params = useParams()
  const router = useRouter()
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await fetch(`/api/assessments/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setResult(data)
        } else {
          router.push('/')
        }
      } catch (error) {
        console.error('Error fetching result:', error)
        router.push('/')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchResult()
    }
  }, [params.id, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-DEFAULT mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل النتائج...</p>
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">لم يتم العثور على النتائج</p>
          <Link href="/" className="text-accent-DEFAULT hover:underline">العودة للصفحة الرئيسية</Link>
        </div>
      </div>
    )
  }

  const scoreColor = result.score >= 61 ? 'text-red-600' : result.score >= 21 ? 'text-orange-600' : 'text-green-600'
  const progressColor = result.score >= 61 ? '#ef4444' : result.score >= 21 ? '#f97316' : '#22c55e'
  const categoryBgColor = result.score >= 61 ? 'bg-red-50 border-red-200' : result.score >= 21 ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'

  // Calculate circumference for circular progress
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (result.score / 100) * circumference

  // Prepare chart data
  const breakdownData = [
    { name: 'الحالة الصحية', value: result.breakdown.health, percentage: 25 },
    { name: 'الدخل', value: result.breakdown.income, percentage: 25 },
    { name: 'السكن والاستقرار', value: result.breakdown.housing, percentage: 20 },
    { name: 'بنية الأسرة', value: result.breakdown.familyStructure, percentage: 15 },
    { name: 'الديون والضغط المالي', value: result.breakdown.debts, percentage: 10 },
    { name: 'الوصول للخدمات', value: result.breakdown.services, percentage: 5 },
  ]

  const pieData = breakdownData.map(item => ({
    name: item.name,
    value: item.value,
  }))

  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e']

  const getFactorExplanation = (name: string, value: number, percentage: number) => {
    const contribution = (value / percentage) * 100
    if (name === 'الحالة الصحية') {
      if (value > 20) return 'الحالة الصحية تتطلب اهتماماً عاجلاً'
      if (value > 10) return 'الحالة الصحية تحتاج متابعة'
      return 'الحالة الصحية مستقرة نسبياً'
    }
    if (name === 'الدخل') {
      if (value > 20) return 'الدخل منخفض جداً ويتطلب دعم مالي'
      if (value > 10) return 'الدخل محدود ويحتاج تحسين'
      return 'الدخل مقبول نسبياً'
    }
    if (name === 'السكن والاستقرار') {
      if (value > 15) return 'السكن غير مستقر ويتطلب تدخل عاجل'
      if (value > 8) return 'السكن يحتاج تحسين'
      return 'السكن مستقر'
    }
    if (name === 'بنية الأسرة') {
      if (value > 12) return 'الأسرة لديها أعباء عالية'
      if (value > 6) return 'الأسرة تحتاج دعم'
      return 'بنية الأسرة مستقرة'
    }
    if (name === 'الديون والضغط المالي') {
      if (value > 7) return 'الديون عالية وتتطلب تدخل'
      if (value > 3) return 'يوجد ضغط مالي'
      return 'الوضع المالي مقبول'
    }
    if (name === 'الوصول للخدمات') {
      if (value > 3) return 'الوصول للخدمات صعب'
      if (value > 1) return 'الوصول للخدمات محدود'
      return 'الوصول للخدمات جيد'
    }
    return ''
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
        {/* Score Display */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Circular Progress */}
            <div className="relative w-48 h-48">
              <svg className="transform -rotate-90 w-48 h-48">
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  stroke="#e5e7eb"
                  strokeWidth="16"
                  fill="none"
                />
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  stroke={progressColor}
                  strokeWidth="16"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className={`text-5xl font-bold ${scoreColor}`}>{result.score}</div>
                  <div className="text-gray-500 text-sm">من 100</div>
                </div>
              </div>
            </div>

            {/* Category and Info */}
            <div className="flex-1 text-center md:text-right">
              <h1 className="text-3xl font-bold text-blue-dark mb-4">نتائج التقييم</h1>
              <div className={`inline-block px-6 py-3 rounded-lg border-2 mb-4 ${categoryBgColor}`}>
                <span className={`text-2xl font-bold ${result.score >= 61 ? 'text-red-600' : result.score >= 21 ? 'text-orange-600' : 'text-green-600'}`}>
                  {result.categoryArabic}
                </span>
              </div>
              <p className="text-gray-600 mb-2">رقم الحالة: {result.id}</p>
              <p className="text-gray-600">تاريخ التقييم: {new Date(result.createdAt).toLocaleDateString('ar-SA')}</p>
            </div>
          </div>
        </div>

        {/* Breakdown Chart */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">تفصيل العوامل المؤثرة</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={breakdownData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 25]} />
              <YAxis dataKey="name" type="category" width={150} />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill={progressColor} name="الدرجة" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">توزيع المساهمات</h2>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Detailed Breakdown */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">شرح تفصيلي للعوامل</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {breakdownData.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-lg text-blue-dark">{item.name}</h3>
                  <span className="text-2xl font-bold text-accent-DEFAULT">{item.value.toFixed(1)}</span>
                </div>
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>الوزن: {item.percentage}%</span>
                    <span>المساهمة: {((item.value / item.percentage) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-accent-DEFAULT h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(item.value / item.percentage) * 100}%` }}
                    />
                  </div>
                </div>
                <p className="text-gray-700 text-sm">{getFactorExplanation(item.name, item.value, item.percentage)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-blue-dark mb-6">التوصيات</h2>
          <div className="space-y-4">
            {result.recommendations.map((rec, index) => (
              <div key={index} className="flex items-start gap-4 p-4 bg-accent-DEFAULT/10 rounded-lg border-r-4 border-accent-DEFAULT">
                <span className="text-accent-DEFAULT font-bold text-xl">{index + 1}</span>
                <p className="text-gray-800 flex-1">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/assessment"
            className="px-6 py-3 bg-accent-DEFAULT text-white rounded-lg font-semibold hover:bg-accent-dark transition-all shadow-lg text-center"
          >
            تقييم جديد
          </Link>
          <Link
            href="/admin"
            className="px-6 py-3 bg-blue-dark text-white rounded-lg font-semibold hover:bg-blue-DEFAULT transition-all shadow-lg text-center"
          >
            عرض جميع الحالات
          </Link>
        </div>
      </main>
    </div>
  )
}

