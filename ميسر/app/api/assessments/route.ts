import { NextRequest, NextResponse } from 'next/server';
import { AssessmentData } from '@/types/assessment';
import { calculateNeedScore } from '@/lib/scoring';
import { saveAssessment, getAllAssessments } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const data: AssessmentData = await request.json();
    const result = calculateNeedScore(data);
    
    const fullResult = {
      ...result,
      id: `ASSESS-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    
    saveAssessment(fullResult);
    
    return NextResponse.json(fullResult);
  } catch (error) {
    console.error('Error processing assessment:', error);
    return NextResponse.json(
      { error: 'فشل في معالجة التقييم' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const assessments = getAllAssessments();
    return NextResponse.json(assessments);
  } catch (error) {
    console.error('Error fetching assessments:', error);
    return NextResponse.json(
      { error: 'فشل في جلب البيانات' },
      { status: 500 }
    );
  }
}

