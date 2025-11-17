import { AssessmentResult } from '@/types/assessment';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'assessments.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function getAllAssessments(): AssessmentResult[] {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading assessments:', error);
    return [];
  }
}

export function saveAssessment(result: AssessmentResult): void {
  try {
    const assessments = getAllAssessments();
    assessments.push(result);
    fs.writeFileSync(DATA_FILE, JSON.stringify(assessments, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving assessment:', error);
    throw error;
  }
}

export function getAssessmentById(id: string): AssessmentResult | null {
  const assessments = getAllAssessments();
  return assessments.find(a => a.id === id) || null;
}

