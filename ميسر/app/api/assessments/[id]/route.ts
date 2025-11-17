import { NextRequest, NextResponse } from 'next/server';
import { getAssessmentById } from '@/lib/database';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const assessment = getAssessmentById(id);
    if (!assessment) {
      return NextResponse.json(
        { error: 'التقييم غير موجود' },
        { status: 404 }
      );
    }
    return NextResponse.json(assessment);
  } catch (error) {
    console.error('Error fetching assessment:', error);
    return NextResponse.json(
      { error: 'فشل في جلب البيانات' },
      { status: 500 }
    );
  }
}

