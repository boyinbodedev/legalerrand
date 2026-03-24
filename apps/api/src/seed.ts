import { DataSource } from 'typeorm';
import { User, UserRole } from './users/entities/user.entity';
import { Profile, VerificationStatus } from './users/entities/profile.entity';
import { A2JApplication } from './users/entities/a2j-application.entity';
import { Consultation } from './lawyers/entities/consultation.entity';
import { Matter } from './matters/entities/matter.entity';
import { Message } from './matters/entities/message.entity';
import { PracticeArea } from './users/entities/practice-area.entity';
import { FeeRange, Currency } from './users/entities/fee-range.entity';
import { Certification } from './users/entities/certification.entity';
import { CaseHistory } from './users/entities/case-history.entity';
import { Review } from './users/entities/review.entity';
import * as bcrypt from 'bcrypt';

const AppDataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 8889,
  username: 'root',
  password: 'root',
  database: 'legal_errand',
  entities: [
    User, 
    Profile, 
    Matter, 
    Message, 
    A2JApplication, 
    Consultation, 
    PracticeArea, 
    FeeRange, 
    Certification, 
    CaseHistory,
    Review
  ],
  synchronize: false,
});

async function seed() {
  console.log('🌱 Starting database seeding...');
  await AppDataSource.initialize();
  console.log('✅ Database connection established.');

  const userRepository = AppDataSource.getRepository(User);
  const profileRepository = AppDataSource.getRepository(Profile);
  const practiceAreaRepository = AppDataSource.getRepository(PracticeArea);
  const feeRangeRepository = AppDataSource.getRepository(FeeRange);
  const certificationRepository = AppDataSource.getRepository(Certification);
  const caseHistoryRepository = AppDataSource.getRepository(CaseHistory);

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Seed Lookups
  console.log('📚 Seeding lookup data...');
  const practiceAreas = [
    { name: 'Family Law & Divorce' },
    { name: 'Intellectual Property' },
    { name: 'Real Estate & Property' },
    { name: 'Corporate & Commercial' },
    { name: 'Criminal Defense' },
    { name: 'Employment & Labor' }
  ];
  
  const savedPAs = [];
  for (const pa of practiceAreas) {
    let existing = await practiceAreaRepository.findOne({ where: { name: pa.name } });
    if (!existing) {
      existing = await practiceAreaRepository.save(practiceAreaRepository.create(pa));
    }
    savedPAs.push(existing);
  }

  const feeRanges = [
    { label: 'Basic NGN', minAmount: 50000, maxAmount: 150000, currency: Currency.NGN },
    { label: 'Standard NGN', minAmount: 150000, maxAmount: 500000, currency: Currency.NGN },
    { label: 'Basic USD', minAmount: 500, maxAmount: 1500, currency: Currency.USD }
  ];

  const savedFRs = [];
  for (const fr of feeRanges) {
    let existing = await feeRangeRepository.findOne({ where: { label: fr.label } });
    if (!existing) {
      existing = await feeRangeRepository.save(feeRangeRepository.create(fr));
    }
    savedFRs.push(existing);
  }

  // 2. Seed Lawyers (30)
  console.log('⚖️ Seeding 30 lawyers...');
  const cities = ['Lagos', 'Abuja', 'Port Harcourt'];
  const firstNames = ['Chidi', 'Aminu', 'Oluwaseun', 'Fatima', 'Nkechi'];
  const lastNames = ['Okeke', 'Abubakar', 'Adeyemi', 'Bello', 'Eze'];

  for (let i = 0; i < 30; i++) {
    const fName = firstNames[i % firstNames.length];
    const lName = lastNames[i % lastNames.length];
    const email = `lawyer${Date.now()}${i}@legalerrand.com`;
    
    const profile = profileRepository.create({
      fullName: `${fName} ${lName} ${i + 1}`,
      bio: 'Experienced legal professional.',
      specialty: savedPAs[i % savedPAs.length].name,
      city: cities[i % cities.length],
      state: cities[i % cities.length],
      barNumber: `SCN${100000 + i}`,
      isVerified: true,
      rating: 4.5,
      practiceAreas: [savedPAs[i % savedPAs.length]],
      feeRange: savedFRs[i % savedFRs.length],
      verificationStatus: VerificationStatus.VERIFIED,
    });

    const user = userRepository.create({
      email,
      password: hashedPassword,
      role: UserRole.LAWYER,
      isActive: true,
      profile,
    });

    await userRepository.save(user);

    // Add related records
    await certificationRepository.save(certificationRepository.create({
      title: 'Member of NBA',
      institution: 'NBA',
      year: '2020',
      profile
    }));

    await caseHistoryRepository.save(caseHistoryRepository.create({
      title: 'Successful Litigation',
      outcome: 'Won',
      year: '2023',
      profile
    }));
  }

  console.log('✅ Seeding completed successfully!');
  await AppDataSource.destroy();
}

seed().catch(err => {
  console.error('❌ Error during seeding:', err);
  process.exit(1);
});
