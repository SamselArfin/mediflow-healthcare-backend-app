import 'dotenv/config';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import * as bcrypt from 'bcryptjs';
import { db } from './db.js';

async function main() {
  const orm = db.orm.public;

  // 1. Seed Roles
  const roleNames = [
    'ADMIN',
    'SUPER_ADMIN',
    'RECEPTIONIST',
    'DOCTOR',
    'LAB_TECH',
    'LAB_TECHNICIAN',
    'LAB_REVIEWER',
    'ACCOUNTANT',
    'PATIENT',
  ];
  const roleMap = new Map<string, number>();
  for (const name of roleNames) {
    let role = await orm.Role.where({ name }).first();
    if (!role) {
      role = await orm.Role.create({ name, description: `${name} role` });
    }
    roleMap.set(name, role.id);
  }

  // 2. Seed Branches
  let branch1 = await orm.Branch.where({ name: 'Dhanmondi Main Branch' }).first();
  if (!branch1) {
    branch1 = await orm.Branch.create({
      name: 'Dhanmondi Main Branch',
      address: 'House 12, Road 5, Dhanmondi, Dhaka',
      phone: '+8801711223344',
      email: 'dhanmondi@mediflow.com',
      is_active: true,
    });
  }

  let branch2 = await orm.Branch.where({ name: 'Uttara Diagnostic Branch' }).first();
  if (!branch2) {
    branch2 = await orm.Branch.create({
      name: 'Uttara Diagnostic Branch',
      address: 'Sector 7, Uttara, Dhaka',
      phone: '+8801711556677',
      email: 'uttara@mediflow.com',
      is_active: true,
    });
  }

  // 3. Seed Demo Users (password: mediflow123)
  const passwordHash = await bcrypt.hash('mediflow123', 10);
  const demoUsers = [
    { name: 'Admin User', email: 'admin@mediflow.com', role: 'ADMIN', branch_id: branch1.id },
    { name: 'Super Admin', email: 'admin@mediflow.health', role: 'SUPER_ADMIN', branch_id: branch1.id },
    { name: 'Receptionist', email: 'reception@mediflow.health', role: 'RECEPTIONIST', branch_id: branch1.id },
    { name: 'Dr. Ayesha Rahman', email: 'doctor@mediflow.health', role: 'DOCTOR', branch_id: branch1.id },
    { name: 'Lab Tech', email: 'labtech@mediflow.health', role: 'LAB_TECHNICIAN', branch_id: branch1.id },
    { name: 'Lab Reviewer', email: 'reviewer@mediflow.health', role: 'LAB_REVIEWER', branch_id: branch1.id },
    { name: 'Accountant', email: 'accounts@mediflow.health', role: 'ACCOUNTANT', branch_id: branch1.id },
    { name: 'Patient Demo', email: 'patient@mediflow.health', role: 'PATIENT', branch_id: branch1.id },
  ];

  const userMap = new Map<string, number>();
  for (const u of demoUsers) {
    let user = await orm.User.where({ email: u.email }).first();
    if (!user) {
      user = await orm.User.create({
        name: u.name,
        email: u.email,
        password: passwordHash,
        branch_id: u.branch_id,
        status: 'ACTIVE',
      });
      await orm.UserRole.create({
        user_id: user.id,
        role_id: roleMap.get(u.role)!,
      });
    } else {
      await orm.User.where({ id: user.id }).updateAll({
        password: passwordHash,
      });
    }
    userMap.set(u.email, user.id);
  }

  // 4. Seed Doctors
  let doctor1 = await orm.Doctor.where({ email: 'ayesha@mediflow.com' }).first();
  if (!doctor1) {
    doctor1 = await orm.Doctor.create({
      branch_id: branch1.id,
      user_id: userMap.get('ayesha@mediflow.com') ?? null,
      name: 'Dr. Ayesha Rahman',
      specialization: 'Cardiology',
      qualification: 'MBBS, FCPS (Cardiology)',
      registration_no: 'BMDC-A-45210',
      consultation_fee: new BigNumber('1000.00'),
      phone: '+8801811000001',
      email: 'ayesha@mediflow.com',
      is_active: true,
    });
  }

  // 5. Seed Patients
  let patient1 = await orm.Patient.where({ email: 'patient@mediflow.com' }).first();
  if (!patient1) {
    patient1 = await orm.Patient.create({
      name: 'Rahim Uddin',
      gender: 'MALE',
      date_of_birth: '1992-05-14',
      blood_group: 'O+',
      phone: '+8801711998877',
      email: 'patient@mediflow.com',
      address: 'Mirpur 10, Dhaka',
      emergency_contact: '+8801911000000',
    });
  }

  // 6. Seed Lab Tests
  let test1 = await orm.LabTest.where({ name: 'Complete Blood Count (CBC)' }).first();
  if (!test1) {
    test1 = await orm.LabTest.create({
      name: 'Complete Blood Count (CBC)',
      category: 'Hematology',
      description: 'Full blood panel test',
      price: new BigNumber('650.00'),
      is_active: true,
    });
  }

  // 7. Seed Appointment
  const existingAppts = await orm.Appointment.where({ patient_id: patient1.id }).all();
  if (existingAppts.length === 0) {
    await orm.Appointment.create({
      branch_id: branch1.id,
      patient_id: patient1.id,
      doctor_id: doctor1.id,
      appointment_date: '2026-12-30',
      appointment_time: '10:30:00',
      status: 'CONFIRMED',
      reason: 'Routine cardiac checkup',
    });
  }

  console.log('Demo data seeded successfully!');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
