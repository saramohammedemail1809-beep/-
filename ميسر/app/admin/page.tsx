'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AssessmentResult } from '@/types/assessment'
import { useRouter } from 'next/navigation'

export default function AdminDashboard() {
  const router = useRouter()
  const [assessments, setAssessments] = useState<AssessmentResult[]>([])
  const [filteredAssessments, setFilteredAssessments] = useState<AssessmentResult[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAssessment, setSelectedAssessment] = useState<AssessmentResult | null>(null)
  const [filters, setFilters] = useState({
    highNeedOnly: false,
    sortBy: 'score' as 'score' | 'familySize' | 'income' | 'date',
    sortOrder: 'desc' as 'asc' | 'desc',
    searchTerm: '',
  })

  useEffect(() => {
    fetchAssessments()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [assessments, filters])

  const fetchAssessments = async () => {
    try {
      const response = await fetch('/api/assessments')
      if (response.ok) {
        const data = await response.json()
        setAssessments(data)
        setFilteredAssessments(data)
      }
    } catch (error) {
      console.error('Error fetching assessments:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...assessments]

    // High need only filter
    if (filters.highNeedOnly) {
      filtered = filtered.filter(a => a.score >= 61)
    }

    // Search filter
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase()
      filtered = filtered.filter(a => 
        a.id.toLowerCase().includes(term) ||
        a.categoryArabic.toLowerCase().includes(term)
      )
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any, bValue: any
      
      switch (filters.sortBy) {
        case 'score':
          aValue = a.score
          bValue = b.score
          break
        case 'familySize':
          aValue = a.data.familySize
          bValue = b.data.familySize
          break
        case 'income':
          aValue = a.data.monthlyIncome
          bValue = b.data.monthlyIncome
          break
        case 'date':
          aValue = new Date(a.createdAt).getTime()
          bValue = new Date(b.createdAt).getTime()
          break
        default:
          return 0
      }

      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    setFilteredAssessments(filtered)
  }

  const getScoreColor = (score: number) => {
    if (score >= 61) return 'text-red-600 bg-red-50'
    if (score >= 21) return 'text-orange-600 bg-orange-50'
    return 'text-green-600 bg-green-50'
  }

  const getCategoryColor = (category: string) => {
    if (category === 'احتياج شديد') return 'bg-red-100 text-red-800'
    if (category === 'احتياج متوسط') return 'bg-orange-100 text-orange-800'
    return 'bg-green-100 text-green-800'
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-dark text-white py-4 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold">منصة تقييم احتياج الأسر</Link>
            <nav className="flex gap-6">
              <Link href="/" className="hover:text-accent-DEFAULT transition">الرئيسية</Link>
              <Link href="/assessment" className="hover:text-accent-DEFAULT transition">ابدأ التقييم</Link>
              <Link href="/admin/analytics" className="hover:text-accent-DEFAULT transition">التحليلات</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-blue-dark">لوحة التحكم</h1>
          <div className="text-gray-600">
            إجمالي الحالات: <span className="font-bold text-blue-dark">{assessments.length}</span>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-blue-dark mb-4">المرشحات</h2>
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.highNeedOnly}
                  onChange={(e) => setFilters({ ...filters, highNeedOnly: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-gray-700">عرض الحالات ذات الاحتياج الشديد فقط</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">ترتيب حسب</label>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT"
              >
                <option value="score">الدرجة</option>
                <option value="familySize">عدد الأفراد</option>
                <option value="income">الدخل</option>
                <option value="date">التاريخ</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">الاتجاه</label>
              <select
                value={filters.sortOrder}
                onChange={(e) => setFilters({ ...filters, sortOrder: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT"
              >
                <option value="desc">تنازلي</option>
                <option value="asc">تصاعدي</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">بحث</label>
              <input
                type="text"
                placeholder="ابحث برقم الحالة..."
                value={filters.searchTerm}
                onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-DEFAULT"
              />
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-red-600 mb-2">
              {assessments.filter(a => a.score >= 61).length}
            </div>
            <div className="text-gray-600">احتياج شديد</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {assessments.filter(a => a.score >= 21 && a.score < 61).length}
            </div>
            <div className="text-gray-600">احتياج متوسط</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {assessments.filter(a => a.score < 21).length}
            </div>
            <div className="text-gray-600">احتياج منخفض</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-blue-dark mb-2">
              {assessments.length > 0 ? Math.round(assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length) : 0}
            </div>
            <div className="text-gray-600">متوسط الدرجات</div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-dark text-white">
                <tr>
                  <th className="px-6 py-4 text-right">رقم الحالة</th>
                  <th className="px-6 py-4 text-right">الدرجة</th>
                  <th className="px-6 py-4 text-right">فئة الاحتياج</th>
                  <th className="px-6 py-4 text-right">عدد الأفراد</th>
                  <th className="px-6 py-4 text-right">الدخل الشهري</th>
                  <th className="px-6 py-4 text-right">التاريخ</th>
                  <th className="px-6 py-4 text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssessments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      لا توجد حالات متطابقة مع المرشحات
                    </td>
                  </tr>
                ) : (
                  filteredAssessments.map((assessment) => (
                    <tr
                      key={assessment.id}
                      className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
                      onClick={() => router.push(`/results/${assessment.id}`)}
                    >
                      <td className="px-6 py-4 font-mono text-sm">{assessment.id.substring(0, 12)}...</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full font-bold ${getScoreColor(assessment.score)}`}>
                          {assessment.score}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor(assessment.categoryArabic)}`}>
                          {assessment.categoryArabic}
                        </span>
                      </td>
                      <td className="px-6 py-4">{assessment.data.familySize}</td>
                      <td className="px-6 py-4">{assessment.data.monthlyIncome.toLocaleString()} ريال</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(assessment.createdAt).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedAssessment(assessment)
                          }}
                          className="px-4 py-2 bg-accent-DEFAULT text-white rounded-lg hover:bg-accent-dark transition"
                        >
                          عرض التفاصيل
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed Modal */}
        {selectedAssessment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-blue-dark">تفاصيل الحالة</h2>
                <button
                  onClick={() => setSelectedAssessment(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="p-6">
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="font-bold text-lg mb-2">معلومات عامة</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-semibold">رقم الحالة:</span> {selectedAssessment.id}</p>
                      <p><span className="font-semibold">الدرجة:</span> <span className={`font-bold ${getScoreColor(selectedAssessment.score).split(' ')[0]}`}>{selectedAssessment.score}</span></p>
                      <p><span className="font-semibold">الفئة:</span> {selectedAssessment.categoryArabic}</p>
                      <p><span className="font-semibold">التاريخ:</span> {new Date(selectedAssessment.createdAt).toLocaleString('ar-SA')}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-2">بيانات الأسرة</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-semibold">عدد الأفراد:</span> {selectedAssessment.data.familySize}</p>
                      <p><span className="font-semibold">الأطفال:</span> {selectedAssessment.data.childrenCount}</p>
                      <p><span className="font-semibold">كبار السن:</span> {selectedAssessment.data.elderlyCount}</p>
                      <p><span className="font-semibold">ذوي الإعاقة:</span> {selectedAssessment.data.disabledCount}</p>
                    </div>
                  </div>
                </div>
                <div className="mb-6">
                  <h3 className="font-bold text-lg mb-2">التوصيات</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {selectedAssessment.recommendations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      router.push(`/results/${selectedAssessment.id}`)
                      setSelectedAssessment(null)
                    }}
                    className="px-6 py-2 bg-accent-DEFAULT text-white rounded-lg hover:bg-accent-dark transition"
                  >
                    عرض التقرير الكامل
                  </button>
                  <button
                    onClick={() => setSelectedAssessment(null)}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

