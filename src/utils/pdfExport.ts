import jsPDF from 'jspdf';
import { User, PatientRecord, Medicine } from '@/types';
import { getStorageItem } from './storage';

export const exportUserDataToPDF = () => {
  const doc = new jsPDF();
  
  // Get all user data
  const currentUser = getStorageItem<User>('med_flow_current_user');
  const patientHistory = getStorageItem<PatientRecord[]>('med_flow_patient_history') || [];
  const medicines = getStorageItem<Medicine[]>('med_flow_medicines') || [];
  
  if (!currentUser) {
    throw new Error('No user data found');
  }
  
  // PDF content
  let yPosition = 20;
  const lineHeight = 7;
  const pageHeight = 280;
  
  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Medical Report - Arogya Sahayak', 105, yPosition, { align: 'center' });
  yPosition += 15;
  
  // Date
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 105, yPosition, { align: 'center' });
  yPosition += 15;
  
  // Patient Information
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Patient Information', 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${currentUser.fullName}`, 20, yPosition);
  yPosition += lineHeight;
  doc.text(`Age: ${currentUser.age} years`, 20, yPosition);
  yPosition += lineHeight;
  doc.text(`Email: ${currentUser.email}`, 20, yPosition);
  yPosition += lineHeight;
  doc.text(`Mobile: ${currentUser.mobile}`, 20, yPosition);
  yPosition += lineHeight;
  doc.text(`Blood Group: ${currentUser.bloodGroup || 'Not specified'}`, 20, yPosition);
  yPosition += lineHeight;
  
  if (currentUser.height && currentUser.weight) {
    const bmi = currentUser.weight / ((currentUser.height / 100) ** 2);
    doc.text(`Height: ${currentUser.height} cm, Weight: ${currentUser.weight} kg, BMI: ${bmi.toFixed(1)}`, 20, yPosition);
    yPosition += lineHeight;
  }
  
  // Allergies
  if (currentUser.allergies && currentUser.allergies.length > 0) {
    yPosition += 5;
    doc.setFont('helvetica', 'bold');
    doc.text('Allergies:', 20, yPosition);
    yPosition += lineHeight;
    doc.setFont('helvetica', 'normal');
    doc.text(currentUser.allergies.join(', '), 20, yPosition);
    yPosition += lineHeight;
  }
  
  // Medical Conditions
  if (currentUser.medicalConditions && currentUser.medicalConditions.length > 0) {
    yPosition += 5;
    doc.setFont('helvetica', 'bold');
    doc.text('Medical Conditions:', 20, yPosition);
    yPosition += lineHeight;
    doc.setFont('helvetica', 'normal');
    doc.text(currentUser.medicalConditions.join(', '), 20, yPosition);
    yPosition += lineHeight;
  }
  
  // Previous Surgeries
  if (currentUser.surgeries && currentUser.surgeries.length > 0) {
    yPosition += 5;
    doc.setFont('helvetica', 'bold');
    doc.text('Previous Surgeries:', 20, yPosition);
    yPosition += lineHeight;
    doc.setFont('helvetica', 'normal');
    doc.text(currentUser.surgeries.join(', '), 20, yPosition);
    yPosition += lineHeight;
  }
  
  // Current Medications
  if (medicines.length > 0) {
    yPosition += 10;
    
    // Check if we need a new page
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Current Medications', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    medicines.forEach(med => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.text(`• ${med.name} - ${med.dose} at ${med.times.join(', ')}`, 25, yPosition);
      yPosition += lineHeight;
    });
  }
  
  // Medical History (Symptoms)
  const symptoms = patientHistory.filter(r => r.type === 'symptom');
  if (symptoms.length > 0) {
    yPosition += 10;
    
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Symptoms History', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    symptoms.slice(0, 10).forEach(symptom => {
      if (yPosition > pageHeight - 30) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.text(`Date: ${new Date(symptom.date).toLocaleDateString('en-IN')}`, 25, yPosition);
      yPosition += lineHeight;
      doc.text(`Title: ${symptom.title}`, 25, yPosition);
      yPosition += lineHeight;
      
      // Wrap long descriptions
      const lines = doc.splitTextToSize(`Description: ${symptom.description}`, 160);
      lines.forEach((line: string) => {
        if (yPosition > pageHeight - 10) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(line, 25, yPosition);
        yPosition += lineHeight;
      });
      
      if (symptom.doctor) {
        doc.text(`Doctor: ${symptom.doctor}`, 25, yPosition);
        yPosition += lineHeight;
      }
      yPosition += 5;
    });
  }
  
  // Diagnoses
  const diagnoses = patientHistory.filter(r => r.type === 'diagnosis');
  if (diagnoses.length > 0) {
    yPosition += 10;
    
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Diagnoses', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    diagnoses.slice(0, 10).forEach(diagnosis => {
      if (yPosition > pageHeight - 30) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.text(`Date: ${new Date(diagnosis.date).toLocaleDateString('en-IN')}`, 25, yPosition);
      yPosition += lineHeight;
      doc.text(`Diagnosis: ${diagnosis.title}`, 25, yPosition);
      yPosition += lineHeight;
      
      const lines = doc.splitTextToSize(`Details: ${diagnosis.description}`, 160);
      lines.forEach((line: string) => {
        if (yPosition > pageHeight - 10) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(line, 25, yPosition);
        yPosition += lineHeight;
      });
      
      if (diagnosis.doctor) {
        doc.text(`Doctor: ${diagnosis.doctor}`, 25, yPosition);
        yPosition += lineHeight;
      }
      yPosition += 5;
    });
  }
  
  // Test Results
  const tests = patientHistory.filter(r => r.type === 'test');
  if (tests.length > 0) {
    yPosition += 10;
    
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Test Results', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    tests.slice(0, 10).forEach(test => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.text(`Date: ${new Date(test.date).toLocaleDateString('en-IN')}`, 25, yPosition);
      yPosition += lineHeight;
      doc.text(`Test: ${test.title}`, 25, yPosition);
      yPosition += lineHeight;
      doc.text(`Result: ${test.description}`, 25, yPosition);
      yPosition += lineHeight + 5;
    });
  }
  
  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text('This report is generated from Arogya Sahayak - Digital Health Companion', 105, 285, { align: 'center' });
  
  // Save the PDF
  const fileName = `medical_report_${currentUser.fullName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
  
  return fileName;
};