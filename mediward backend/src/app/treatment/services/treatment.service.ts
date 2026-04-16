import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Treatment } from '../../../shared/entities/treatment.entity';
import { User, UserRole } from '../../../shared/entities/user.entity';
import { Repository } from 'typeorm';
import { CreateTreatmentDto, UpdateTreatmentDto } from '../dto/treatment.dto';
import { Res } from '@nestjs/common';
import { Response } from 'express';


@Injectable()
export class TreatmentService {
@InjectRepository(User) private readonly userRepository: Repository<User>
@InjectRepository(Treatment) private readonly treatmentRepository: Repository<Treatment>



async createTreatment(
  patientId: string,
  admitPatientDto: CreateTreatmentDto,
): Promise<{ message: string; treatment: Treatment }> {
  const patient = await this.userRepository.findOne({
    where: { id: patientId },
  });

  if (!patient) {
    throw new NotFoundException('Patient not found.');
  }

  if (patient.role !== UserRole.PATIENT) {
    throw new BadRequestException('User is not a patient.');
  }

  const treatment = this.treatmentRepository.create({
    symptoms: admitPatientDto.symptoms,
    diagnosis: admitPatientDto.diagnosis,
    medication: admitPatientDto.medication,
    patient: patient
  });

  const savedTreatment = await this.treatmentRepository.save(treatment);

  return {
    message: 'Patient treatment created successfully.',
    treatment: savedTreatment,
  };
}




async getPatientRecord(
  patientId: string,
): Promise<{ patient: User; treatments: Treatment[] }> {
  const patient = await this.userRepository.findOne({
    where: { id: patientId },
  });

  if (!patient) {
    throw new NotFoundException('Patient not found.');
  }

  if (patient.role !== UserRole.PATIENT) {
    throw new BadRequestException('User is not a patient.');
  }

  const treatments = await this.treatmentRepository.find({
    where: { patient: { id: patientId } },
    relations: ['patient'], 
  });

  return {
    patient,
    treatments,
  };
}


async downloadPatientTreatmentRecord(
  patientId: string,
  res: Response,
): Promise<void> {
  const patient = await this.userRepository.findOne({
    where: { id: patientId },
  });

  if (!patient) {
    throw new NotFoundException('Patient not found.');
  }

  if (patient.role !== UserRole.PATIENT) {
    throw new BadRequestException('Selected user is not a patient.');
  }

  const treatments = await this.treatmentRepository.find({
    where: { patient: { id: patientId } },
    relations: ['patient'],
    order: { prescriptiondate: 'DESC' },
  });

  const headers = [
    'S/N',
    'Patient First Name',
    'Patient Last Name',
    'Patient Email',
    'Symptoms',
    'Diagnosis',
    'Medication',
    'Prescription Date',
  ];

  const rows = treatments.map((item, index) => [
    index + 1,
    this.escapeCsv(item.patient?.firstname),
    this.escapeCsv(item.patient?.lastname),
    this.escapeCsv(item.patient?.email),
    this.escapeCsv(item.symptoms),
    this.escapeCsv(item.diagnosis),
    this.escapeCsv(item.medication),
    item.prescriptiondate
      ? `"${new Date(item.prescriptiondate).toLocaleString('en-GB')}"`
      : '""',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  const safeFirstName = (patient.firstname || 'patient').replace(/\s+/g, '-');
  const safeLastName = (patient.lastname || 'record').replace(/\s+/g, '-');
  const filename = `${safeFirstName}-${safeLastName}-treatment-record.csv`;

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).send(csvContent);
}


private escapeCsv(value: string | null | undefined): string {
  if (!value) return '""';
  return `"${String(value).replace(/"/g, '""')}"`;
}


    
}
