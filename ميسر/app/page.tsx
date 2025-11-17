import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-dark via-blue-DEFAULT to-blue-light relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(244,185,66,0.3) 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      {/* Header */}
      <header className="bg-blue-dark text-white py-3 shadow-lg relative z-10">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold flex items-center gap-2">
              <span className="text-accent-DEFAULT">★</span>
              <span>منصة تقييم احتياج الأسر</span>
            </div>
            <nav className="flex gap-6">
              <Link href="/" className="hover:text-accent-DEFAULT transition font-semibold">الرئيسية</Link>
              <Link href="/assessment" className="hover:text-accent-DEFAULT transition font-semibold">ابدأ التقييم</Link>
              <Link href="/admin" className="hover:text-accent-DEFAULT transition font-semibold">لوحة التحكم</Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <div className="mb-6">
            <span className="inline-block bg-accent-DEFAULT/20 text-accent-DEFAULT px-4 py-2 rounded-full text-sm font-semibold mb-4">
              منصة ذكية للتقييم والتحليل
            </span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
            منصة تقييم احتياج الأسر<br />
            <span className="text-accent-DEFAULT">باستخدام الذكاء الاصطناعي</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-100 mb-10 leading-relaxed">
            نظام متقدم يجمع البيانات التفصيلية من الأسر والأفراد لحساب درجة الأولوية من 0 إلى 100 باستخدام معايير موزونة. 
            يساعد النظام المؤسسات غير الربحية على تحديد الأسر الأكثر احتياجاً وتقديم المساعدة المناسبة في الوقت المناسب.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/assessment"
              className="bg-accent-DEFAULT hover:bg-accent-light text-white px-10 py-5 rounded-lg text-lg font-bold shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-3 group"
            >
              <span>ابدأ التقييم الآن</span>
              <svg className="w-6 h-6 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <Link
              href="/admin"
              className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-10 py-5 rounded-lg text-lg font-semibold border-2 border-white/30 transition-all duration-200 shadow-lg"
            >
              لوحة التحكم
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 text-white border border-white/20 shadow-xl hover:bg-white/15 transition-all transform hover:-translate-y-2">
            <div className="text-5xl mb-4">📊</div>
            <h3 className="text-2xl font-bold mb-3 text-accent-DEFAULT">تقييم دقيق</h3>
            <p className="text-gray-200 leading-relaxed">نظام موزون يحسب درجة الاحتياج بناءً على معايير شاملة ومتعددة الأبعاد</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 text-white border border-white/20 shadow-xl hover:bg-white/15 transition-all transform hover:-translate-y-2">
            <div className="text-5xl mb-4">🤖</div>
            <h3 className="text-2xl font-bold mb-3 text-accent-DEFAULT">ذكاء اصطناعي</h3>
            <p className="text-gray-200 leading-relaxed">استخدام تقنيات الذكاء الاصطناعي لتحليل البيانات وتقديم توصيات مخصصة</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 text-white border border-white/20 shadow-xl hover:bg-white/15 transition-all transform hover:-translate-y-2">
            <div className="text-5xl mb-4">⚡</div>
            <h3 className="text-2xl font-bold mb-3 text-accent-DEFAULT">نتائج فورية</h3>
            <p className="text-gray-200 leading-relaxed">احصل على تقرير مفصل مع التوصيات فور إتمام التقييم</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-blue-dark text-white py-8 mt-20 relative z-10 border-t border-white/10">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-gray-300 mb-2">© 2024 منصة تقييم احتياج الأسر - جميع الحقوق محفوظة</p>
            <div className="flex justify-center gap-4 mt-4">
              <Link href="/" className="text-gray-400 hover:text-accent-DEFAULT transition text-sm">الرئيسية</Link>
              <span className="text-gray-600">|</span>
              <Link href="/assessment" className="text-gray-400 hover:text-accent-DEFAULT transition text-sm">ابدأ التقييم</Link>
              <span className="text-gray-600">|</span>
              <Link href="/admin" className="text-gray-400 hover:text-accent-DEFAULT transition text-sm">لوحة التحكم</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

